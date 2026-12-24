import { XMLParser } from 'fast-xml-parser';
import { containsArabic, detectTextDirection, isQuranOrHadithText } from '../design/typography.js';
import { DocxPackage } from './package.js';
import {
  extractAllParagraphs,
  extractParagraphPlainText,
  extractTopLevelBodyBlocks,
  unescapeXml,
} from './xml_utils.js';

export interface DocumentInspectionReport {
  filePath: string;
  metadata: {
    title?: string;
    subject?: string;
    creator?: string;
    lastModifiedBy?: string;
    created?: string;
    modified?: string;
    application?: string;
  };
  pageGeometry: {
    widthMm?: number;
    heightMm?: number;
    orientation: 'portrait' | 'landscape';
    marginsCm?: { top: number; bottom: number; left: number; right: number };
    differentFirstPage: boolean;
    hasPageBorders: boolean;
    rtlSection: boolean;
  };
  structuralSummary: {
    paragraphCount: number;
    nonEmptyParagraphCount: number;
    wordCount: number;
    headingCount: number;
    tableCount: number;
    listItemCount: number;
    imageCount: number;
    footnoteCount: number;
    hasHeader: boolean;
    hasFooter: boolean;
    isRtlDocument: boolean;
  };
  headings: Array<{ level: number; text: string; hasKeepNext: boolean }>;
  tables: Array<{ rowCount: number; columnCount: number; isRtl: boolean; hasRepeatingHeader: boolean; hasCantSplit: boolean }>;
  detectedFonts: {
    complexScript: string[];
    latin: string[];
    declaredInFontTable: string[];
  };
  mediaFiles: string[];
  ooxmlHealth: {
    bidiRightConflicts: number;
    headingsMissingKeepNext: number;
    versesMissingKeepLines: number;
    arabicRunsMissingRtl: number;
    arabicRunsMissingCsFont: number;
    consecutiveEmptyParagraphs: number;
    brokenRelationships: string[];
  };
  sampleText: string;
}

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseAttributeValue: false,
});

function dxaToCm(dxaStr: string | undefined): number {
  if (!dxaStr) return 0;
  const n = Number.parseFloat(dxaStr);
  return Number.isFinite(n) ? Number((n / 566.9291).toFixed(2)) : 0;
}

function dxaToMm(dxaStr: string | undefined): number | undefined {
  if (!dxaStr) return undefined;
  const n = Number.parseFloat(dxaStr);
  return Number.isFinite(n) ? Number((n / 56.69291).toFixed(1)) : undefined;
}

