import { containsArabic, toEasternArabicDigits, toWesternArabicDigits } from '../design/typography.js';
import { DocxPackage } from '../ooxml/package.js';
import { escapeXml, unescapeXml } from '../ooxml/xml_utils.js';

export interface ArabicTextRepairOptions {
  fixArabicPunctuation?: boolean;
  fixPunctuationSpacing?: boolean;
  convertQuotesToGuillemets?: boolean;
  injectBidiIsolates?: boolean;
  standardizeDigits?: 'eastern' | 'western' | 'none';
  trimExtraSpaces?: boolean;
  removeKashida?: boolean;
  normalizeAlef?: boolean;
  normalizeYeh?: boolean;
  forceAllYeh?: boolean;
}

export interface ArabicTextRepairResult {
  originalText: string;
  repairedText: string;
  transformationsApplied: string[];
  warnings: string[];
  changed: boolean;
}

/**
 * Common Arabic words legitimately ending in Alef Maqsura (ى) that must NOT be
 * corrupted into dotted Yeh (ي) during casual normalization.
 */
const PROTECTED_ALEF_MAQSURA = new Set([
  'على', 'إلى', 'الى', 'حتى', 'متى', 'لدى', 'سوى', 'بلى', 'أنى', 'عسى',
  'أولى', 'اولى', 'أخرى', 'اخرى', 'كبرى', 'صغرى', 'عظمى', 'عليا', 'أدنى',
  'أعلى', 'اعلى', 'أقصى', 'اقصى', 'مستشفى', 'مبنى', 'معنى', 'مرمى', 'مدى',
  'هدى', 'ندى', 'صدى', 'فتى', 'قرى', 'قوى', 'رؤى', 'شتى', 'موسى', 'عيسى',
  'يحيى', 'مصطفى', 'مرتضى', 'جرى', 'رأى', 'سعى', 'قضى', 'مضى', 'أتى', 'بنى',
  'روى', 'تلى', 'صلى', 'سمى', 'أوصى', 'أعطى', 'ألقى', 'أجرى', 'أنهى', 'استثنى',
  'تبنى', 'تلقى', 'تولى', 'تخطى', 'تعدى', 'ارتقى', 'اقتضى', 'استوفى', 'يتولى',
  'يسعى', 'يرى', 'يبقى', 'يخشى', 'ينبغى', 'محتوى', 'مستوى', 'منتدى', 'ملتقى',
]);

const LRI = '\u2066';
const PDI = '\u2069';

