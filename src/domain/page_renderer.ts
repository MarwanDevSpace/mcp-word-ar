import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { FileOperationError } from '../core/errors.js';
import { Logger } from '../core/logger.js';
import { inspectDocxFile, type DocumentInspectionReport } from '../ooxml/inspector.js';
import { resolveSafeSubfolder, toFileUri } from '../security/workspace.js';
import { findWorkingPython } from './python_runtime.js';

export interface PageAuditOptions {
  outputFolderName?: string;
  dpi?: number;
  renderPages?: boolean;
  detectLayoutDefects?: boolean;
}

export interface RenderedPageMetrics {
  pageNumber: number;
  imagePath: string;
  uri: string;
  widthPx?: number;
  heightPx?: number;
  inkCoveragePercent?: number;
  isNearBlank?: boolean;
}

export interface LayoutDiagnostics {
  orphanProneHeadings: number;
  unprotectedVerses: number;
  bidiRightConflicts: number;
  arabicRunsMissingRtl: number;
  arabicRunsMissingCsFont: number;
  consecutiveEmptyParagraphs: number;
  brokenRelationships: number;
  nearBlankTrailingPages: number;
  layoutIntegrityScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  issues: Array<{ severity: 'error' | 'warning' | 'info'; message: string; fixTool?: string }>;
  recommendations: string[];
}

export interface PageAuditAndRenderResult {
  documentPath: string;
  pdfPath?: string;
  pagesDirectory: string;
  renderBackend: 'word_com+pymupdf' | 'word_com+pypdfium2' | 'word_com+pdftoppm' | 'libreoffice+pymupdf' | 'libreoffice+pdftoppm' | 'ooxml_only';
  renderedSuccessfully: boolean;
  pageCount: number;
  renderedPages: RenderedPageMetrics[];
  diagnostics: LayoutDiagnostics;
  warnings: string[];
}

function commandExists(cmd: string): string | null {
  try {
    const checker = process.platform === 'win32' ? 'where.exe' : 'which';
    const out = execFileSync(checker, [cmd], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 });
    const first = out.split(/\r?\n/).find((l) => l.trim().length > 0);
    return first ? first.trim() : null;
  } catch {
    return null;
  }
}

