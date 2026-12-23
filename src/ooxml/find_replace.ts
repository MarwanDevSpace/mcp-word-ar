import { assertSafeRegex } from '../security/workspace.js';
import { DocxPackage } from './package.js';
import { escapeXml, unescapeXml } from './xml_utils.js';

export interface FindReplaceOptions {
  find: string;
  replace: string;
  useRegex?: boolean;
  caseSensitive?: boolean;
  includeHeadersFooters?: boolean;
  includeFootnotes?: boolean;
  outputPath?: string;
}

export interface FindReplaceResult {
  inputPath: string;
  outputPath: string;
  totalReplacements: number;
  partsModified: Array<{ part: string; replacements: number }>;
}

interface TextSegment {
  startInXml: number;
  endInXml: number;
  openTag: string;
  rawInner: string;
  decoded: string;
  textStart: number;
  textEnd: number;
}

/**
 * Performs split-run-aware find-and-replace within a single <w:p> element.
 * Handles Word's split <w:t> runs (e.g., "<w:t>مر</w:t><w:t>حباً</w:t>") seamlessly
 * while preserving the first matched run's formatting (<w:rPr>).
 */
function replaceInsideParagraph(
  pXml: string,
  regex: RegExp,
  replacement: string
): { xml: string; count: number } {
  const segments: TextSegment[] = [];
  const tRegex = /(<w:t(?:\s[^>]*)?>)([\s\S]*?)(<\/w:t>)/g;
  let fullText = '';
  let m: RegExpExecArray | null;

  while ((m = tRegex.exec(pXml)) !== null) {
    const decoded = unescapeXml(m[2]);
    const textStart = fullText.length;
    fullText += decoded;
    segments.push({
      startInXml: m.index,
      endInXml: m.index + m[0].length,
      openTag: m[1],
      rawInner: m[2],
      decoded,
      textStart,
      textEnd: fullText.length,
    });
  }

  if (segments.length === 0) return { xml: pXml, count: 0 };

  // Find all non-overlapping matches in the reconstructed paragraph text
  regex.lastIndex = 0;
  const matches: Array<{ start: number; end: number; replacementText: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(fullText)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex++;
      continue;
    }
    const rep = match[0].replace(new RegExp(regex.source, regex.flags.replace('g', '')), replacement);
    matches.push({ start: match.index, end: match.index + match[0].length, replacementText: rep });
    if (!regex.global) break;
  }

  if (matches.length === 0) return { xml: pXml, count: 0 };

  // Mutate segment decoded texts in reverse match order so offsets stay valid
  const segTexts = segments.map((s) => s.decoded);

  for (let mi = matches.length - 1; mi >= 0; mi--) {
    const { start, end, replacementText } = matches[mi];
    let inserted = false;

    for (let si = 0; si < segments.length; si++) {
      const seg = segments[si];
      if (seg.textEnd <= start || seg.textStart >= end) continue;

      const localStart = Math.max(0, start - seg.textStart);
      const localEnd = Math.min(seg.decoded.length, end - seg.textStart);
      const cur = segTexts[si];

      // Note: because we iterate matches right-to-left, localStart/localEnd remain valid on prefix
      if (!inserted) {
        segTexts[si] = cur.slice(0, localStart) + replacementText + cur.slice(localEnd);
        inserted = true;
      } else {
        segTexts[si] = cur.slice(0, localStart) + cur.slice(localEnd);
      }
    }
  }

  // Reassemble paragraph XML from segments back-to-front
  let out = pXml;
  for (let si = segments.length - 1; si >= 0; si--) {
    const seg = segments[si];
    const newText = segTexts[si];
    if (newText === seg.decoded) continue;
    const openTag = seg.openTag.includes('xml:space=')
      ? seg.openTag
      : '<w:t xml:space="preserve">';
    out = out.slice(0, seg.startInXml) + `${openTag}${escapeXml(newText)}</w:t>` + out.slice(seg.endInXml);
  }

  return { xml: out, count: matches.length };
}

export async function findAndReplaceInDocx(
  filePath: string,
  options: FindReplaceOptions
): Promise<FindReplaceResult> {
  const pkg = await DocxPackage.open(filePath);
  const flags = options.caseSensitive === false ? 'gi' : 'g';

  let regex: RegExp;
  if (options.useRegex) {
    const safe = assertSafeRegex(options.find);
    regex = new RegExp(safe.source, flags);
  } else {
    const escaped = options.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    regex = new RegExp(escaped, flags);
  }

  const targetParts = ['word/document.xml'];
  if (options.includeHeadersFooters !== false) {
    for (const p of pkg.listParts()) {
      if (/^word\/(header|footer)\d*\.xml$/i.test(p)) targetParts.push(p);
    }
  }
  if (options.includeFootnotes !== false && pkg.hasPart('word/footnotes.xml')) {
    targetParts.push('word/footnotes.xml');
  }

  let totalReplacements = 0;
  const partsModified: Array<{ part: string; replacements: number }> = [];

  for (const part of targetParts) {
    if (!pkg.hasPart(part)) continue;
    const xml = await pkg.readTextPart(part);
    let partCount = 0;

    const updatedXml = xml.replace(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g, (pXml) => {
      const res = replaceInsideParagraph(pXml, regex, options.replace);
      partCount += res.count;
      return res.xml;
    });

    if (partCount > 0) {
      pkg.writeTextPart(part, updatedXml);
      totalReplacements += partCount;
      partsModified.push({ part, replacements: partCount });
    }
  }

  const finalOut = options.outputPath || filePath;
  if (totalReplacements > 0 || options.outputPath) {
    await pkg.save(finalOut);
  }

  return {
    inputPath: filePath,
    outputPath: finalOut,
    totalReplacements,
    partsModified,
  };
}