export class ArabicTextRepairEngine {
  public static repair(text: string, options: ArabicTextRepairOptions = {}): ArabicTextRepairResult {
    const opts: Required<ArabicTextRepairOptions> = {
      fixArabicPunctuation: options.fixArabicPunctuation ?? true,
      fixPunctuationSpacing: options.fixPunctuationSpacing ?? true,
      convertQuotesToGuillemets: options.convertQuotesToGuillemets ?? false,
      injectBidiIsolates: options.injectBidiIsolates ?? false,
      standardizeDigits: options.standardizeDigits ?? 'none',
      trimExtraSpaces: options.trimExtraSpaces ?? true,
      removeKashida: options.removeKashida ?? false,
      normalizeAlef: options.normalizeAlef ?? false,
      normalizeYeh: options.normalizeYeh ?? false,
      forceAllYeh: options.forceAllYeh ?? false,
    };

    const applied: string[] = [];
    const warnings: string[] = [];
    const hasArabic = containsArabic(text);

    // Protect URLs, email addresses, and inline code spans with tokens so we never mangle them
    const protectedSpans: string[] = [];
    const protect = (raw: string): string => {
      const idx = protectedSpans.length;
      protectedSpans.push(raw);
      return `\uE000${idx}\uE001`;
    };

    let current = text
      .replace(/https?:\/\/[^\s<>()]+/gi, protect)
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, protect)
      .replace(/`[^`]+`/g, protect);

    // 1. Remove Kashida (Tatweel)
    if (opts.removeKashida && current.includes('ـ')) {
      current = current.replace(/ـ+/g, '');
      applied.push('Stripped Kashida/Tatweel (ـ) characters');
    }

    // 2. Arabic punctuation localization (only when text contains Arabic)
    if (opts.fixArabicPunctuation && hasArabic) {
      const before = current;
      // Convert Latin comma/semicolon/question mark after Arabic letters, digits, brackets, or protected tokens
      // (while never corrupting English decimals like 3.14 or 1,000 numbers)
      current = current
        .replace(/([\u0600-\u06FF\u0750-\u077F0-9٠-٩)»﴾\uE001])[ \t]*,(?![0-9٠-٩])/g, '$1،')
        .replace(/([\u0600-\u06FF\u0750-\u077F0-9٠-٩)»﴾\uE001])[ \t]*;/g, '$1؛')
        .replace(/([\u0600-\u06FF\u0750-\u077F0-9٠-٩)»﴾\uE001])[ \t]*\?/g, '$1؟')
        .replace(/\.{3}/g, '…');
      if (current !== before) {
        applied.push('Localized Arabic punctuation (، ؛ ؟ …)');
      }
    }

    // 3. Convert straight quotes around Arabic phrases to Arabic guillemets «...»
    if (opts.convertQuotesToGuillemets && hasArabic) {
      const before = current;
      current = current.replace(/"([^"\n]*[\u0600-\u06FF][^"\n]*)"/g, '«$1»');
      if (current !== before) {
        applied.push('Converted Arabic quotation marks to guillemets («...»)');
      }
    }

    // 4. Punctuation & bracket spacing discipline
    if (opts.fixPunctuationSpacing) {
      const before = current;
      // Remove space before closing punctuation marks
      current = current.replace(/[ \t]+([،؛؟.:!])/g, '$1');
      // Ensure single space after Arabic punctuation when followed by a letter/digit
      current = current.replace(/([،؛؟])([^\s\n)"'»﴾\].,;:!?])/g, '$1 $2');
      // Clean spaces inside parentheses & guillemets
      current = current
        .replace(/\([ \t]+/g, '(')
        .replace(/[ \t]+\)/g, ')')
        .replace(/«[ \t]+/g, '«')
        .replace(/[ \t]+»/g, '»');
      // Ensure breathing space outside parentheses adjacent to Arabic letters (covering full Arabic range)
      current = current
        .replace(/([\u0600-\u06FF])\(/g, '$1 (')
        .replace(/\)([\u0600-\u06FF])/g, ') $1');

      if (current !== before) {
        applied.push('Normalized punctuation and bracket spacing');
      }
    }

    // 5. Optional Alef normalization (with explicit warning)
    if (opts.normalizeAlef) {
      const before = current;
      current = current.replace(/[أإآ]/g, 'ا');
      if (current !== before) {
        applied.push('Normalized Alef forms (أ، إ، آ → ا)');
        warnings.push('normalizeAlef alters Hamzat al-Qat‘ — avoid on Quranic, literary, or formal editorial prose.');
      }
    }

    // 6. Optional Yeh normalization with Alef Maqsura safety guard
    if (opts.normalizeYeh) {
      const before = current;
      if (opts.forceAllYeh) {
        current = current.replace(/ى/g, 'ي');
        warnings.push('forceAllYeh replaced all Alef Maqsura (ى → ي) including particles like على/إلى.');
      } else {
        current = current.replace(/[\u0600-\u06FF]+/g, (word) => {
          if (!word.includes('ى')) return word;
          if (PROTECTED_ALEF_MAQSURA.has(word)) return word;
          // Strip common Arabic proclitics & definite article (ال، وال، بال، كال، فال، لل، و، ف، ب، ل، ك)
          const stripped = word.replace(/^(?:وبال|وكال|وفال|وال|فال|بال|كال|لل|ال|و|ف|ب|ل|ك)/, '');
          if (stripped.length >= 3 && PROTECTED_ALEF_MAQSURA.has(stripped)) {
            return word;
          }
          return word.replace(/ى/g, 'ي');
        });
      }
      if (current !== before) {
        applied.push(
          opts.forceAllYeh
            ? 'Normalized all Dotless Yeh (ى → ي)'
            : 'Normalized Dotless Yeh (ى → ي) while protecting common Alef Maqsura words'
        );
      }
    }

    // 7. Numeral standardization (outside protected URLs/code)
    if (opts.standardizeDigits === 'eastern') {
      const before = current;
      current = toEasternArabicDigits(current);
      if (current !== before) applied.push('Standardized numerals to Eastern Arabic (٠-٩)');
    } else if (opts.standardizeDigits === 'western') {
      const before = current;
      current = toWesternArabicDigits(current);
      if (current !== before) applied.push('Standardized numerals to Western Arabic (0-9)');
    }

    // 8. Inject Unicode BiDi Isolates (LRI...PDI) around inline Latin runs inside Arabic sentences
    if (opts.injectBidiIsolates && hasArabic) {
      const before = current;
      // Only wrap Latin sequences that are not already isolated
      current = current.replace(/(?<!\u2066)\b([A-Za-z][A-Za-z0-9._+-]*(?:\s+[A-Za-z0-9._+-]+){0,5})\b(?!\u2069)/g, `${LRI}$1${PDI}`);
      // Prevent stray whitespace between parentheses/guillemets and BiDi isolate marks
      current = current
        .replace(/\([ \t]*\u2066[ \t]+/g, '(\u2066')
        .replace(/[ \t]+\u2069[ \t]*\)/g, '\u2069)')
        .replace(/«[ \t]*\u2066[ \t]+/g, '«\u2066')
        .replace(/[ \t]+\u2069[ \t]*»/g, '\u2069»')
        .replace(/([\u0600-\u06FF])\u2066/g, '$1 \u2066')
        .replace(/\u2069([\u0600-\u06FF])/g, '\u2069 $1');
      if (current !== before) {
        applied.push('Injected Unicode BiDi isolates (LRI/PDI) around embedded Latin phrases');
      }
    }

    // 9. Trim extra spaces while preserving paragraph line breaks
    if (opts.trimExtraSpaces) {
      const before = current;
      current = current
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n[ \t]+/g, '\n')
        .trim();
      if (current !== before) {
        applied.push('Collapsed redundant spaces and tabs');
      }
    }

    // Restore protected spans (URLs, emails, code)
    current = current.replace(/\uE000(\d+)\uE001/g, (_, idxStr: string) => protectedSpans[Number(idxStr)] ?? '');

    return {
      originalText: text,
      repairedText: current,
      transformationsApplied: applied,
      warnings,
      changed: current !== text,
    };
  }

  /**
   * Applies Arabic text repair directly across all <w:t> text nodes in a .docx file.
   */
  public static async repairDocxFile(
    filePath: string,
    options: ArabicTextRepairOptions = {},
    outputPath?: string
  ): Promise<{
    inputPath: string;
    outputPath: string;
    runsProcessed: number;
    runsModified: number;
    transformationsSummary: string[];
    warnings: string[];
  }> {
    const pkg = await DocxPackage.open(filePath);
    let docXml = await pkg.readTextPart('word/document.xml');

    let runsProcessed = 0;
    let runsModified = 0;
    const allTransformations = new Set<string>();
    const allWarnings = new Set<string>();

    docXml = docXml.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)(<\/w:t>)/g, (full, openTag: string, inner: string, closeTag: string) => {
      const decoded = unescapeXml(inner);
      if (!decoded.trim()) return full;
      runsProcessed++;

      // Preserve leading/trailing boundary spaces on individual Word runs!
      const leadSpace = /^(\s*)/.exec(decoded)?.[1] ?? '';
      const trailSpace = /(\s*)$/.exec(decoded)?.[1] ?? '';
      const core = decoded.slice(leadSpace.length, decoded.length - trailSpace.length);

      const res = this.repair(core, options);
      for (const t of res.transformationsApplied) allTransformations.add(t);
      for (const w of res.warnings) allWarnings.add(w);

      if (!res.changed) return full;
      runsModified++;
      const finalOpen = openTag.includes('xml:space=') ? openTag : '<w:t xml:space="preserve">';
      return `${finalOpen}${escapeXml(leadSpace + res.repairedText + trailSpace)}${closeTag}`;
    });

    pkg.writeTextPart('word/document.xml', docXml);
    const saved = await pkg.save(outputPath || filePath);

    return {
      inputPath: filePath,
      outputPath: saved,
      runsProcessed,
      runsModified,
      transformationsSummary: Array.from(allTransformations),
      warnings: Array.from(allWarnings),
    };
  }
}
