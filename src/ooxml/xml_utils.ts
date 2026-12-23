import { XMLValidator } from 'fast-xml-parser';
import { OoxmlError } from '../core/errors.js';

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function unescapeXml(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

export function validateXmlWellFormed(xml: string, partLabel: string): void {
  const result = XMLValidator.validate(xml, { allowBooleanAttributes: false });
  if (result !== true) {
    const errMsg = result.err?.msg ?? 'Malformed XML';
    const line = result.err?.line ?? 0;
    const col = result.err?.col ?? 0;
    throw new OoxmlError(`XML validation failed for '${partLabel}' at line ${line}, col ${col}: ${errMsg}`);
  }
}

/**
 * Canonical ECMA-376 §17.3.1.26 child element order for <w:pPr>.
 * Violating this order causes Word to silently drop properties or trigger file-repair dialogs.
 */
const PPR_ORDER: readonly string[] = [
  'w:pStyle',
  'w:keepNext',
  'w:keepLines',
  'w:pageBreakBefore',
  'w:framePr',
  'w:widowControl',
  'w:numPr',
  'w:suppressLineNumbers',
  'w:pBdr',
  'w:shd',
  'w:tabs',
  'w:suppressAutoHyphens',
  'w:kinsoku',
  'w:wordWrap',
  'w:overflowPunct',
  'w:topLinePunct',
  'w:autoSpaceDE',
  'w:autoSpaceDN',
  'w:bidi',
  'w:adjustRightInd',
  'w:snapToGrid',
  'w:spacing',
  'w:ind',
  'w:contextualSpacing',
  'w:mirrorIndents',
  'w:suppressOverlap',
  'w:jc',
  'w:textDirection',
  'w:textAlignment',
  'w:textboxTightWrap',
  'w:outlineLvl',
  'w:divId',
  'w:cnfStyle',
  'w:rPr',
  'w:sectPr',
  'w:pPrChange',
];

/** Canonical ECMA-376 §17.3.2.28 child element order for <w:rPr>. */
const RPR_ORDER: readonly string[] = [
  'w:rStyle',
  'w:rFonts',
  'w:b',
  'w:bCs',
  'w:i',
  'w:iCs',
  'w:caps',
  'w:smallCaps',
  'w:strike',
  'w:dstrike',
  'w:outline',
  'w:shadow',
  'w:emboss',
  'w:imprint',
  'w:noProof',
  'w:snapToGrid',
  'w:vanish',
  'w:webHidden',
  'w:color',
  'w:spacing',
  'w:w',
  'w:kern',
  'w:position',
  'w:sz',
  'w:szCs',
  'w:highlight',
  'w:u',
  'w:effect',
  'w:bdr',
  'w:shd',
  'w:fitText',
  'w:vertAlign',
  'w:rtl',
  'w:cs',
  'w:em',
  'w:lang',
  'w:eastAsianLayout',
  'w:specVanish',
  'w:oMath',
  'w:rPrChange',
];

interface XmlChildNode {
  tag: string;
  raw: string;
}

/**
 * Splits direct child elements of a small OOXML property container (<w:pPr> or <w:rPr>).
 * Properly handles both self-closing tags and nested container tags (e.g., <w:pBdr>...</w:pBdr>).
 */
export function splitDirectXmlChildren(innerXml: string): XmlChildNode[] {
  const children: XmlChildNode[] = [];
  let i = 0;
  const len = innerXml.length;

  while (i < len) {
    const start = innerXml.indexOf('<', i);
    if (start === -1) break;

    // Skip comments or processing instructions
    if (innerXml.startsWith('<!--', start)) {
      const endComment = innerXml.indexOf('-->', start + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    const tagMatch = /^<([A-Za-z_][\w:.-]*)(?=[\s/>])/.exec(innerXml.slice(start));
    if (!tagMatch) {
      i = start + 1;
      continue;
    }

    const tag = tagMatch[1];
    // Find end of opening tag respecting quotes
    let j = start + tagMatch[0].length;
    let inQuote: string | null = null;
    while (j < len) {
      const ch = innerXml[j];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
      } else if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === '>') {
        break;
      }
      j++;
    }

    if (j >= len) break;

    const isSelfClosing = innerXml[j - 1] === '/';
    if (isSelfClosing) {
      children.push({ tag, raw: innerXml.slice(start, j + 1) });
      i = j + 1;
      continue;
    }

    // Match nested same-name tags until balanced closing tag
    let depth = 1;
    let cursor = j + 1;
    const openRegex = new RegExp(`<${tag}(?=[\\s/>])`, 'g');
    const closeToken = `</${tag}>`;

    while (depth > 0 && cursor < len) {
      const nextClose = innerXml.indexOf(closeToken, cursor);
      if (nextClose === -1) {
        cursor = len;
        break;
      }
      openRegex.lastIndex = cursor;
      const nextOpenMatch = openRegex.exec(innerXml);
      if (nextOpenMatch && nextOpenMatch.index < nextClose) {
        // Check whether that nested open is self-closing
        const closeBracket = innerXml.indexOf('>', nextOpenMatch.index);
        if (closeBracket !== -1 && innerXml[closeBracket - 1] !== '/') {
          depth++;
        }
        cursor = (closeBracket === -1 ? nextOpenMatch.index + 1 : closeBracket + 1);
      } else {
        depth--;
        cursor = nextClose + closeToken.length;
      }
    }

    children.push({ tag, raw: innerXml.slice(start, cursor) });
    i = cursor;
  }

  return children;
}

function mergeOrderedContainer(
  containerTag: 'w:pPr' | 'w:rPr',
  order: readonly string[],
  existingContainerXml: string | null,
  updates: Record<string, string | null>
): string {
  let inner = '';
  if (existingContainerXml) {
    const openEnd = existingContainerXml.indexOf('>');
    const closeStart = existingContainerXml.lastIndexOf(`</${containerTag}>`);
    if (openEnd !== -1 && closeStart > openEnd) {
      inner = existingContainerXml.slice(openEnd + 1, closeStart);
    }
  }

  const nodes = splitDirectXmlChildren(inner);
  const byTag = new Map<string, XmlChildNode[]>();

  for (const node of nodes) {
    const list = byTag.get(node.tag) ?? [];
    list.push(node);
    byTag.set(node.tag, list);
  }

  for (const [tag, rawValue] of Object.entries(updates)) {
    if (rawValue === null) {
      byTag.delete(tag);
    } else {
      byTag.set(tag, [{ tag, raw: rawValue }]);
    }
  }

  if (byTag.size === 0) {
    return '';
  }

  const orderedParts: string[] = [];
  for (const tag of order) {
    const items = byTag.get(tag);
    if (items) {
      for (const item of items) orderedParts.push(item.raw);
      byTag.delete(tag);
    }
  }
  // Preserve any unknown extension tags at the end
  for (const items of byTag.values()) {
    for (const item of items) orderedParts.push(item.raw);
  }

  return `<${containerTag}>${orderedParts.join('')}</${containerTag}>`;
}

/**
 * Merges updates into a <w:pPr> block and emits children in strict ECMA-376 canonical order.
 * Pass `null` as a value to remove a tag (e.g., `{ 'w:bidi': null }`).
 */
export function mergePPrXml(
  existingPPrXml: string | null,
  updates: Record<string, string | null>
): string {
  return mergeOrderedContainer('w:pPr', PPR_ORDER, existingPPrXml, updates);
}

/**
 * Merges updates into a <w:rPr> block and emits children in strict ECMA-376 canonical order.
 */
export function mergeRPrXml(
  existingRPrXml: string | null,
  updates: Record<string, string | null>
): string {
  return mergeOrderedContainer('w:rPr', RPR_ORDER, existingRPrXml, updates);
}

/**
 * Safely updates or inserts <w:pPr> inside any <w:p ...> element (preserving all <w:p> attributes).
 */
export function applyPPrToParagraph(
  paragraphXml: string,
  updates: Record<string, string | null>
): string {
  const openTagMatch = /^<w:p(?:\s[^>]*)?>/.exec(paragraphXml);
  if (!openTagMatch) return paragraphXml;

  const openTag = openTagMatch[0];
  const rest = paragraphXml.slice(openTag.length);

  // Check if direct child <w:pPr> exists at start of paragraph body
  const pPrMatch = /^\s*(<w:pPr(?:\s[^>]*)?\/>|<w:pPr(?:\s[^>]*)?>[\s\S]*?<\/w:pPr>)/.exec(rest);
  if (pPrMatch) {
    const existing = pPrMatch[1].endsWith('/>') ? '<w:pPr></w:pPr>' : pPrMatch[1];
    const merged = mergePPrXml(existing, updates);
    return openTag + rest.slice(0, pPrMatch.index) + merged + rest.slice(pPrMatch.index + pPrMatch[0].length);
  }

  const created = mergePPrXml(null, updates);
  return openTag + created + rest;
}

/**
 * Safely updates or inserts <w:rPr> inside any <w:r ...> element (preserving all <w:r> attributes).
 */
export function applyRPrToRun(
  runXml: string,
  updates: Record<string, string | null>
): string {
  const openTagMatch = /^<w:r(?:\s[^>]*)?>/.exec(runXml);
  if (!openTagMatch) return runXml;

  const openTag = openTagMatch[0];
  const rest = runXml.slice(openTag.length);

  const rPrMatch = /^\s*(<w:rPr(?:\s[^>]*)?\/>|<w:rPr(?:\s[^>]*)?>[\s\S]*?<\/w:rPr>)/.exec(rest);
  if (rPrMatch) {
    const existing = rPrMatch[1].endsWith('/>') ? '<w:rPr></w:rPr>' : rPrMatch[1];
    const merged = mergeRPrXml(existing, updates);
    return openTag + rest.slice(0, rPrMatch.index) + merged + rest.slice(rPrMatch.index + rPrMatch[0].length);
  }

  const created = mergeRPrXml(null, updates);
  return openTag + created + rest;
}

/**
 * Extracts readable plain text from a <w:p> element, properly decoding XML entities
 * and translating <w:tab/> and <w:br/> elements.
 */
export function extractParagraphPlainText(paragraphXml: string): string {
  const tokenRegex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br(?:\s[^>]*)?\/>|<w:cr\s*\/>/g;
  let out = '';
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(paragraphXml)) !== null) {
    if (match[1] !== undefined) {
      out += unescapeXml(match[1]);
    } else if (match[0].startsWith('<w:tab')) {
      out += '\t';
    } else {
      out += '\n';
    }
  }
  return out;
}