export async function inspectDocxFile(filePath: string): Promise<DocumentInspectionReport> {
  const pkg = await DocxPackage.open(filePath);
  const parts = pkg.listParts();

  // 1. Metadata
  const metadata: DocumentInspectionReport['metadata'] = {};
  if (pkg.hasPart('docProps/core.xml')) {
    const core = xmlParser.parse(await pkg.readTextPart('docProps/core.xml'))['cp:coreProperties'] || {};
    const extractVal = (v: unknown): string | undefined => {
      if (typeof v === 'string') return v;
      if (v && typeof v === 'object' && '#text' in v) return String((v as Record<string, unknown>)['#text']);
      return undefined;
    };
    metadata.title = extractVal(core['dc:title']);
    metadata.subject = extractVal(core['dc:subject']);
    metadata.creator = extractVal(core['dc:creator']);
    metadata.lastModifiedBy = extractVal(core['cp:lastModifiedBy']);
    metadata.created = extractVal(core['dcterms:created']);
    metadata.modified = extractVal(core['dcterms:modified']);
  }
  if (pkg.hasPart('docProps/app.xml')) {
    const app = xmlParser.parse(await pkg.readTextPart('docProps/app.xml'))['Properties'] || {};
    if (typeof app.Application === 'string') metadata.application = app.Application;
  }

  const docXml = await pkg.readTextPart('word/document.xml');
  const stylesXml = pkg.hasPart('word/styles.xml') ? await pkg.readTextPart('word/styles.xml') : '';
  const fontTableXml = pkg.hasPart('word/fontTable.xml') ? await pkg.readTextPart('word/fontTable.xml') : '';
  const relsXml = pkg.hasPart('word/_rels/document.xml.rels') ? await pkg.readTextPart('word/_rels/document.xml.rels') : '';

  // 2. Page geometry from trailing <w:sectPr>
  const sectMatch = /<w:sectPr[\s\S]*?<\/w:sectPr>(?=\s*<\/w:body>)/.exec(docXml);
  const sectXml = sectMatch ? sectMatch[0] : '';
  const pgSzMatch = /<w:pgSz\b([^>]*)\/>/.exec(sectXml);
  const pgMarMatch = /<w:pgMar\b([^>]*)\/>/.exec(sectXml);
  const attr = (str: string, name: string): string | undefined => {
    const m = new RegExp(`${name}="([^"]+)"`).exec(str);
    return m ? m[1] : undefined;
  };

  const widthMm = pgSzMatch ? dxaToMm(attr(pgSzMatch[1], 'w:w')) : undefined;
  const heightMm = pgSzMatch ? dxaToMm(attr(pgSzMatch[1], 'w:h')) : undefined;
  const orientation: 'portrait' | 'landscape' =
    pgSzMatch && attr(pgSzMatch[1], 'w:orient') === 'landscape' ? 'landscape' : 'portrait';

  const marginsCm = pgMarMatch
    ? {
        top: dxaToCm(attr(pgMarMatch[1], 'w:top')),
        bottom: dxaToCm(attr(pgMarMatch[1], 'w:bottom')),
        left: dxaToCm(attr(pgMarMatch[1], 'w:left')),
        right: dxaToCm(attr(pgMarMatch[1], 'w:right')),
      }
    : undefined;

  // 3. Fonts (real Complex Script + Latin + FontTable inventory)
  const csFonts = new Set<string>();
  const latinFonts = new Set<string>();
  const tableFonts = new Set<string>();

  for (const xmlSource of [docXml, stylesXml]) {
    for (const m of xmlSource.matchAll(/w:cs="([^"]+)"/g)) csFonts.add(unescapeXml(m[1]));
    for (const m of xmlSource.matchAll(/w:ascii="([^"]+)"/g)) latinFonts.add(unescapeXml(m[1]));
    for (const m of xmlSource.matchAll(/w:hAnsi="([^"]+)"/g)) latinFonts.add(unescapeXml(m[1]));
  }
  for (const m of fontTableXml.matchAll(/w:font\s+w:name="([^"]+)"/g)) {
    tableFonts.add(unescapeXml(m[1]));
  }

  // 4. Paragraphs, Headings, Lists, Health Forensics
  const allParagraphs = extractAllParagraphs(docXml);
  const headings: DocumentInspectionReport['headings'] = [];
  let nonEmptyParagraphCount = 0;
  let listItemCount = 0;
  let wordCount = 0;
  const sampleChunks: string[] = [];

  let bidiRightConflicts = 0;
  let headingsMissingKeepNext = 0;
  let versesMissingKeepLines = 0;
  let arabicRunsMissingRtl = 0;
  let arabicRunsMissingCsFont = 0;
  let consecutiveEmptyParagraphs = 0;
  let currentEmptyStreak = 0;

  // Check if Heading styles define keepNext in styles.xml
  const headingStyleHasKeepNext = new Set<number>();
  for (let lvl = 1; lvl <= 6; lvl++) {
    const stRe = new RegExp(`<w:style[^>]*w:styleId="Heading${lvl}"[^>]*>[\\s\\S]*?<\\/w:style>`, 'i');
    const stMatch = stRe.exec(stylesXml);
    if (stMatch && stMatch[0].includes('<w:keepNext')) {
      headingStyleHasKeepNext.add(lvl);
    }
  }
  const hasDocDefaultCsFont = /<w:docDefaults>[\s\S]*?w:cs="[^"]+"[\s\S]*?<\/w:docDefaults>/.test(stylesXml);

  for (const pXml of allParagraphs) {
    const text = extractParagraphPlainText(pXml).trim();
    const hasDrawingOrBreak = pXml.includes('<w:drawing') || pXml.includes('<w:br w:type="page"') || pXml.includes('<w:pBdr');

    if (!text) {
      // Only flag consecutive empty paragraphs outside intentional compact layout spacers / table track cells
      const isLayoutSpacer =
        pXml.includes('w:lineRule="exact"') ||
        pXml.includes('w:after="0"');
      if (!hasDrawingOrBreak && !isLayoutSpacer) {
        currentEmptyStreak++;
        if (currentEmptyStreak >= 2) consecutiveEmptyParagraphs++;
      } else {
        currentEmptyStreak = 0;
      }
      continue;
    }

    currentEmptyStreak = 0;
    nonEmptyParagraphCount++;
    const words = text.split(/\s+/).filter(Boolean);
    wordCount += words.length;
    if (sampleChunks.length < 8) sampleChunks.push(text);

    if (pXml.includes('<w:numPr>')) listItemCount++;

    // Detect Heading level via pStyle or outlineLvl
    let headingLevel = 0;
    const styleMatch = /w:pStyle\s+w:val="Heading(\d)"/i.exec(pXml);
    if (styleMatch) {
      headingLevel = Number.parseInt(styleMatch[1], 10);
    } else {
      const outlineMatch = /<w:outlineLvl\s+w:val="([0-5])"\s*\/>/.exec(pXml);
      if (outlineMatch) headingLevel = Number.parseInt(outlineMatch[1], 10) + 1;
    }

    if (headingLevel >= 1 && headingLevel <= 6) {
      const hasKeepNext = pXml.includes('<w:keepNext') || headingStyleHasKeepNext.has(headingLevel);
      headings.push({ level: headingLevel, text, hasKeepNext });
      if (!hasKeepNext) headingsMissingKeepNext++;
    }

    // Detect <w:bidi/> + <w:jc w:val="right"/> Word flip conflict
    const pPrMatch = /<w:pPr[\s\S]*?<\/w:pPr>/.exec(pXml);
    const pPrXml = pPrMatch ? pPrMatch[0] : '';
    if (pPrXml.includes('<w:bidi') && /<w:jc\s+w:val="right"\s*\/>/.test(pPrXml)) {
      bidiRightConflicts++;
    }

    // Detect unprotected Quranic verses or Hadiths
    if (isQuranOrHadithText(text) && !pPrXml.includes('<w:keepLines')) {
      versesMissingKeepLines++;
    }

    // Check Arabic runs for <w:rtl/> and Complex Script font
    for (const rMatch of pXml.matchAll(/<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/g)) {
      const rXml = rMatch[0];
      const rText = extractParagraphPlainText(`<w:p>${rXml}</w:p>`);
      if (containsArabic(rText)) {
        if (!rXml.includes('<w:rtl')) arabicRunsMissingRtl++;
        if (!hasDocDefaultCsFont && !/w:cs="/.test(rXml)) arabicRunsMissingCsFont++;
      }
    }
  }

  // 5. Tables inventory
  const tables: DocumentInspectionReport['tables'] = [];
  for (const tblMatch of docXml.matchAll(/<w:tbl(?:\s[^>]*)?>[\s\S]*?<\/w:tbl>/g)) {
    const tblXml = tblMatch[0];
    const trMatches = tblXml.match(/<w:tr\b/g) || [];
    const firstTr = /<w:tr\b[\s\S]*?<\/w:tr>/.exec(tblXml);
    const tcMatches = firstTr ? firstTr[0].match(/<w:tc\b/g) || [] : [];
    tables.push({
      rowCount: trMatches.length,
      columnCount: tcMatches.length,
      isRtl: tblXml.includes('<w:bidiVisual'),
      hasRepeatingHeader: tblXml.includes('<w:tblHeader'),
      hasCantSplit: tblXml.includes('<w:cantSplit'),
    });
  }

  // 6. Media, Footnotes, Relationships integrity
  const mediaFiles = parts.filter((p) => p.startsWith('word/media/'));
  let footnoteCount = 0;
  if (pkg.hasPart('word/footnotes.xml')) {
    const fnXml = await pkg.readTextPart('word/footnotes.xml');
    const fnIds = Array.from(fnXml.matchAll(/<w:footnote\b[^>]*w:id="(\d+)"/g))
      .map((m) => Number.parseInt(m[1], 10))
      .filter((id) => id > 0);
    footnoteCount = fnIds.length;
  }

  const brokenRelationships: string[] = [];
  for (const rel of relsXml.matchAll(/<Relationship\b([^>]*)\/>/g)) {
    const attrs = rel[1];
    if (/TargetMode="External"/i.test(attrs)) continue;
    const target = attr(attrs, 'Target');
    if (target) {
      const fullTarget = target.startsWith('/') ? target.slice(1) : `word/${target}`;
      if (!pkg.hasPart(fullTarget)) {
        brokenRelationships.push(fullTarget);
      }
    }
  }

  const hasHeader = /<w:headerReference\b/.test(sectXml);
  const hasFooter = /<w:footerReference\b/.test(sectXml);

  return {
    filePath,
    metadata,
    pageGeometry: {
      widthMm,
      heightMm,
      orientation,
      marginsCm,
      differentFirstPage: /<w:titlePg\b/.test(sectXml),
      hasPageBorders: /<w:pgBorders\b/.test(sectXml),
      rtlSection: /<w:bidi\b/.test(sectXml),
    },
    structuralSummary: {
      paragraphCount: allParagraphs.length,
      nonEmptyParagraphCount,
      wordCount,
      headingCount: headings.length,
      tableCount: tables.length,
      listItemCount,
      imageCount: mediaFiles.length,
      footnoteCount,
      hasHeader,
      hasFooter,
      isRtlDocument:
        docXml.includes('<w:bidi') || docXml.includes('<w:rtl') || detectTextDirection(sampleChunks.join(' ')) === 'rtl',
    },
    headings,
    tables,
    detectedFonts: {
      complexScript: Array.from(csFonts).sort(),
      latin: Array.from(latinFonts).sort(),
      declaredInFontTable: Array.from(tableFonts).sort(),
    },
    mediaFiles,
    ooxmlHealth: {
      bidiRightConflicts,
      headingsMissingKeepNext,
      versesMissingKeepLines,
      arabicRunsMissingRtl,
      arabicRunsMissingCsFont,
      consecutiveEmptyParagraphs,
      brokenRelationships,
    },
    sampleText: sampleChunks.join(' ').slice(0, 400),
  };
}

