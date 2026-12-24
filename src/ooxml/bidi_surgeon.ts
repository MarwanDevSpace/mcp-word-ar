import { resolveTheme, type ThemeId } from '../design/themes.js';
import { containsArabic, detectTextDirection, isQuranOrHadithText } from '../design/typography.js';
import { buildFooterXml, type PageNumberStyle } from './builder.js';
import { DocxPackage } from './package.js';
import {
  applyPPrToParagraph,
  applyRPrToRun,
  escapeXml,
  extractParagraphPlainText,
} from './xml_utils.js';

export type HeadingBidiMode = 'ecma_start' | 'physical_right_legacy';

export interface BidiSurgeryOptions {
  fixHeadings?: boolean;
  headingBidiMode?: HeadingBidiMode;
  justifyBodyParagraphs?: boolean;
  protectVersesAndHadiths?: boolean;
  isolateEnglishParagraphs?: boolean;
  enforceComplexScriptFonts?: boolean;
  arabicFontFamily?: string;
  fixTablesRtl?: boolean;
  fixFootnoteSeparators?: boolean;
  injectPageNumbers?: boolean;
  pageNumberStyle?: PageNumberStyle;
  theme?: ThemeId;
}

export interface BidiSurgeryReport {
  documentPath: string;
  headingBidiMode: HeadingBidiMode;
  totalParagraphsProcessed: number;
  headingsFixed: number;
  bodyParagraphsJustified: number;
  versesProtected: number;
  englishParagraphsIsolated: number;
  arabicRunsFixed: number;
  tablesFixed: number;
  footnoteSeparatorFixed: boolean;
  pageNumbersInjected: boolean;
}

const ARABIC_HEADING_PREFIX_RE =
  /^(?:المبحث|المطلب|الفصل|الباب|التمهيد|المقدمة|الخاتمة|المستخلص|الفهرس|المراجع|المصادر|البند|المادة|أولاً|ثانياً|ثالثاً|رابعاً|خامساً)(?:[\s:—-]|$)/;