function findLibreOfficeBinary(): string | null {
  const inPath = commandExists('soffice') || commandExists('libreoffice');
  if (inPath) return inPath;
  if (process.platform === 'win32') {
    const candidates = [
      'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
      'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  }
  return null;
}

function findPythonBinary(): string | null {
  return (
    findWorkingPython(['pymupdf']) ||
    findWorkingPython(['fitz']) ||
    findWorkingPython(['pypdfium2']) ||
    findWorkingPython()
  );
}

function exportDocxToPdfViaWordCom(docxPath: string, pdfPath: string): boolean {
  if (process.platform !== 'win32') return false;

  const esc = (p: string) => p.replace(/'/g, "''");
  const psScript = `
$ErrorActionPreference = 'Stop'
$docx = '${esc(docxPath)}'
$pdf  = '${esc(pdfPath)}'
$word = $null
$doc  = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $word.AutomationSecurity = 3
  # Open(FileName, ConfirmConversions, ReadOnly, AddToRecentFiles)
  $doc = $word.Documents.Open($docx, $false, $true, $false)
  try {
    foreach ($toc in $doc.TablesOfContents) { $toc.Update() | Out-Null }
  } catch {}
  $doc.ExportAsFixedFormat($pdf, 17)
} finally {
  if ($doc -ne $null) {
    try { $doc.Close([ref]$false) } catch {}
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc)
  }
  if ($word -ne $null) {
    try { $word.Quit([ref]$false) } catch {}
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}
`;

  const psExe = path.join(
    process.env.SystemRoot || 'C:\\Windows',
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe'
  );
  const bin = fs.existsSync(psExe) ? psExe : 'powershell.exe';
  const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
  execFileSync(bin, ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
    timeout: 45000,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 0;
}

function exportDocxToPdfViaLibreOffice(sofficeBin: string, docxPath: string, outDir: string, expectedPdfPath: string): boolean {
  execFileSync(sofficeBin, ['--headless', '--convert-to', 'pdf', '--outdir', outDir, docxPath], {
    timeout: 60000,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return fs.existsSync(expectedPdfPath) && fs.statSync(expectedPdfPath).size > 0;
}

interface PythonRasterResult {
  backend: 'pymupdf' | 'pypdfium2';
  pages: Array<{
    pageNumber: number;
    imagePath: string;
    widthPx: number;
    heightPx: number;
    inkCoveragePercent: number;
    isNearBlank: boolean;
  }>;
}

function rasterizePdfViaPython(pythonBin: string, pdfPath: string, pagesDir: string, dpi: number): PythonRasterResult | null {
  const pyCode = `
import json, os, sys
pdf_path, pages_dir, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(pages_dir, exist_ok=True)

def analyze_image(img_path, page_index):
    try:
        from PIL import Image
        im = Image.open(img_path).convert("L")
        w, h = im.size
        hist = im.histogram()
        total = w * h
        non_white = sum(hist[:245])
        ink = round((non_white / total) * 100.0, 2) if total > 0 else 0.0
        # Trailing pages under 2.2% ink are flagged as stub/overflow pages (e.g. lonely signature spill)
        threshold = 0.8 if page_index == 0 else 2.2
        return w, h, ink, (ink < threshold)
    except Exception:
        return 0, 0, -1.0, False

pages = []
backend = None

try:
    try:
        import pymupdf as fitz
    except ImportError:
        import fitz
    doc = fitz.open(pdf_path)
    zoom = dpi / 72.0
    mat = fitz.Matrix(zoom, zoom)
    for i, page in enumerate(doc):
        out_path = os.path.join(pages_dir, f"page_{i+1:02d}.png")
        pix = page.get_pixmap(matrix=mat, alpha=False)
        pix.save(out_path)
        w, h, ink, near_blank = analyze_image(out_path, i)
        pages.append({
            "pageNumber": i + 1,
            "imagePath": out_path,
            "widthPx": w or pix.width,
            "heightPx": h or pix.height,
            "inkCoveragePercent": ink,
            "isNearBlank": near_blank,
        })
    doc.close()
    backend = "pymupdf"
except Exception:
    try:
        import pypdfium2 as pdfium
        pdf = pdfium.PdfDocument(pdf_path)
        scale = dpi / 72.0
        for i in range(len(pdf)):
            page = pdf[i]
            bitmap = page.render(scale=scale)
            pil_img = bitmap.to_pil()
            out_path = os.path.join(pages_dir, f"page_{i+1:02d}.png")
            pil_img.save(out_path, "PNG")
            w, h, ink, near_blank = analyze_image(out_path, i)
            pages.append({
                "pageNumber": i + 1,
                "imagePath": out_path,
                "widthPx": w or pil_img.width,
                "heightPx": h or pil_img.height,
                "inkCoveragePercent": ink,
                "isNearBlank": near_blank,
            })
        pdf.close()
        backend = "pypdfium2"
    except Exception:
        sys.exit(2)

print(json.dumps({"backend": backend, "pages": pages}))
`;

  try {
    const stdout = execFileSync(pythonBin, ['-c', pyCode, pdfPath, pagesDir, String(dpi)], {
      encoding: 'utf8',
      timeout: 60000,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const parsed = JSON.parse(stdout.trim()) as PythonRasterResult;
    if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function rasterizePdfViaPdftoppm(pdftoppmBin: string, pdfPath: string, pagesDir: string, dpi: number): RenderedPageMetrics[] {
  const prefix = path.join(pagesDir, 'page');
  execFileSync(pdftoppmBin, ['-png', '-r', String(dpi), pdfPath, prefix], {
    timeout: 60000,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const files = fs
    .readdirSync(pagesDir)
    .filter((f) => /^page-\d+\.png$/i.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((file, idx) => {
    const oldPath = path.join(pagesDir, file);
    const normalizedPath = path.join(pagesDir, `page_${String(idx + 1).padStart(2, '0')}.png`);
    if (oldPath !== normalizedPath) {
      fs.renameSync(oldPath, normalizedPath);
    }
    return {
      pageNumber: idx + 1,
      imagePath: normalizedPath,
      uri: toFileUri(normalizedPath),
    };
  });
}

function scoreToGrade(score: number): LayoutDiagnostics['grade'] {
  if (score >= 95) return 'A+';
  if (score >= 88) return 'A';
  if (score >= 78) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

export function buildRealDiagnostics(
  inspection: DocumentInspectionReport,
  renderedPages: RenderedPageMetrics[]
): LayoutDiagnostics {
  const h = inspection.ooxmlHealth;
  const issues: LayoutDiagnostics['issues'] = [];
  const recommendations: string[] = [];

  // Count near-blank trailing pages (e.g. a 1-2 line overflow or lonely signature block!)
  let nearBlankTrailingPages = 0;
  if (renderedPages.length > 1) {
    for (let i = renderedPages.length - 1; i >= 1; i--) {
      if (renderedPages[i].isNearBlank) nearBlankTrailingPages++;
      else break;
    }
  }

  let penalty = 0;

  if (h.brokenRelationships.length > 0) {
    penalty += 25;
    issues.push({
      severity: 'error',
      message: `Broken OOXML relationships detected (${h.brokenRelationships.join(', ')}).`,
      fixTool: 'word_xml_surgery',
    });
  }

  if (h.bidiRightConflicts > 0) {
    penalty += Math.min(20, h.bidiRightConflicts * 5);
    issues.push({
      severity: 'error',
      message: `${h.bidiRightConflicts} paragraph(s) combine <w:bidi/> with <w:jc w:val="right"/> (causes leftward alignment flip in Microsoft Word).`,
      fixTool: 'word_enforce_bidi',
    });
    recommendations.push('Run word_enforce_bidi (headingBidiMode: "ecma_start") to replace conflicting bidi+right with ECMA-376 start/both alignment.');
  }

  if (h.headingsMissingKeepNext > 0) {
    penalty += Math.min(18, h.headingsMissingKeepNext * 4);
    issues.push({
      severity: 'warning',
      message: `${h.headingsMissingKeepNext} heading(s) lack <w:keepNext/> and risk becoming orphaned at the bottom of a page.`,
      fixTool: 'word_enforce_bidi',
    });
    recommendations.push('Run word_enforce_bidi to attach <w:keepNext/> and <w:widowControl/> to every heading.');
  }

  if (h.versesMissingKeepLines > 0) {
    penalty += Math.min(15, h.versesMissingKeepLines * 5);
    issues.push({
      severity: 'warning',
      message: `${h.versesMissingKeepLines} Quranic verse or Hadith paragraph(s) lack <w:keepLines/> and may split across a page break.`,
      fixTool: 'word_enforce_bidi',
    });
    recommendations.push('Run word_enforce_bidi (protectVersesAndHadiths: true) to protect sacred quotes with <w:keepLines/>.');
  }

  if (h.arabicRunsMissingRtl > 0) {
    penalty += Math.min(12, Math.ceil(h.arabicRunsMissingRtl / 2) * 3);
    issues.push({
      severity: 'warning',
      message: `${h.arabicRunsMissingRtl} Arabic text run(s) are missing <w:rtl/> in <w:rPr>.`,
      fixTool: 'word_enforce_bidi',
    });
  }

  if (h.arabicRunsMissingCsFont > 0) {
    penalty += Math.min(10, Math.ceil(h.arabicRunsMissingCsFont / 3) * 2);
    issues.push({
      severity: 'warning',
      message: `${h.arabicRunsMissingCsFont} Arabic run(s) have no Complex Script font (w:cs) defined and may fall back to Arial/Times New Roman.`,
      fixTool: 'word_enforce_bidi',
    });
  }

  if (h.consecutiveEmptyParagraphs > 0) {
    penalty += Math.min(10, h.consecutiveEmptyParagraphs * 2);
    issues.push({
      severity: 'info',
      message: `${h.consecutiveEmptyParagraphs} consecutive empty spacer paragraph(s) detected; prefer <w:spacing> margins instead of blank lines.`,
    });
  }

  if (nearBlankTrailingPages > 0) {
    penalty += nearBlankTrailingPages * 10;
    issues.push({
      severity: 'warning',
      message: `${nearBlankTrailingPages} near-blank/stub trailing page(s) detected in rendered output (ink coverage < 2.2%). Tighten margins or spacing so final lines or signature blocks don't spill onto a lonely page.`,
      fixTool: 'word_configure_chrome',
    });
    recommendations.push('Inspect the final rendered page PNG in Pages/ and reduce paragraph spacing slightly to eliminate trailing overflow.');
  }

  if (!inspection.structuralSummary.isRtlDocument) {
    issues.push({
      severity: 'info',
      message: 'Document has no RTL/BiDi markers (OK only if intentionally pure LTR English).',
    });
  }

  const score = Math.max(0, Math.min(100, 100 - penalty));

  if (recommendations.length === 0) {
    recommendations.push(
      renderedPages.length > 0
        ? `All OOXML checks passed (${score}/100). Visually review the ${renderedPages.length} rendered PNG(s) in Pages/ before final delivery.`
        : `All OOXML checks passed (${score}/100).`
    );
  }

  return {
    orphanProneHeadings: h.headingsMissingKeepNext,
    unprotectedVerses: h.versesMissingKeepLines,
    bidiRightConflicts: h.bidiRightConflicts,
    arabicRunsMissingRtl: h.arabicRunsMissingRtl,
    arabicRunsMissingCsFont: h.arabicRunsMissingCsFont,
    consecutiveEmptyParagraphs: h.consecutiveEmptyParagraphs,
    brokenRelationships: h.brokenRelationships.length,
    nearBlankTrailingPages,
    layoutIntegrityScore: score,
    grade: scoreToGrade(score),
    issues,
    recommendations,
  };
}

export class DocumentPageAuditor {
  public async auditAndRender(docxPath: string, options: PageAuditOptions = {}): Promise<PageAuditAndRenderResult> {
    if (!fs.existsSync(docxPath)) {
      throw new FileOperationError(`Document not found: '${docxPath}'`);
    }

    const outputFolderName = options.outputFolderName ?? 'Pages';
    const dpi = options.dpi ?? 150;
    const shouldRender = options.renderPages ?? true;

    const docDir = path.dirname(docxPath);
    const baseName = path.basename(docxPath, path.extname(docxPath));
    const pagesDir = resolveSafeSubfolder(docDir, outputFolderName);
    const pdfPath = path.join(docDir, `${baseName}.pdf`);

    const warnings: string[] = [];
    const inspection = await inspectDocxFile(docxPath);

    let renderBackend: PageAuditAndRenderResult['renderBackend'] = 'ooxml_only';
    let renderedPages: RenderedPageMetrics[] = [];
    let pdfProduced = false;

    if (shouldRender) {
      // Clean stale page_XX.png images in Pages/ so previous runs don't contaminate pageCount
      if (fs.existsSync(pagesDir)) {
        for (const existing of fs.readdirSync(pagesDir)) {
          if (/^page_\d+\.png$/i.test(existing)) {
            fs.unlinkSync(path.join(pagesDir, existing));
          }
        }
      } else {
        fs.mkdirSync(pagesDir, { recursive: true });
      }

      // Step 1: Convert DOCX -> PDF
      let pdfEngine: 'word_com' | 'libreoffice' | null = null;
      if (process.platform === 'win32') {
        try {
          if (exportDocxToPdfViaWordCom(docxPath, pdfPath)) {
            pdfProduced = true;
            pdfEngine = 'word_com';
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          Logger.warn(`Word COM PDF export unavailable: ${msg}`);
          warnings.push(`Word COM export failed: ${msg}`);
        }
      }

      if (!pdfProduced) {
        const soffice = findLibreOfficeBinary();
        if (soffice) {
          try {
            if (exportDocxToPdfViaLibreOffice(soffice, docxPath, docDir, pdfPath)) {
              pdfProduced = true;
              pdfEngine = 'libreoffice';
            }
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            Logger.warn(`LibreOffice PDF export failed: ${msg}`);
            warnings.push(`LibreOffice export failed: ${msg}`);
          }
        }
      }

      // Step 2: Rasterize PDF -> PNGs + PIL visual metrics
      if (pdfProduced && pdfEngine) {
        const pythonBin = findPythonBinary();
        if (pythonBin) {
          const pyRes = rasterizePdfViaPython(pythonBin, pdfPath, pagesDir, dpi);
          if (pyRes) {
            renderBackend =
              pdfEngine === 'word_com'
                ? pyRes.backend === 'pymupdf'
                  ? 'word_com+pymupdf'
                  : 'word_com+pypdfium2'
                : 'libreoffice+pymupdf';
            renderedPages = pyRes.pages.map((p) => ({
              pageNumber: p.pageNumber,
              imagePath: p.imagePath,
              uri: toFileUri(p.imagePath),
              widthPx: p.widthPx,
              heightPx: p.heightPx,
              inkCoveragePercent: p.inkCoveragePercent >= 0 ? p.inkCoveragePercent : undefined,
              isNearBlank: p.isNearBlank,
            }));
          }
        }

        if (renderedPages.length === 0) {
          const pdftoppm = commandExists('pdftoppm');
          if (pdftoppm) {
            renderedPages = rasterizePdfViaPdftoppm(pdftoppm, pdfPath, pagesDir, dpi);
            renderBackend = pdfEngine === 'word_com' ? 'word_com+pdftoppm' : 'libreoffice+pdftoppm';
          } else {
            warnings.push(
              'PDF was exported, but no PDF-to-PNG rasterizer (Python pymupdf/pypdfium2 or pdftoppm) was found. Install pymupdf or poppler to generate PNG page images.'
            );
          }
        }
      } else {
        warnings.push(
          'No DOCX-to-PDF renderer (Microsoft Word COM or LibreOffice) is available in this environment. Completed full OOXML structural audit without fake placeholder PNGs.'
        );
      }
    }

    const diagnostics = buildRealDiagnostics(inspection, renderedPages);

    return {
      documentPath: docxPath,
      pdfPath: pdfProduced && fs.existsSync(pdfPath) ? pdfPath : undefined,
      pagesDirectory: pagesDir,
      renderBackend,
      renderedSuccessfully: renderedPages.length > 0,
      pageCount: renderedPages.length > 0 ? renderedPages.length : Math.max(1, Math.ceil(inspection.structuralSummary.wordCount / 280)),
      renderedPages,
      diagnostics,
      warnings,
    };
  }
}