/**
 * High-fidelity DOCX -> Markdown converter preserving H1-H6, GFM tables, lists,
 * footnotes, and decoded XML entities.
 */
export async function extractDocxToMarkdown(filePath: string): Promise<{
  markdown: string;
  wordCount: number;
  characterCount: number;
  headingCount: number;
  tableCount: number;
  footnoteCount: number;
}> {
  const pkg = await DocxPackage.open(filePath);
  const docXml = await pkg.readTextPart('word/document.xml');
  const blocks = extractTopLevelBodyBlocks(docXml);

  // Build numId -> ordered/bullet lookup from word/numbering.xml if available
  const orderedNumIds = new Set<string>();
  if (pkg.hasPart('word/numbering.xml')) {
    const numXml = await pkg.readTextPart('word/numbering.xml');
    const abstractOrdered = new Set<string>();
    for (const abs of numXml.matchAll(/<w:abstractNum\s+w:abstractNumId="(\d+)"[\s\S]*?<\/w:abstractNum>/g)) {
      if (!/<w:numFmt\s+w:val="bullet"\s*\/>/.test(abs[0])) {
        abstractOrdered.add(abs[1]);
      }
    }
    for (const num of numXml.matchAll(/<w:num\s+w:numId="(\d+)"[\s\S]*?<w:abstractNumId\s+w:val="(\d+)"\s*\/>[\s\S]*?<\/w:num>/g)) {
      if (abstractOrdered.has(num[2])) orderedNumIds.add(num[1]);
    }
  }

  const mdBlocks: string[] = [];
  let headingCount = 0;
  let tableCount = 0;
  const listCounters = new Map<string, number>();

  for (const block of blocks) {
    if (block.type === 'p') {
      const pXml = block.raw;
      // Append inline footnote markers [^id]
      const withFnMarkers = pXml.replace(/<w:footnoteReference\s+w:id="(\d+)"\s*\/>/g, '<w:t>[^$1]</w:t>');
      const text = extractParagraphPlainText(withFnMarkers).trim();
      if (!text) continue;

      const styleMatch = /w:pStyle\s+w:val="Heading([1-6])"/i.exec(pXml);
      const outlineMatch = /<w:outlineLvl\s+w:val="([0-5])"\s*\/>/.exec(pXml);
      const headingLvl = styleMatch
        ? Number.parseInt(styleMatch[1], 10)
        : outlineMatch
          ? Number.parseInt(outlineMatch[1], 10) + 1
          : 0;

      if (headingLvl >= 1 && headingLvl <= 6) {
        headingCount++;
        mdBlocks.push(`${'#'.repeat(headingLvl)} ${text}`);
        continue;
      }

      const numMatch = /<w:numPr>[\s\S]*?<w:ilvl\s+w:val="(\d+)"\s*\/>[\s\S]*?<w:numId\s+w:val="(\d+)"\s*\/>[\s\S]*?<\/w:numPr>/.exec(pXml);
      if (numMatch) {
        const ilvl = Number.parseInt(numMatch[1], 10);
        const numId = numMatch[2];
        const indent = '  '.repeat(ilvl);
        if (orderedNumIds.has(numId)) {
          const key = `${numId}:${ilvl}`;
          const next = (listCounters.get(key) ?? 0) + 1;
          listCounters.set(key, next);
          mdBlocks.push(`${indent}${next}. ${text}`);
        } else {
          mdBlocks.push(`${indent}- ${text}`);
        }
        continue;
      }

      mdBlocks.push(text);
    } else if (block.type === 'tbl') {
      tableCount++;
      const rows: string[][] = [];
      for (const trMatch of block.raw.matchAll(/<w:tr(?:\s[^>]*)?>[\s\S]*?<\/w:tr>/g)) {
        const cells: string[] = [];
        for (const tcMatch of trMatch[0].matchAll(/<w:tc(?:\s[^>]*)?>[\s\S]*?<\/w:tc>/g)) {
          const cellPs = extractAllParagraphs(tcMatch[0])
            .map((p) => extractParagraphPlainText(p).trim())
            .filter(Boolean)
            .join(' ')
            .replace(/\|/g, '\\|');
          cells.push(cellPs);
        }
        if (cells.length > 0) rows.push(cells);
      }

      if (rows.length === 1 && rows[0].length === 1) {
        // Callout or cover box rendered cleanly as Markdown blockquote
        mdBlocks.push(`> ${rows[0][0]}`);
      } else if (rows.length > 0) {
        const colCount = Math.max(...rows.map((r) => r.length));
        const padRow = (r: string[]) => Array.from({ length: colCount }, (_, i) => r[i] ?? '');
        const header = `| ${padRow(rows[0]).join(' | ')} |`;
        const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
        const body = rows.slice(1).map((r) => `| ${padRow(r).join(' | ')} |`);
        mdBlocks.push([header, sep, ...body].join('\n'));
      }
    }
  }

  // Append footnotes section if word/footnotes.xml has user footnotes
  let footnoteCount = 0;
  if (pkg.hasPart('word/footnotes.xml')) {
    const fnXml = await pkg.readTextPart('word/footnotes.xml');
    const fnLines: string[] = [];
    for (const fnMatch of fnXml.matchAll(/<w:footnote\b[^>]*w:id="(\d+)"[^>]*>([\s\S]*?)<\/w:footnote>/g)) {
      const id = Number.parseInt(fnMatch[1], 10);
      if (id <= 0) continue;
      const fnText = extractAllParagraphs(fnMatch[2])
        .map((p) => extractParagraphPlainText(p).trim())
        .filter(Boolean)
        .join(' ');
      if (fnText) {
        footnoteCount++;
        fnLines.push(`[^${id}]: ${fnText}`);
      }
    }
    if (fnLines.length > 0) {
      mdBlocks.push('---\n\n' + fnLines.join('\n'));
    }
  }

  const markdown = mdBlocks.join('\n\n');
  const wordCount = markdown.split(/\s+/).filter(Boolean).length;

  return {
    markdown,
    wordCount,
    characterCount: markdown.length,
    headingCount,
    tableCount,
    footnoteCount,
  };
}