/**
 * Extracts top-level <w:p>...</w:p> or <w:tbl>...</w:tbl> blocks from <w:body>.
 * Unlike naive regexes, handles nested tables/paragraphs cleanly without breaking boundaries.
 */
export function extractTopLevelBodyBlocks(documentXml: string): Array<{ type: 'p' | 'tbl' | 'sectPr' | 'other'; raw: string }> {
  const bodyMatch = /<w:body(?:\s[^>]*)?>([\s\S]*)<\/w:body>/.exec(documentXml);
  if (!bodyMatch) return [];
  const children = splitDirectXmlChildren(bodyMatch[1]);
  return children.map((c) => {
    if (c.tag === 'w:p') return { type: 'p', raw: c.raw };
    if (c.tag === 'w:tbl') return { type: 'tbl', raw: c.raw };
    if (c.tag === 'w:sectPr') return { type: 'sectPr', raw: c.raw };
    return { type: 'other', raw: c.raw };
  });
}

/**
 * Extracts all <w:p>...</w:p> paragraphs (including those inside table cells) safely.
 */
export function extractAllParagraphs(xml: string): string[] {
  const results: string[] = [];
  const regex = /<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>|<w:p(?:\s[^>]*)?\/>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(xml)) !== null) {
    results.push(m[0]);
  }
  return results;
}