export class BidiOpenXmlSurgeon {
  public async enforce(
    filePath: string,
    options: BidiSurgeryOptions = {},
    outputPath?: string
  ): Promise<BidiSurgeryReport> {
    const pkg = await DocxPackage.open(filePath);
    const theme = resolveTheme(options.theme);

    const fixHeadings = options.fixHeadings ?? true;
    const headingBidiMode: HeadingBidiMode = options.headingBidiMode ?? 'ecma_start';
    const justifyBody = options.justifyBodyParagraphs ?? true;
    const protectVerses = options.protectVersesAndHadiths ?? true;
    const isolateEnglish = options.isolateEnglishParagraphs ?? true;
    const enforceCsFonts = options.enforceComplexScriptFonts ?? true;
    const arabicFont = options.arabicFontFamily || theme.fonts.arabicBody;
    const fixTablesRtl = options.fixTablesRtl ?? true;
    const fixFootnoteSep = options.fixFootnoteSeparators ?? true;
    const injectPageNumbers = options.injectPageNumbers ?? false;

    let docXml = await pkg.readTextPart('word/document.xml');

    let totalParagraphsProcessed = 0;
    let headingsFixed = 0;
    let bodyParagraphsJustified = 0;
    let versesProtected = 0;
    let englishParagraphsIsolated = 0;
    let arabicRunsFixed = 0;
    let tablesFixed = 0;

    // 1. Process paragraphs while preserving all attributes and canonical <w:pPr>/<w:rPr> ordering
    docXml = docXml.replace(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g, (pXml) => {
      // Skip paragraphs that only contain drawings/page breaks with no text
      const plainText = extractParagraphPlainText(pXml).trim();
      if (!plainText) return pXml;

      totalParagraphsProcessed++;

      // Skip paragraphs inside TOC fields
      if (pXml.includes('TOC \\o') || pXml.includes('w:fldChar')) {
        return pXml;
      }

      const dir = detectTextDirection(plainText);
      const isEnglish = dir === 'ltr';
      const isCenteredExplicit = /<w:jc\s+w:val="center"\s*\/>/.test(pXml);
      const isCaption = /w:pStyle\s+w:val="Caption"/i.test(pXml);
      const isTocHeading = /w:pStyle\s+w:val="TOCHeading"/i.test(pXml);
      const hasExplicitLtrBidi = /<w:bidi\s+w:val="(?:0|false)"\s*\/>/i.test(pXml);

      if (isTocHeading) {
        return pXml;
      }

      const isHeading =
        /w:pStyle\s+w:val="Heading[1-6]"/i.test(pXml) ||
        /<w:outlineLvl\s+w:val="[0-5]"\s*\/>/.test(pXml) ||
        (!hasExplicitLtrBidi && ARABIC_HEADING_PREFIX_RE.test(plainText));

      const isVerse = isQuranOrHadithText(plainText);

      let updated = pXml;

      if ((isEnglish || hasExplicitLtrBidi) && isolateEnglish) {
        const jcUpdate = isCenteredExplicit ? '<w:jc w:val="center"/>' : '<w:jc w:val="left"/>';
        updated = applyPPrToParagraph(updated, {
          'w:bidi': '<w:bidi w:val="0"/>',
          'w:jc': jcUpdate,
          'w:widowControl': '<w:widowControl/>',
        });
        updated = updated.replace(/<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/g, (rXml) => {
          const runText = extractParagraphPlainText(`<w:p>${rXml}</w:p>`);
          if (!containsArabic(runText)) {
            return applyRPrToRun(rXml, {
              'w:rtl': '<w:rtl w:val="0"/>',
              'w:lang': '<w:lang w:val="en-US"/>',
            });
          }
          return rXml;
        });
        englishParagraphsIsolated++;
      } else if (isHeading && fixHeadings) {
        if (headingBidiMode === 'ecma_start') {
          updated = applyPPrToParagraph(updated, {
            'w:keepNext': '<w:keepNext/>',
            'w:keepLines': '<w:keepLines/>',
            'w:widowControl': '<w:widowControl/>',
            'w:bidi': '<w:bidi/>',
            'w:jc': isCenteredExplicit ? '<w:jc w:val="center"/>' : '<w:jc w:val="start"/>',
          });
        } else {
          // Legacy physical right mode (only recommended for pure-Arabic unnumbered headings)
          updated = applyPPrToParagraph(updated, {
            'w:keepNext': '<w:keepNext/>',
            'w:keepLines': '<w:keepLines/>',
            'w:widowControl': '<w:widowControl/>',
            'w:bidi': null,
            'w:jc': isCenteredExplicit ? '<w:jc w:val="center"/>' : '<w:jc w:val="right"/>',
          });
        }
        const runRes = this.fixArabicRuns(updated, arabicFont, enforceCsFonts);
        updated = runRes.xml;
        arabicRunsFixed += runRes.count;
        headingsFixed++;
      } else if (isVerse && protectVerses) {
        updated = applyPPrToParagraph(updated, {
          'w:keepLines': '<w:keepLines/>',
          'w:widowControl': '<w:widowControl/>',
          'w:bidi': '<w:bidi/>',
          ...(isCenteredExplicit ? {} : { 'w:jc': '<w:jc w:val="both"/>' }),
        });
        const runRes = this.fixArabicRuns(updated, arabicFont, enforceCsFonts);
        updated = runRes.xml;
        arabicRunsFixed += runRes.count;
        versesProtected++;
      } else if (justifyBody && !isCaption) {
        const updates: Record<string, string | null> = {
          'w:widowControl': '<w:widowControl/>',
          'w:bidi': '<w:bidi/>',
        };
        // Respect explicitly centered titles/captions/signatures and list items
        if (!isCenteredExplicit && !pXml.includes('<w:numPr>')) {
          updates['w:jc'] = '<w:jc w:val="both"/>';
        }
        updated = applyPPrToParagraph(updated, updates);
        const runRes = this.fixArabicRuns(updated, arabicFont, enforceCsFonts);
        updated = runRes.xml;
        arabicRunsFixed += runRes.count;
        bodyParagraphsJustified++;
      } else {
        const runRes = this.fixArabicRuns(updated, arabicFont, enforceCsFonts);
        updated = runRes.xml;
        arabicRunsFixed += runRes.count;
      }

      return updated;
    });

    // 2. Ensure RTL tables have <w:bidiVisual/> and rows have <w:cantSplit/>
    if (fixTablesRtl) {
      docXml = docXml.replace(/<w:tbl(?:\s[^>]*)?>[\s\S]*?<\/w:tbl>/g, (tblXml) => {
        const tblPlain = extractParagraphPlainText(tblXml);
        // Also handle explicit LTR tables: ensure bidiVisual is absent and cells stay LTR
        if (!containsArabic(tblPlain)) {
          return tblXml.replace(/<w:bidiVisual\s*\/>/g, '');
        }

        let nextTbl = tblXml;
        let touched = false;
        if (!nextTbl.includes('<w:bidiVisual')) {
          if (nextTbl.includes('<w:tblPr>')) {
            nextTbl = nextTbl.replace('<w:tblPr>', '<w:tblPr><w:bidiVisual/>');
            touched = true;
          } else {
            nextTbl = nextTbl.replace(/^<w:tbl(?:\s[^>]*)?>/, (m) => `${m}<w:tblPr><w:bidiVisual/></w:tblPr>`);
            touched = true;
          }
        }
        nextTbl = nextTbl.replace(/<w:tr(?:\s[^>]*)?>/g, (trOpen, offset) => {
          const slice = nextTbl.slice(offset, offset + 200);
          if (slice.includes('<w:cantSplit')) return trOpen;
          if (slice.includes('<w:trPr>')) return trOpen;
          touched = true;
          return `${trOpen}<w:trPr><w:cantSplit/></w:trPr>`;
        });

        if (touched) tablesFixed++;
        return nextTbl;
      });
    }

    pkg.writeTextPart('word/document.xml', docXml);

    // 3. Fix RTL footnote separator line in word/footnotes.xml if present
    let footnoteSeparatorFixed = false;
    if (fixFootnoteSep && pkg.hasPart('word/footnotes.xml')) {
      let fnXml = await pkg.readTextPart('word/footnotes.xml');
      const before = fnXml;
      fnXml = fnXml.replace(
        /<w:footnote\s+w:type="(separator|continuationSeparator)"[^>]*>[\s\S]*?<\/w:footnote>/g,
        (block) =>
          block.replace(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/, (pXml) =>
            applyPPrToParagraph(pXml, {
              'w:bidi': '<w:bidi/>',
              'w:jc': '<w:jc w:val="right"/>',
            })
          )
      );
      if (fnXml !== before) {
        pkg.writeTextPart('word/footnotes.xml', fnXml);
        footnoteSeparatorFixed = true;
      }
    }

    // 4. Properly wire dynamic page numbering (Content_Types + rels + sectPr!) if requested
    let pageNumbersInjected = false;
    if (injectPageNumbers) {
      const footerXml = buildFooterXml({
        pageNumberStyle: options.pageNumberStyle ?? 'arabic_of_total',
        isRtl: true,
        showDivider: true,
        theme,
      });
      await pkg.setHeaderFooterParts({ footerXml });
      pageNumbersInjected = true;
    }

    const finalPath = await pkg.save(outputPath || filePath);

    return {
      documentPath: finalPath,
      headingBidiMode,
      totalParagraphsProcessed,
      headingsFixed,
      bodyParagraphsJustified,
      versesProtected,
      englishParagraphsIsolated,
      arabicRunsFixed,
      tablesFixed,
      footnoteSeparatorFixed,
      pageNumbersInjected,
    };
  }

  private fixArabicRuns(
    paragraphXml: string,
    arabicFont: string,
    enforceCsFonts: boolean
  ): { xml: string; count: number } {
    let count = 0;
    const xml = paragraphXml.replace(/<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/g, (rXml) => {
      if (rXml.includes('<w:drawing') || rXml.includes('<w:footnoteReference')) return rXml;
      const runText = extractParagraphPlainText(`<w:p>${rXml}</w:p>`);
      if (!containsArabic(runText)) return rXml;

      const updates: Record<string, string | null> = {
        'w:rtl': '<w:rtl/>',
      };

      if (enforceCsFonts) {
        const hasRFonts = /<w:rFonts\b[^>]*\/>/.exec(rXml);
        if (hasRFonts) {
          if (!/w:cs="/.test(hasRFonts[0])) {
            updates['w:rFonts'] = hasRFonts[0].replace(/\/>$/, ` w:cs="${escapeXml(arabicFont)}"/>`);
          }
        } else {
          updates['w:rFonts'] = `<w:rFonts w:cs="${escapeXml(arabicFont)}"/>`;
        }

        const szMatch = /<w:sz\s+w:val="(\d+)"\s*\/>/.exec(rXml);
        if (szMatch && !/<w:szCs\b/.test(rXml)) {
          updates['w:szCs'] = `<w:szCs w:val="${szMatch[1]}"/>`;
        }

        if (!/<w:lang\b[^>]*w:bidi=/.test(rXml)) {
          updates['w:lang'] = '<w:lang w:val="en-US" w:bidi="ar-SA"/>';
        }
      }

      const nextRun = applyRPrToRun(rXml, updates);
      if (nextRun !== rXml) count++;
      return nextRun;
    });
    return { xml, count };
  }
}
