import { type CoverLayoutId, type HeadingStyleVariant } from '../design/archetypes.js';
import { type PageDesignTheme } from '../design/themes.js';
import {
  cmToDxa,
  detectTextDirection,
  lineMultiplierToTwips,
  ptToDxa,
  ptToHalfPt,
  pxToEmu,
  sanitizeHexColor,
} from '../design/typography.js';
import { escapeXml } from './xml_utils.js';
import { type DocxPackage } from './package.js';

export const DEFAULT_CONTENT_WIDTH_DXA = 9360;

export interface EmbeddedCoverImage {
  rId: string;
  docPrId: number;
  widthPx: number;
  heightPx: number;
  altText?: string;
}

export interface TextRunSpec {
  text: string;
  fontFamily?: string;
  latinFontFamily?: string;
  fontSizePt?: number;
  colorHex?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  highlightHex?: string;
  direction?: 'rtl' | 'ltr';
  footnoteRefId?: number;
}

export interface ParagraphBlockSpec {
  type: 'paragraph';
  text?: string;
  runs?: TextRunSpec[];
  direction?: 'rtl' | 'ltr' | 'auto';
  alignment?: 'start' | 'right' | 'left' | 'center' | 'justify' | 'kashida';
  fontFamily?: string;
  latinFontFamily?: string;
  fontSizePt?: number;
  colorHex?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  lineSpacingMultiplier?: number;
  spaceBeforePt?: number;
  spaceAfterPt?: number;
  firstLineIndentCm?: number;
  keepNext?: boolean;
  keepLines?: boolean;
  pageBreakBefore?: boolean;
  styleId?: string;
}

export interface HeadingBlockSpec {
  type: 'heading';
  text: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  direction?: 'rtl' | 'ltr' | 'auto';
  alignment?: 'start' | 'right' | 'left' | 'center';
  fontFamily?: string;
  latinFontFamily?: string;
  fontSizePt?: number;
  colorHex?: string;
  bottomRule?: boolean;
  styleVariant?: HeadingStyleVariant;
  pageBreakBefore?: boolean;
}

export interface ListItemSpec {
  text: string;
  level?: 0 | 1 | 2;
  boldPrefix?: string;
}

export interface ListBlockSpec {
  type: 'list';
  style: 'bullet' | 'decimal' | 'arabic_indic' | 'arabic_abjad';
  items: Array<string | ListItemSpec>;
  direction?: 'rtl' | 'ltr' | 'auto';
  fontFamily?: string;
  fontSizePt?: number;
}

export interface TableColumnSpec {
  header: string;
  widthPercent?: number;
  alignment?: 'start' | 'right' | 'left' | 'center';
}

export interface TableRowSpec {
  cells: string[];
  backgroundColor?: string;
  bold?: boolean;
}

export type TableStyleVariant =
  | 'executive_filled'
  | 'academic_booktabs'
  | 'minimal_borderless'
  | 'striped_grid';

export interface TableBlockSpec {
  type: 'table';
  columns: TableColumnSpec[];
  rows: TableRowSpec[];
  isRtl?: boolean;
  caption?: string;
  captionPosition?: 'above' | 'below';
  headerFillHex?: string;
  zebraTintHex?: string;
  borderColorHex?: string;
  fontFamily?: string;
  fontSizePt?: number;
  tableStyleVariant?: TableStyleVariant;
}

export interface CalloutBlockSpec {
  type: 'callout';
  variant: 'verse' | 'hadith' | 'summary' | 'info' | 'warning' | 'legal_notice' | 'exam_tip' | 'definition';
  title?: string;
  text: string;
  source?: string;
  direction?: 'rtl' | 'ltr';
  fontFamily?: string;
  fontSizePt?: number;
}

export interface KpiGridItemSpec {
  value: string;
  label: string;
  sublabel?: string;
  accentHex?: string;
}

export interface KpiGridBlockSpec {
  type: 'kpiGrid';
  items: KpiGridItemSpec[];
  direction?: 'rtl' | 'ltr';
}

export interface TwoColumnComparisonSpec {
  type: 'twoColumnComparison';
  rightColumn: {
    title: string;
    items: string[];
    accentHex?: string;
  };
  leftColumn: {
    title: string;
    items: string[];
    accentHex?: string;
  };
  direction?: 'rtl' | 'ltr';
}

export interface KeyValueMetaSpec {
  type: 'keyValueMeta';
  items: Array<{ label: string; value: string }>;
  columns?: 2 | 4;
  direction?: 'rtl' | 'ltr';
  styleVariant?: 'tinted' | 'minimal' | 'bordered';
}

export interface TimelineBlockSpec {
  type: 'timeline';
  items: Array<{
    dateOrPhase: string;
    title: string;
    description?: string;
    accentHex?: string;
  }>;
  direction?: 'rtl' | 'ltr';
}

export interface PullQuoteBlockSpec {
  type: 'pullQuote';
  text: string;
  attribution?: string;
  direction?: 'rtl' | 'ltr';
  accentHex?: string;
}

export interface StatBarBlockSpec {
  type: 'statBar';
  items: Array<{
    label: string;
    valuePercent: number;
    valueLabel?: string;
    colorHex?: string;
  }>;
  direction?: 'rtl' | 'ltr';
}

export interface ChecklistBlockSpec {
  type: 'checklist';
  items: Array<{
    text: string;
    checked?: boolean;
    statusBadge?: string;
    statusColorHex?: string;
  }>;
  direction?: 'rtl' | 'ltr';
}

export interface CodeBlockSpec {
  type: 'codeBlock';
  code: string;
  language?: string;
  title?: string;
  themeVariant?: 'light' | 'dark';
}

export interface MultiColumnCardsBlockSpec {
  type: 'multiColumnCards';
  cards: Array<{
    title: string;
    body: string;
    badge?: string;
    accentHex?: string;
  }>;
  direction?: 'rtl' | 'ltr';
}

export interface SignaturePartySpec {
  role: string;
  name?: string;
  title?: string;
  dateLabel?: string;
}

export interface SignatureBlockSpec {
  type: 'signatureBlock';
  parties: SignaturePartySpec[];
  isRtl?: boolean;
}

export interface DividerBlockSpec {
  type: 'divider';
  colorHex?: string;
  thicknessPt?: number;
}

export interface PageBreakBlockSpec {
  type: 'pageBreak';
}

export interface CoverPageSpec {
  layout?: CoverLayoutId;
  institution?: string;
  eyebrow?: string;
  badgeText?: string;
  title: string;
  subtitle?: string;
  author?: string;
  organization?: string;
  date?: string;
  referenceNumber?: string;
  coverImagePath?: string;
  coverImageWidthPx?: number;
  highlights?: string[];
  metadata?: Array<{ label: string; value: string }>;
  direction?: 'rtl' | 'ltr';
}

export type ComposableBlock =
  | ParagraphBlockSpec
  | HeadingBlockSpec
  | ListBlockSpec
  | TableBlockSpec
  | CalloutBlockSpec
  | KpiGridBlockSpec
  | TwoColumnComparisonSpec
  | KeyValueMetaSpec
  | TimelineBlockSpec
  | PullQuoteBlockSpec
  | StatBarBlockSpec
  | ChecklistBlockSpec
  | CodeBlockSpec
  | MultiColumnCardsBlockSpec
  | SignatureBlockSpec
  | DividerBlockSpec
  | PageBreakBlockSpec;

export function isTableBackedBlock(block: ComposableBlock): boolean {
  return (
    block.type === 'table' ||
    block.type === 'callout' ||
    block.type === 'kpiGrid' ||
    block.type === 'twoColumnComparison' ||
    block.type === 'keyValueMeta' ||
    block.type === 'timeline' ||
    block.type === 'pullQuote' ||
    block.type === 'statBar' ||
    block.type === 'checklist' ||
    block.type === 'codeBlock' ||
    block.type === 'multiColumnCards' ||
    block.type === 'signatureBlock'
  );
}

/**
 * Compact 6pt spacer paragraph inserted automatically between adjacent <w:tbl> blocks
 * so consecutive callouts/tables/cards never visually fuse together.
 */
export function buildTableSpacerXml(): string {
  return '<w:p><w:pPr><w:spacing w:before="0" w:after="120" w:line="120" w:lineRule="exact"/></w:pPr></w:p>';
}

function mapJcValue(alignment: string | undefined, isRtl: boolean): string {
  switch (alignment) {
    case 'center':
      return 'center';
    case 'justify':
      return 'both';
    case 'kashida':
      return 'distribute';
    case 'left':
      return isRtl ? 'end' : 'left';
    case 'right':
      return isRtl ? 'start' : 'right';
    case 'start':
    default:
      return isRtl ? 'start' : 'left';
  }
}

function buildTextContentXml(text: string): string {
  const lines = text.split(/\r?\n/);
  if (lines.length === 1) {
    return `<w:t xml:space="preserve">${escapeXml(lines[0])}</w:t>`;
  }
  return lines
    .map((line, idx) => {
      const t = `<w:t xml:space="preserve">${escapeXml(line)}</w:t>`;
      return idx === 0 ? t : `<w:br/>${t}`;
    })
    .join('');
}

function buildInlineDrawingXml(img: EmbeddedCoverImage): string {
  const cx = pxToEmu(img.widthPx);
  const cy = pxToEmu(img.heightPx);
  const descr = escapeXml(img.altText || `Cover artwork ${img.docPrId}`);
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${img.docPrId}" name="CoverPicture ${img.docPrId}" descr="${descr}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${img.docPrId}" name="CoverPicture ${img.docPrId}" descr="${descr}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${img.rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

export function buildRunXml(spec: TextRunSpec, theme: PageDesignTheme, defaultIsRtl: boolean = true): string {
  const isRtl = spec.direction ? spec.direction === 'rtl' : defaultIsRtl;
  const arFont = spec.fontFamily || theme.fonts.arabicBody;
  const latFont = spec.latinFontFamily || theme.fonts.latinBody;
  const szHalf = ptToHalfPt(spec.fontSizePt ?? theme.scalePt.body);
  const color = sanitizeHexColor(spec.colorHex, theme.colors.textBody);

  const rPrParts: string[] = [];
  rPrParts.push(`<w:rFonts w:ascii="${escapeXml(latFont)}" w:hAnsi="${escapeXml(latFont)}" w:cs="${escapeXml(arFont)}"/>`);
  if (spec.bold) {
    rPrParts.push('<w:b/><w:bCs/>');
  }
  if (spec.italic) {
    rPrParts.push('<w:i/><w:iCs/>');
  }
  rPrParts.push(`<w:color w:val="${color}"/>`);
  rPrParts.push(`<w:sz w:val="${szHalf}"/><w:szCs w:val="${szHalf}"/>`);
  if (spec.underline) {
    rPrParts.push('<w:u w:val="single"/>');
  }
  if (spec.highlightHex) {
    rPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${sanitizeHexColor(spec.highlightHex, theme.colors.surfaceLight)}"/>`);
  }
  // Explicitly emit w:rtl="0" on LTR runs so Word never inherits RTL from section/style defaults
  rPrParts.push(isRtl ? '<w:rtl/>' : '<w:rtl w:val="0"/>');
  rPrParts.push(isRtl ? '<w:lang w:val="en-US" w:bidi="ar-SA"/>' : '<w:lang w:val="en-US"/>');

  const baseRun = `<w:r><w:rPr>${rPrParts.join('')}</w:rPr>${buildTextContentXml(spec.text)}</w:r>`;

  if (spec.footnoteRefId !== undefined) {
    const fnRtl = isRtl ? '<w:rtl/>' : '<w:rtl w:val="0"/>';
    const fnRun = `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>${fnRtl}</w:rPr><w:footnoteReference w:id="${spec.footnoteRefId}"/></w:r>`;
    return baseRun + fnRun;
  }

  return baseRun;
}

export function buildParagraphXml(spec: ParagraphBlockSpec, theme: PageDesignTheme): string {
  const sampleText = spec.text ?? spec.runs?.map((r) => r.text).join('') ?? '';
  const dir: 'rtl' | 'ltr' =
    spec.direction === 'auto'
      ? detectTextDirection(sampleText)
      : (spec.direction ?? 'rtl');
  const isRtl = dir === 'rtl';

  const jc = mapJcValue(spec.alignment ?? (isRtl ? 'justify' : 'left'), isRtl);
  const lineTwips = lineMultiplierToTwips(spec.lineSpacingMultiplier ?? theme.rhythm.lineSpacingMultiplier);
  const beforeTwips = ptToDxa(spec.spaceBeforePt ?? theme.rhythm.paragraphSpaceBeforePt);
  const afterTwips = ptToDxa(spec.spaceAfterPt ?? theme.rhythm.paragraphSpaceAfterPt);

  const pPrParts: string[] = [];
  if (spec.styleId) pPrParts.push(`<w:pStyle w:val="${escapeXml(spec.styleId)}"/>`);
  if (spec.keepNext) pPrParts.push('<w:keepNext/>');
  if (spec.keepLines) pPrParts.push('<w:keepLines/>');
  if (spec.pageBreakBefore) pPrParts.push('<w:pageBreakBefore/>');
  pPrParts.push('<w:widowControl/>');
  // Explicit bidi=0 on LTR paragraphs overrides docDefaults <w:bidi/> cleanly
  pPrParts.push(isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>');
  pPrParts.push(`<w:spacing w:before="${beforeTwips}" w:after="${afterTwips}" w:line="${lineTwips}" w:lineRule="auto"/>`);
  if (spec.firstLineIndentCm && spec.firstLineIndentCm > 0) {
    pPrParts.push(`<w:ind w:firstLine="${cmToDxa(spec.firstLineIndentCm)}"/>`);
  }
  pPrParts.push(`<w:jc w:val="${jc}"/>`);

  const runsXml =
    spec.runs && spec.runs.length > 0
      ? spec.runs
          .map((r) =>
            buildRunXml(
              {
                fontFamily: spec.fontFamily,
                latinFontFamily: spec.latinFontFamily,
                fontSizePt: spec.fontSizePt,
                colorHex: spec.colorHex,
                bold: spec.bold,
                italic: spec.italic,
                underline: spec.underline,
                ...r,
              },
              theme,
              isRtl
            )
          )
          .join('')
      : buildRunXml(
          {
            text: spec.text ?? '',
            fontFamily: spec.fontFamily,
            latinFontFamily: spec.latinFontFamily,
            fontSizePt: spec.fontSizePt,
            colorHex: spec.colorHex,
            bold: spec.bold,
            italic: spec.italic,
            underline: spec.underline,
            direction: dir,
          },
          theme,
          isRtl
        );

  return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${runsXml}</w:p>`;
}

export function buildHeadingXml(spec: HeadingBlockSpec, theme: PageDesignTheme): string {
  const dir: 'rtl' | 'ltr' =
    spec.direction === 'auto' ? detectTextDirection(spec.text) : (spec.direction ?? 'rtl');
  const isRtl = dir === 'rtl';

  const scaleByLevel: Record<number, number> = {
    1: theme.scalePt.h1,
    2: theme.scalePt.h2,
    3: theme.scalePt.h3,
    4: theme.scalePt.h4,
    5: Math.max(11, theme.scalePt.h4 - 1),
    6: Math.max(10.5, theme.scalePt.h4 - 1.5),
  };

  const fontSizePt = spec.fontSizePt ?? scaleByLevel[spec.level] ?? theme.scalePt.h2;
  const colorHex = sanitizeHexColor(
    spec.colorHex,
    spec.level <= 2 ? theme.colors.primary : theme.colors.accent
  );
  const jc = mapJcValue(spec.alignment ?? 'start', isRtl);
  const variant: HeadingStyleVariant = spec.styleVariant ?? 'classic';
  const beforeTwips = ptToDxa(spec.level === 1 ? theme.rhythm.headingSpaceBeforePt + 4 : theme.rhythm.headingSpaceBeforePt);
  const afterTwips = ptToDxa(theme.rhythm.headingSpaceAfterPt);

  const pPrParts: string[] = [
    `<w:pStyle w:val="Heading${spec.level}"/>`,
    '<w:keepNext/>',
    '<w:keepLines/>',
  ];
  if (spec.pageBreakBefore) pPrParts.push('<w:pageBreakBefore/>');
  pPrParts.push('<w:widowControl/>');

  // Visual style variants — ECMA-376 pBdr order: top -> left -> bottom -> right
  if (variant === 'accent_bar') {
    const sideBorder = isRtl
      ? `<w:right w:val="single" w:sz="24" w:space="8" w:color="${theme.colors.accent}"/>`
      : `<w:left w:val="single" w:sz="24" w:space="8" w:color="${theme.colors.accent}"/>`;
    const bottomBdr = spec.bottomRule
      ? `<w:bottom w:val="single" w:sz="6" w:space="4" w:color="${theme.colors.borderSubtle}"/>`
      : '';
    pPrParts.push(`<w:pBdr>${isRtl ? '' : sideBorder}${bottomBdr}${isRtl ? sideBorder : ''}</w:pBdr>`);
  } else if (variant === 'banner') {
    const bdrColor = spec.level === 1 ? theme.colors.primary : theme.colors.accent;
    const topBdr = `<w:top w:val="single" w:sz="4" w:space="6" w:color="${theme.colors.borderSubtle}"/>`;
    const bottomBdr = `<w:bottom w:val="single" w:sz="6" w:space="6" w:color="${bdrColor}"/>`;
    const sideBorder = isRtl
      ? `<w:right w:val="single" w:sz="24" w:space="8" w:color="${bdrColor}"/>`
      : `<w:left w:val="single" w:sz="24" w:space="8" w:color="${bdrColor}"/>`;
    pPrParts.push(`<w:pBdr>${topBdr}${isRtl ? '' : sideBorder}${bottomBdr}${isRtl ? sideBorder : ''}</w:pBdr>`);
    pPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/>`);
  } else if (spec.bottomRule) {
    pPrParts.push(
      `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${theme.colors.accent}"/></w:pBdr>`
    );
  }

  pPrParts.push(isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>');
  pPrParts.push(`<w:spacing w:before="${beforeTwips}" w:after="${afterTwips}" w:line="${lineMultiplierToTwips(1.2)}" w:lineRule="auto"/>`);
  pPrParts.push(`<w:jc w:val="${jc}"/>`);
  pPrParts.push(`<w:outlineLvl w:val="${spec.level - 1}"/>`);

  const runXml = buildRunXml(
    {
      text: spec.text,
      fontFamily: spec.fontFamily || theme.fonts.arabicHeading,
      latinFontFamily: spec.latinFontFamily || theme.fonts.latinHeading,
      fontSizePt,
      colorHex,
      bold: true,
      direction: dir,
    },
    theme,
    isRtl
  );

  return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${runXml}</w:p>`;
}

export function buildListXml(spec: ListBlockSpec, theme: PageDesignTheme, numIdOverride?: number): string {
  const firstSample = spec.items
    .map((it) => (typeof it === 'string' ? it : `${it.boldPrefix ?? ''} ${it.text}`))
    .join(' ');
  const resolvedDir: 'rtl' | 'ltr' =
    spec.direction === 'auto' || !spec.direction
      ? detectTextDirection(firstSample)
      : spec.direction;
  const isRtl = resolvedDir === 'rtl';

  const defaultNumId = isRtl
    ? ({ bullet: 1, decimal: 2, arabic_indic: 3, arabic_abjad: 4 }[spec.style] ?? 1)
    : spec.style === 'bullet'
      ? 5
      : 6;
  const numId = numIdOverride ?? defaultNumId;

  const lineTwips = lineMultiplierToTwips(theme.rhythm.lineSpacingMultiplier);

  return spec.items
    .map((rawItem) => {
      const item: ListItemSpec = typeof rawItem === 'string' ? { text: rawItem, level: 0 } : rawItem;
      const ilvl = item.level ?? 0;

      const pPrParts = [
        '<w:widowControl/>',
        `<w:numPr><w:ilvl w:val="${ilvl}"/><w:numId w:val="${numId}"/></w:numPr>`,
        isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>',
        `<w:spacing w:before="20" w:after="75" w:line="${lineTwips}" w:lineRule="auto"/>`,
        `<w:jc w:val="${isRtl ? 'start' : 'left'}"/>`,
      ];

      const runs: string[] = [];
      if (item.boldPrefix) {
        runs.push(
          buildRunXml(
            {
              text: item.boldPrefix,
              fontFamily: spec.fontFamily,
              fontSizePt: spec.fontSizePt ?? theme.scalePt.body,
              colorHex: theme.colors.primary,
              bold: true,
              direction: resolvedDir,
            },
            theme,
            isRtl
          )
        );
      }
      runs.push(
        buildRunXml(
          {
            text: item.text,
            fontFamily: spec.fontFamily,
            fontSizePt: spec.fontSizePt ?? theme.scalePt.body,
            direction: resolvedDir,
          },
          theme,
          isRtl
        )
      );

      return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${runs.join('')}</w:p>`;
    })
    .join('\n');
}

export function buildCaptionXml(text: string, theme: PageDesignTheme, keepNext: boolean = false): string {
  const isRtl = detectTextDirection(text) === 'rtl';
  const pPrParts = ['<w:pStyle w:val="Caption"/>'];
  if (keepNext) pPrParts.push('<w:keepNext/>');
  pPrParts.push('<w:keepLines/>');
  pPrParts.push(isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>');
  pPrParts.push('<w:spacing w:before="80" w:after="120"/>');
  pPrParts.push('<w:jc w:val="center"/>');

  // NEVER italicize Arabic captions — triggers ugly slanting or missing-glyph □□□□ fallback on Windows!
  const run = buildRunXml(
    {
      text,
      fontSizePt: theme.scalePt.caption,
      colorHex: theme.colors.textMuted,
      bold: isRtl,
      italic: !isRtl,
      direction: isRtl ? 'rtl' : 'ltr',
    },
    theme,
    isRtl
  );
  return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${run}</w:p>`;
}

export function buildTableXml(
  spec: TableBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = spec.isRtl ?? true;
  const variant: TableStyleVariant = spec.tableStyleVariant ?? 'executive_filled';
  const headerFill = sanitizeHexColor(spec.headerFillHex, theme.colors.primary);
  const zebraTint = sanitizeHexColor(spec.zebraTintHex, theme.colors.surfaceLight);
  const borderColor = sanitizeHexColor(spec.borderColorHex, theme.colors.borderSubtle);

  const colCount = spec.columns.length;
  const totalPct = spec.columns.reduce((acc, c) => acc + (c.widthPercent ?? 0), 0);
  const normalizedWidthsPct = spec.columns.map((c) => {
    if (c.widthPercent && totalPct > 0) return (c.widthPercent / totalPct) * 100;
    return 100 / colCount;
  });

  // Resolve table border grammar from empirical corpus archetypes
  let tblBordersXml: string;
  let effectiveHeaderFill: string;
  let effectiveHeaderTextColor: string;
  let headerCellBottomRuleXml = '';
  let useZebra = false;

  switch (variant) {
    case 'academic_booktabs':
      // Classic Springer / Elsevier / LaTeX booktabs: thick top & bottom, medium mid-rule, ZERO vertical lines
      tblBordersXml = `
        <w:top w:val="single" w:sz="12" w:space="0" w:color="${headerFill}"/>
        <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:bottom w:val="single" w:sz="12" w:space="0" w:color="${headerFill}"/>
        <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;
      effectiveHeaderFill = 'F8FAFC';
      effectiveHeaderTextColor = headerFill;
      headerCellBottomRuleXml = `<w:tcBorders><w:bottom w:val="single" w:sz="8" w:space="0" w:color="${headerFill}"/></w:tcBorders>`;
      useZebra = false;
      break;
    case 'minimal_borderless':
      // Clean editorial magazine / consulting schedule with crisp accent header text and hairline horizontal dividers
      tblBordersXml = `
        <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/>
        <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;
      effectiveHeaderFill = 'FFFFFF';
      effectiveHeaderTextColor = theme.colors.accent;
      headerCellBottomRuleXml = `<w:tcBorders><w:bottom w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.accent}"/></w:tcBorders>`;
      useZebra = false;
      break;
    case 'striped_grid':
      // Full clean hairline grid ideal for legal schedules, compliance matrices, and financial statements
      tblBordersXml = `
        <w:top w:val="single" w:sz="10" w:space="0" w:color="${headerFill}"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:bottom w:val="single" w:sz="10" w:space="0" w:color="${headerFill}"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>`;
      effectiveHeaderFill = headerFill;
      effectiveHeaderTextColor = 'FFFFFF';
      useZebra = true;
      break;
    case 'executive_filled':
    default:
      // McKinsey / consulting executive standard: solid shaded header, horizontal rules only, subtle zebra tint
      tblBordersXml = `
        <w:top w:val="single" w:sz="10" w:space="0" w:color="${headerFill}"/>
        <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:bottom w:val="single" w:sz="10" w:space="0" w:color="${headerFill}"/>
        <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;
      effectiveHeaderFill = headerFill;
      effectiveHeaderTextColor = 'FFFFFF';
      useZebra = true;
      break;
  }

  const tblPr = `
    <w:tblPr>
      <w:tblW w:w="5000" w:type="pct"/>
      ${isRtl ? '<w:bidiVisual/>' : ''}
      <w:jc w:val="center"/>
      <w:tblInd w:w="0" w:type="dxa"/>
      <w:tblBorders>${tblBordersXml}
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="110" w:type="dxa"/>
        <w:left w:w="150" w:type="dxa"/>
        <w:bottom w:w="110" w:type="dxa"/>
        <w:right w:w="150" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>`;

  const gridCols = normalizedWidthsPct
    .map((pct) => `<w:gridCol w:w="${Math.round((pct / 100) * contentWidthDxa)}"/>`)
    .join('');

  const headerCells = spec.columns
    .map((col, idx) => {
      const pctUnits = Math.round(normalizedWidthsPct[idx] * 50);
      const cellJc = variant === 'academic_booktabs' || variant === 'minimal_borderless'
        ? mapJcValue(col.alignment ?? 'start', isRtl)
        : 'center';
      const run = buildRunXml(
        {
          text: col.header,
          fontFamily: spec.fontFamily || theme.fonts.arabicHeading,
          fontSizePt: spec.fontSizePt ?? theme.scalePt.tableHeader,
          colorHex: effectiveHeaderTextColor,
          bold: true,
          direction: isRtl ? 'rtl' : 'ltr',
        },
        theme,
        isRtl
      );
      // <w:keepNext/> inside every header-row paragraph prevents orphaned tblHeader at bottom of a page!
      return `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${pctUnits}" w:type="pct"/>
          ${headerCellBottomRuleXml}
          <w:shd w:val="clear" w:color="auto" w:fill="${effectiveHeaderFill}"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr><w:keepNext/><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="${cellJc}"/></w:pPr>
          ${run}
        </w:p>
      </w:tc>`;
    })
    .join('');

  const headerRow = `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${headerCells}</w:tr>`;

  const bodyRows = spec.rows
    .map((row, rowIdx) => {
      const isLastRow = rowIdx === spec.rows.length - 1;
      const fill = row.backgroundColor
        ? sanitizeHexColor(row.backgroundColor, zebraTint)
        : useZebra && rowIdx % 2 === 1
          ? zebraTint
          : 'FFFFFF';
      const booktabsFirstBodyTop =
        variant === 'academic_booktabs' && rowIdx === 0
          ? `<w:tcBorders><w:top w:val="single" w:sz="8" w:space="0" w:color="${headerFill}"/></w:tcBorders>`
          : variant === 'academic_booktabs' && isLastRow
            ? `<w:tcBorders><w:bottom w:val="single" w:sz="12" w:space="0" w:color="${headerFill}"/></w:tcBorders>`
            : '';

      const cells = spec.columns
        .map((col, colIdx) => {
          const cellText = row.cells[colIdx] ?? '';
          const pctUnits = Math.round(normalizedWidthsPct[colIdx] * 50);
          const cellJc = mapJcValue(col.alignment ?? 'start', isRtl);
          const run = buildRunXml(
            {
              text: cellText,
              fontFamily: spec.fontFamily || theme.fonts.arabicBody,
              fontSizePt: spec.fontSizePt ?? theme.scalePt.tableCell,
              colorHex: theme.colors.textBody,
              bold: row.bold,
              direction: isRtl ? 'rtl' : 'ltr',
            },
            theme,
            isRtl
          );

          return `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${pctUnits}" w:type="pct"/>
            ${booktabsFirstBodyTop}
            <w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20" w:line="${lineMultiplierToTwips(1.2)}" w:lineRule="auto"/><w:jc w:val="${cellJc}"/></w:pPr>
            ${run}
          </w:p>
        </w:tc>`;
        })
        .join('');

      return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells}</w:tr>`;
    })
    .join('\n');

  const tableXml = `<w:tbl>${tblPr}<w:tblGrid>${gridCols}</w:tblGrid>${headerRow}\n${bodyRows}</w:tbl>`;

  if (spec.caption) {
    const pos = spec.captionPosition ?? 'above';
    if (pos === 'above') {
      return `${buildCaptionXml(spec.caption, theme, true)}\n${tableXml}`;
    }
    return `${tableXml}\n${buildCaptionXml(spec.caption, theme, false)}`;
  }

  return tableXml;
}

export function buildCalloutBoxXml(
  spec: CalloutBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';

  // Specialized 2-row banner card for Malzama exam tips
  if (spec.variant === 'exam_tip') {
    const bannerHex = 'B45309';
    const bodyFill = 'FFFBEB';
    const titleText = spec.title || (isRtl ? 'تنبيه امتحاني مهم' : 'Exam Alert');
    const sourceP = spec.source
      ? `<w:p><w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="40" w:after="0"/><w:jc w:val="${isRtl ? 'end' : 'right'}"/></w:pPr>${buildRunXml({ text: spec.source, fontSizePt: theme.scalePt.caption, colorHex: '92400E', bold: isRtl, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
      : '';
    return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:space="0" w:color="${bannerHex}"/>
      <w:left w:val="single" w:sz="6" w:space="0" w:color="FCD34D"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="${bannerHex}"/>
      <w:right w:val="single" w:sz="6" w:space="0" w:color="FCD34D"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="200" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="200" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${bannerHex}"/></w:tcPr>
      <w:p>
        <w:pPr><w:keepNext/><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="0"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
        ${buildRunXml({ text: titleText, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body - 0.5, colorHex: 'FFFFFF', bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>
    </w:tc>
  </w:tr>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${bodyFill}"/></w:tcPr>
      <w:p>
        <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="40" w:after="40" w:line="${lineMultiplierToTwips(1.28)}" w:lineRule="auto"/><w:jc w:val="${isRtl ? 'both' : 'left'}"/></w:pPr>
        ${buildRunXml({ text: spec.text, fontFamily: spec.fontFamily || theme.fonts.arabicBody, fontSizePt: spec.fontSizePt ?? theme.scalePt.body - 0.5, colorHex: '78350F', direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>
      ${sourceP}
    </w:tc>
  </w:tr>
</w:tbl>`;
  }

  // Ornate double top/bottom frame for Quranic verses
  if (spec.variant === 'verse') {
    const bordersXml = `
      <w:top w:val="thinThickSmallGap" w:sz="12" w:space="0" w:color="${theme.colors.accent}"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="thickThinSmallGap" w:sz="12" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;

    const titleP = spec.title
      ? `<w:p><w:pPr><w:keepNext/><w:keepLines/><w:bidi/><w:spacing w:before="20" w:after="40"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: spec.title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.caption + 0.5, colorHex: theme.colors.accent, bold: true, direction: 'rtl' }, theme, true)}</w:p>`
      : '';
    const sourceP = spec.source
      ? `<w:p><w:pPr><w:keepLines/><w:bidi/><w:spacing w:before="20" w:after="0"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: spec.source, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, bold: true, direction: 'rtl' }, theme, true)}</w:p>`
      : '';

    return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    <w:bidiVisual/>
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>${bordersXml}</w:tblBorders>
    <w:tblCellMar><w:top w:w="180" w:type="dxa"/><w:left w:w="280" w:type="dxa"/><w:bottom w:w="180" w:type="dxa"/><w:right w:w="280" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceVerse}"/></w:tcPr>
      ${titleP}
      <w:p>
        <w:pPr><w:keepLines/><w:bidi/><w:spacing w:before="40" w:after="60" w:line="${lineMultiplierToTwips(1.48)}" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>
        ${buildRunXml({ text: spec.text, fontFamily: spec.fontFamily || 'Amiri', fontSizePt: spec.fontSizePt ?? theme.scalePt.body + 1.5, colorHex: theme.colors.primary, bold: true, direction: 'rtl' }, theme, true)}
      </w:p>
      ${sourceP}
    </w:tc>
  </w:tr>
</w:tbl>`;
  }

  const variantConfig: Record<
    Exclude<CalloutBlockSpec['variant'], 'exam_tip' | 'verse'>,
    { fill: string; accent: string; titleDefault?: string; topHeavy?: boolean; centered?: boolean }
  > = {
    hadith: { fill: theme.colors.surfaceVerse, accent: theme.colors.primary, centered: true },
    definition: { fill: theme.colors.surfaceLight, accent: theme.colors.primary, titleDefault: isRtl ? 'تعريف محوري' : 'Key Definition', topHeavy: true },
    summary: { fill: theme.colors.surfaceLight, accent: theme.colors.primary, titleDefault: isRtl ? 'خلاصة تنفيذية' : 'Executive Summary' },
    info: { fill: theme.colors.surfaceLight, accent: theme.colors.accent, titleDefault: isRtl ? 'ملاحظة' : 'Note' },
    warning: { fill: 'FEF2F2', accent: 'B91C1C', titleDefault: isRtl ? 'تنبيه مهم' : 'Important Warning' },
    legal_notice: { fill: 'F3F4F6', accent: '111827', titleDefault: isRtl ? 'تنويه قانوني' : 'Legal Notice' },
  };

  const palette = variantConfig[spec.variant] ?? variantConfig.info;
  const isCentered = Boolean(palette.centered);
  const titleText = spec.title ?? palette.titleDefault;

  // ECMA-376 CT_TblBorders strict order: top -> left -> bottom -> right
  const bordersXml = palette.topHeavy
    ? `<w:top w:val="single" w:sz="18" w:space="0" w:color="${palette.accent}"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>`
    : isRtl
      ? `<w:top w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        <w:right w:val="single" w:sz="24" w:space="0" w:color="${palette.accent}"/>`
      : `<w:top w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        <w:left w:val="single" w:sz="24" w:space="0" w:color="${palette.accent}"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>`;

  const innerParagraphs: string[] = [];
  if (titleText) {
    innerParagraphs.push(
      `<w:p>
        <w:pPr><w:keepNext/><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="10" w:after="50"/><w:jc w:val="${isCentered ? 'center' : isRtl ? 'start' : 'left'}"/></w:pPr>
        ${buildRunXml({ text: titleText, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body - 0.2, colorHex: palette.accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>`
    );
  }

  innerParagraphs.push(
    `<w:p>
      <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="${spec.source ? '50' : '20'}" w:line="${lineMultiplierToTwips(isCentered ? 1.42 : 1.3)}" w:lineRule="auto"/><w:jc w:val="${isCentered ? 'center' : isRtl ? 'both' : 'left'}"/></w:pPr>
      ${buildRunXml({
        text: spec.text,
        fontFamily: spec.fontFamily || (spec.variant === 'hadith' ? 'Amiri' : theme.fonts.arabicBody),
        fontSizePt: spec.fontSizePt ?? (spec.variant === 'hadith' ? theme.scalePt.body + 0.5 : theme.scalePt.body - 0.5),
        colorHex: spec.variant === 'hadith' ? theme.colors.primary : theme.colors.textBody,
        bold: spec.variant === 'hadith',
        direction: isRtl ? 'rtl' : 'ltr',
      }, theme, isRtl)}
    </w:p>`
  );

  if (spec.source) {
    innerParagraphs.push(
      `<w:p>
        <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="10"/><w:jc w:val="${isCentered ? 'center' : isRtl ? 'end' : 'right'}"/></w:pPr>
        ${buildRunXml({ text: spec.source, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, italic: !isRtl, bold: isRtl, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>`
    );
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>${bordersXml}</w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="150" w:type="dxa"/>
      <w:left w:w="220" w:type="dxa"/>
      <w:bottom w:w="150" w:type="dxa"/>
      <w:right w:w="220" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="5000" w:type="pct"/>
        <w:shd w:val="clear" w:color="auto" w:fill="${palette.fill}"/>
      </w:tcPr>
      ${innerParagraphs.join('\n')}
    </w:tc>
  </w:tr>
</w:tbl>`;
}

/**
 * Floating KPI metric card grid separated by clean invisible gutter columns.
 */
export function buildKpiGridXml(
  spec: KpiGridBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const count = spec.items.length;
  const gapPct = 2; // 2% white gutter between cards
  const cardPct = (100 - gapPct * (count - 1)) / count;

  const gridCols: string[] = [];
  const cells: string[] = [];

  for (let i = 0; i < count; i++) {
    const item = spec.items[i];
    const barColor = sanitizeHexColor(item.accentHex, i % 2 === 0 ? theme.colors.primary : theme.colors.accent);
    const cardW = Math.round((cardPct / 100) * contentWidthDxa);
    const cardPctUnits = Math.round(cardPct * 50);
    gridCols.push(`<w:gridCol w:w="${cardW}"/>`);

    const subP = item.sublabel
      ? `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="10" w:after="0"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: item.sublabel, fontSizePt: Math.max(8, theme.scalePt.caption - 1), colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
      : '';

    cells.push(`
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${cardPctUnits}" w:type="pct"/>
          <w:tcBorders>
            <w:top w:val="single" w:sz="20" w:space="0" w:color="${barColor}"/>
            <w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
            <w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
            <w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
          </w:tcBorders>
          <w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr>
          ${buildRunXml({ text: item.value, fontFamily: theme.fonts.arabicHeading, fontSizePt: 19, colorHex: barColor, bold: true, direction: detectTextDirection(item.value) }, theme, detectTextDirection(item.value) === 'rtl')}
        </w:p>
        <w:p>
          <w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="10"/><w:jc w:val="center"/></w:pPr>
          ${buildRunXml({ text: item.label, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.caption + 0.5, colorHex: theme.colors.textBody, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
        </w:p>
        ${subP}
      </w:tc>`);

    if (i < count - 1) {
      const gapW = Math.round((gapPct / 100) * contentWidthDxa);
      gridCols.push(`<w:gridCol w:w="${gapW}"/>`);
      cells.push(`
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${gapPct * 50}" w:type="pct"/>
          <w:tcBorders>
            <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
            <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
            <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
            <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          </w:tcBorders>
        </w:tcPr>
        <w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>
      </w:tc>`);
    }
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="130" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="130" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${gridCols.join('')}</w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.join('')}</w:tr>
</w:tbl>`;
}

/**
 * Side-by-side comparison cards (48% | 4% transparent gap | 48%) with colored title bars.
 */
export function buildTwoColumnComparisonXml(
  spec: TwoColumnComparisonSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const colW = Math.round(contentWidthDxa * 0.485);
  const gapW = contentWidthDxa - colW * 2;
  const colA = spec.rightColumn;
  const colB = spec.leftColumn;
  const colorA = sanitizeHexColor(colA.accentHex, theme.colors.primary);
  const colorB = sanitizeHexColor(colB.accentHex, theme.colors.accent);

  const mkItems = (items: string[], accent: string) =>
    items
      .map(
        (txt) =>
          `<w:p>
            <w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="30" w:after="50" w:line="${lineMultiplierToTwips(1.25)}" w:lineRule="auto"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
            ${buildRunXml({ text: '▪ ', fontSizePt: theme.scalePt.tableCell, colorHex: accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
            ${buildRunXml({ text: txt, fontSizePt: theme.scalePt.tableCell, colorHex: theme.colors.textBody, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
          </w:p>`
      )
      .join('');

  const noBdr = `<w:tcBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tcBorders>`;
  const bodyBdr = (c: string) =>
    `<w:tcBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:bottom w:val="single" w:sz="8" w:space="0" w:color="${c}"/><w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/></w:tcBorders>`;

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="110" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${colW}"/><w:gridCol w:w="${gapW}"/><w:gridCol w:w="${colW}"/></w:tblGrid>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="2425" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${colorA}"/></w:tcPr>
      <w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="10" w:after="10"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: colA.title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableHeader + 0.5, colorHex: 'FFFFFF', bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="150" w:type="pct"/>${noBdr}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p></w:tc>
    <w:tc>
      <w:tcPr><w:tcW w:w="2425" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${colorB}"/></w:tcPr>
      <w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="10" w:after="10"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: colB.title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableHeader + 0.5, colorHex: 'FFFFFF', bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>
  </w:tr>
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="2425" w:type="pct"/>${bodyBdr(colorA)}<w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/></w:tcPr>
      ${mkItems(colA.items, colorA)}
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="150" w:type="pct"/>${noBdr}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p></w:tc>
    <w:tc>
      <w:tcPr><w:tcW w:w="2425" w:type="pct"/>${bodyBdr(colorB)}<w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/></w:tcPr>
      ${mkItems(colB.items, colorB)}
    </w:tc>
  </w:tr>
</w:tbl>`;
}

/**
 * Crisp metadata ribbon for letterheads, Malzama lecture headers, and contract headers.
 */
export function buildKeyValueMetaXml(
  spec: KeyValueMetaSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const pairsPerRow = spec.columns === 4 ? 2 : 1;
  const variant = spec.styleVariant ?? 'tinted';
  const fill = variant === 'tinted' ? theme.colors.surfaceLight : 'FFFFFF';

  const outerBdr =
    variant === 'minimal'
      ? `<w:top w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.primary}"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.accent}"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>`
      : `<w:top w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.primary}"/><w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:bottom w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.accent}"/><w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>`;

  const gridCols =
    pairsPerRow === 2
      ? [0.18, 0.32, 0.18, 0.32].map((p) => `<w:gridCol w:w="${Math.round(p * contentWidthDxa)}"/>`).join('')
      : [0.28, 0.72].map((p) => `<w:gridCol w:w="${Math.round(p * contentWidthDxa)}"/>`).join('');

  const rows: string[] = [];
  for (let i = 0; i < spec.items.length; i += pairsPerRow) {
    const tcs: string[] = [];
    for (let j = 0; j < pairsPerRow; j++) {
      const it = spec.items[i + j];
      const lblPct = pairsPerRow === 2 ? 900 : 1400;
      const valPct = pairsPerRow === 2 ? 1600 : 3600;
      const lblFill = variant === 'bordered' ? theme.colors.surfaceLight : fill;
      tcs.push(`
        <w:tc>
          <w:tcPr><w:tcW w:w="${lblPct}" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${lblFill}"/><w:vAlign w:val="center"/></w:tcPr>
          <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: it ? it.label : '', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableCell - 0.5, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
        </w:tc>
        <w:tc>
          <w:tcPr><w:tcW w:w="${valPct}" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:vAlign w:val="center"/></w:tcPr>
          <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: it ? it.value : '', fontSizePt: theme.scalePt.tableCell - 0.5, colorHex: theme.colors.textBody, direction: it ? detectTextDirection(it.value) : (isRtl ? 'rtl' : 'ltr') }, theme, isRtl)}</w:p>
        </w:tc>`);
    }
    rows.push(`<w:tr><w:trPr><w:cantSplit/></w:trPr>${tcs.join('')}</w:tr>`);
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>${outerBdr}</w:tblBorders>
    <w:tblCellMar><w:top w:w="75" w:type="dxa"/><w:left w:w="130" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:right w:w="130" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${gridCols}</w:tblGrid>
  ${rows.join('\n')}
</w:tbl>`;
}

export function buildDividerXml(theme: PageDesignTheme, colorHex?: string, thicknessPt: number = 1): string {
  const color = sanitizeHexColor(colorHex, theme.colors.accent);
  const szEighths = Math.max(4, Math.min(36, Math.round(thicknessPt * 8)));
  return `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="${szEighths}" w:space="4" w:color="${color}"/></w:pBdr><w:spacing w:before="60" w:after="100"/></w:pPr></w:p>`;
}

export function buildPageBreakXml(): string {
  return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
}

/**
 * Uses dedicated TOCHeading style (NO outlineLvl) so Word's TOC field NEVER lists itself!
 */
export function buildTocXml(title: string, theme: PageDesignTheme, isRtl: boolean = true): string {
  const heading = `
<w:p>
  <w:pPr>
    <w:pStyle w:val="TOCHeading"/>
    <w:keepNext/>
    <w:keepLines/>
    <w:pBdr><w:bottom w:val="single" w:sz="10" w:space="6" w:color="${theme.colors.accent}"/></w:pBdr>
    ${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}
    <w:spacing w:before="120" w:after="160"/>
    <w:jc w:val="${isRtl ? 'start' : 'left'}"/>
  </w:pPr>
  ${buildRunXml({ text: title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.h1, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
</w:p>`;

  const tocField = `
<w:p>
  <w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="80" w:after="120"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
  <w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>
  <w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>
  <w:r><w:fldChar w:fldCharType="separate"/></w:r>
  ${buildRunXml({ text: isRtl ? 'انقر بالزر الأيمن واختر «تحديث الحقل» لعرض فهرس المحتويات وأرقام الصفحات.' : 'Right-click and select "Update Field" to populate the Table of Contents.', fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, italic: !isRtl, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
  <w:r><w:fldChar w:fldCharType="end"/></w:r>
</w:p>`;
  return `${heading}\n${tocField}\n${buildPageBreakXml()}`;
}

/**
 * Multi-row aligned signature grid so dual/triple party signature lines align horizontally to the millimeter!
 */
export function buildSignatureBlockXml(
  spec: SignatureBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = spec.isRtl ?? true;
  const count = Math.max(1, spec.parties.length);
  const pctPerCol = Math.round(5000 / count);
  const colDxa = Math.round(contentWidthDxa / count);

  const hasAnyName = spec.parties.some((p) => Boolean(p.name));
  const hasAnyTitle = spec.parties.some((p) => Boolean(p.title));
  const hasAnyDate = spec.parties.some((p) => Boolean(p.dateLabel));

  const mkRow = (
    renderCell: (party: SignaturePartySpec) => string,
    keepNext: boolean
  ) =>
    `<w:tr><w:trPr><w:cantSplit/></w:trPr>${spec.parties
      .map(
        (party) =>
          `<w:tc><w:tcPr><w:tcW w:w="${pctPerCol}" w:type="pct"/></w:tcPr><w:p><w:pPr>${keepNext ? '<w:keepNext/>' : ''}${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr>${renderCell(party)}</w:p></w:tc>`
      )
      .join('')}</w:tr>`;

  const rows: string[] = [];
  rows.push(
    mkRow(
      (p) => buildRunXml({ text: p.role, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body - 0.5, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl),
      true
    )
  );
  if (hasAnyName) {
    rows.push(
      mkRow(
        (p) => (p.name ? buildRunXml({ text: p.name, fontSizePt: theme.scalePt.body - 0.8, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl) : ''),
        true
      )
    );
  }
  if (hasAnyTitle) {
    rows.push(
      mkRow(
        (p) => (p.title ? buildRunXml({ text: p.title, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl) : ''),
        true
      )
    );
  }
  rows.push(
    `<w:tr><w:trPr><w:cantSplit/></w:trPr>${spec.parties
      .map(
        () =>
          `<w:tc><w:tcPr><w:tcW w:w="${pctPerCol}" w:type="pct"/></w:tcPr><w:p><w:pPr>${hasAnyDate ? '<w:keepNext/>' : ''}${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="140" w:after="20"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: isRtl ? 'التوقيع: ___________________' : 'Signature: ___________________', fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p></w:tc>`
      )
      .join('')}</w:tr>`
  );
  if (hasAnyDate) {
    rows.push(
      mkRow(
        (p) => (p.dateLabel ? buildRunXml({ text: p.dateLabel, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl) : ''),
        false
      )
    );
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${spec.parties.map(() => `<w:gridCol w:w="${colDxa}"/>`).join('')}</w:tblGrid>
  ${rows.join('\n')}
</w:tbl>`;
}

function collectCoverMeta(spec: CoverPageSpec, isRtl: boolean): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = [];
  if (spec.author) rows.push({ label: isRtl ? 'إعداد' : 'Author', value: spec.author });
  if (spec.organization) rows.push({ label: isRtl ? 'الجهة' : 'Organization', value: spec.organization });
  if (spec.date) rows.push({ label: isRtl ? 'التاريخ' : 'Date', value: spec.date });
  if (spec.referenceNumber) rows.push({ label: isRtl ? 'المرجع' : 'Reference', value: spec.referenceNumber });
  if (spec.metadata) rows.push(...spec.metadata);
  return rows;
}

function buildCoverImageBand(img: EmbeddedCoverImage | undefined, align: 'center' | 'right' | 'left' = 'center'): string {
  if (!img) return '';
  return `<w:p><w:pPr><w:spacing w:before="80" w:after="160"/><w:jc w:val="${align}"/></w:pPr>${buildInlineDrawingXml(img)}</w:p>`;
}

function buildCoverHighlightsList(spec: CoverPageSpec, theme: PageDesignTheme, isRtl: boolean): string {
  if (!spec.highlights || spec.highlights.length === 0) return '';
  return spec.highlights
    .map(
      (h) =>
        `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="30" w:after="30"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: '▸ ', fontSizePt: theme.scalePt.body - 1, colorHex: theme.colors.accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}${buildRunXml({ text: h, fontSizePt: theme.scalePt.body - 1, colorHex: theme.colors.textBody, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
    )
    .join('\n');
}

function buildCoverBadgePill(badgeText: string | undefined, fillHex: string, theme: PageDesignTheme, isRtl: boolean): string {
  if (!badgeText) return '';
  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="1800" w:type="pct"/>
    <w:jc w:val="${isRtl ? 'right' : 'left'}"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="3000"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${fillHex}"/></w:tcPr>
    <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: badgeText, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.caption + 0.5, colorHex: 'FFFFFF', bold: true, direction: detectTextDirection(badgeText) }, theme, detectTextDirection(badgeText) === 'rtl')}</w:p>
  </w:tc></w:tr>
</w:tbl>`;
}

/**
 * 6 Distinct Architectural Cover Page Layouts — ZERO generic repetitive template!
 */
export function buildCoverPageXml(
  spec: CoverPageSpec,
  theme: PageDesignTheme,
  coverImage?: EmbeddedCoverImage,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const layout: CoverLayoutId = spec.layout ?? 'editorial_hero';
  const metaRows = collectCoverMeta(spec, isRtl);

  if (layout === 'academic_crest') {
    const inner: string[] = [];
    if (spec.institution) {
      inner.push(
        buildParagraphXml({ type: 'paragraph', text: spec.institution, direction: isRtl ? 'rtl' : 'ltr', alignment: 'center', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.h3, colorHex: theme.colors.primary, bold: true, spaceBeforePt: 10, spaceAfterPt: 4 }, theme)
      );
    }
    if (spec.eyebrow) {
      inner.push(
        buildParagraphXml({ type: 'paragraph', text: spec.eyebrow, direction: isRtl ? 'rtl' : 'ltr', alignment: 'center', fontSizePt: theme.scalePt.caption + 1, colorHex: theme.colors.accent, bold: true, spaceBeforePt: 6, spaceAfterPt: 10 }, theme)
      );
    }
    if (coverImage) {
      inner.push(buildCoverImageBand(coverImage, 'center'));
    } else {
      inner.push(buildDividerXml(theme, theme.colors.accent, 2));
    }
    inner.push(
      buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'center', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle, colorHex: theme.colors.primary, bold: true, lineSpacingMultiplier: 1.25, spaceBeforePt: 16, spaceAfterPt: 10 }, theme)
    );
    inner.push(buildDividerXml(theme, theme.colors.accent, 1));
    if (spec.subtitle) {
      inner.push(
        buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: isRtl ? 'rtl' : 'ltr', alignment: 'center', fontSizePt: theme.scalePt.coverSubtitle, colorHex: theme.colors.textMuted, lineSpacingMultiplier: 1.35, spaceBeforePt: 8, spaceAfterPt: 24 }, theme)
      );
    }
    if (spec.highlights && spec.highlights.length > 0) {
      inner.push(buildCoverHighlightsList(spec, theme, isRtl));
    }
    if (metaRows.length > 0) {
      inner.push(buildTableSpacerXml());
      inner.push(buildKeyValueMetaXml({ type: 'keyValueMeta', items: metaRows, columns: metaRows.length >= 4 ? 4 : 2, direction: isRtl ? 'rtl' : 'ltr', styleVariant: 'minimal' }, theme, Math.round(contentWidthDxa * 0.92)));
      // ECMA-376 §17.4.65: every <w:tc> MUST end with a <w:p> after any nested <w:tbl>!
      inner.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="60" w:lineRule="exact"/></w:pPr></w:p>');
    }
    return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="thinThickSmallGap" w:sz="18" w:space="0" w:color="${theme.colors.primary}"/>
      <w:left w:val="thinThickSmallGap" w:sz="18" w:space="0" w:color="${theme.colors.primary}"/>
      <w:bottom w:val="thickThinSmallGap" w:sz="18" w:space="0" w:color="${theme.colors.primary}"/>
      <w:right w:val="thickThinSmallGap" w:sz="18" w:space="0" w:color="${theme.colors.primary}"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="280" w:type="dxa"/><w:left w:w="260" w:type="dxa"/><w:bottom w:w="280" w:type="dxa"/><w:right w:w="260" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceVerse}"/></w:tcPr>${inner.join('\n')}</w:tc></w:tr>
</w:tbl>
${buildPageBreakXml()}`;
  }

  if (layout === 'malzama_modern') {
    const badge = buildCoverBadgePill(spec.badgeText || spec.eyebrow, theme.colors.accent, theme, isRtl);
    const leftSide = `
      ${badge}
      ${spec.institution ? buildParagraphXml({ type: 'paragraph', text: spec.institution, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.h4, colorHex: theme.colors.textMuted, bold: true, spaceBeforePt: 16, spaceAfterPt: 4 }, theme) : ''}
      ${buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle + 1, colorHex: theme.colors.primary, bold: true, lineSpacingMultiplier: 1.2, spaceBeforePt: 8, spaceAfterPt: 8 }, theme)}
      ${spec.subtitle ? buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.coverSubtitle, colorHex: theme.colors.textMuted, lineSpacingMultiplier: 1.35, spaceBeforePt: 2, spaceAfterPt: 16 }, theme) : ''}
      ${buildCoverHighlightsList(spec, theme, isRtl)}
    `;
    const sidebarW = Math.round(contentWidthDxa * 0.06);
    const mainW = contentWidthDxa - sidebarW;
    return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="12" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="220" w:type="dxa"/><w:left w:w="220" w:type="dxa"/><w:bottom w:w="220" w:type="dxa"/><w:right w:w="260" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${sidebarW}"/><w:gridCol w:w="${mainW}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>
    <w:tc><w:tcPr><w:tcW w:w="300" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.primary}"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="4700" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/></w:tcPr>${leftSide}</w:tc>
  </w:tr>
</w:tbl>
${coverImage ? buildCoverImageBand(coverImage, 'center') : buildTableSpacerXml()}
${metaRows.length > 0 ? buildKeyValueMetaXml({ type: 'keyValueMeta', items: metaRows, columns: metaRows.length >= 4 ? 4 : 2, direction: isRtl ? 'rtl' : 'ltr', styleVariant: 'bordered' }, theme, contentWidthDxa) : ''}
${buildPageBreakXml()}`;
  }

  if (layout === 'tech_blueprint') {
    const ribbon = spec.badgeText || spec.referenceNumber || 'TECH SPEC';
    const topStrip = `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    <w:bidiVisual/>
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="16" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="200" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="200" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${Math.round(contentWidthDxa * 0.65)}"/><w:gridCol w:w="${Math.round(contentWidthDxa * 0.35)}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>
    <w:tc><w:tcPr><w:tcW w:w="3250" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.primary}"/></w:tcPr>
      <w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/><w:jc w:val="start"/></w:pPr>${buildRunXml({ text: spec.institution || 'ARCHITECTURE & ENGINEERING SPEC', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.caption + 0.5, colorHex: 'FFFFFF', bold: true, direction: spec.institution ? detectTextDirection(spec.institution) : 'ltr' }, theme, true)}</w:p>
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1750" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.accent}"/></w:tcPr>
      <w:p><w:pPr><w:bidi w:val="0"/><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: ribbon, fontFamily: theme.fonts.latinHeading, fontSizePt: theme.scalePt.caption + 0.5, colorHex: 'FFFFFF', bold: true, direction: 'ltr' }, theme, false)}</w:p>
    </w:tc>
  </w:tr>
</w:tbl>`;

    const parts: string[] = [topStrip];
    if (coverImage) parts.push(buildCoverImageBand(coverImage, 'center'));
    parts.push(
      buildParagraphXml({ type: 'paragraph', text: spec.eyebrow || 'TECHNICAL SPECIFICATION', direction: spec.eyebrow ? detectTextDirection(spec.eyebrow) : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.caption + 1, colorHex: theme.colors.accent, bold: true, spaceBeforePt: 22, spaceAfterPt: 6 }, theme),
      buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle, colorHex: theme.colors.primary, bold: true, lineSpacingMultiplier: 1.22, spaceBeforePt: 2, spaceAfterPt: 8 }, theme)
    );
    if (spec.subtitle) {
      parts.push(
        buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: detectTextDirection(spec.subtitle), alignment: detectTextDirection(spec.subtitle) === 'ltr' ? 'left' : 'start', fontSizePt: theme.scalePt.coverSubtitle, colorHex: theme.colors.textMuted, lineSpacingMultiplier: 1.32, spaceBeforePt: 2, spaceAfterPt: 18 }, theme)
      );
    }
    if (spec.highlights && spec.highlights.length > 0) {
      parts.push(buildCoverHighlightsList(spec, theme, isRtl));
    }
    if (metaRows.length > 0) {
      parts.push(buildTableSpacerXml());
      parts.push(buildKeyValueMetaXml({ type: 'keyValueMeta', items: metaRows, columns: metaRows.length >= 4 ? 4 : 2, direction: isRtl ? 'rtl' : 'ltr', styleVariant: 'tinted' }, theme, contentWidthDxa));
    }
    parts.push(buildPageBreakXml());
    return parts.join('\n');
  }

  if (layout === 'executive_split') {
    const rightColW = Math.round(contentWidthDxa * 0.34);
    const leftColW = contentWidthDxa - rightColW;
    const darkMeta = metaRows
      .map(
        (m) =>
          `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="80" w:after="10"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: m.label, fontSizePt: theme.scalePt.caption - 0.5, colorHex: 'CBD5E1', bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
           <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="40"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: m.value, fontSizePt: theme.scalePt.caption + 0.5, colorHex: 'FFFFFF', bold: true, direction: detectTextDirection(m.value) }, theme, isRtl)}</w:p>`
      )
      .join('');
    const splitTable = `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="16" w:space="0" w:color="${theme.colors.accent}"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="16" w:space="0" w:color="${theme.colors.primary}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="260" w:type="dxa"/><w:left w:w="220" w:type="dxa"/><w:bottom w:w="260" w:type="dxa"/><w:right w:w="220" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${rightColW}"/><w:gridCol w:w="${leftColW}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>
    <w:tc><w:tcPr><w:tcW w:w="1700" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.primary}"/><w:vAlign w:val="top"/></w:tcPr>
      ${spec.badgeText ? buildParagraphXml({ type: 'paragraph', text: spec.badgeText, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.caption, colorHex: 'FFFFFF', bold: true, spaceBeforePt: 6, spaceAfterPt: 18 }, theme) : ''}
      ${spec.institution ? buildParagraphXml({ type: 'paragraph', text: spec.institution, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body, colorHex: 'FFFFFF', bold: true, spaceBeforePt: 8, spaceAfterPt: 20 }, theme) : ''}
      ${darkMeta}
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3300" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/><w:vAlign w:val="center"/></w:tcPr>
      ${spec.eyebrow ? buildParagraphXml({ type: 'paragraph', text: spec.eyebrow, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.caption + 1, colorHex: theme.colors.accent, bold: true, spaceBeforePt: 12, spaceAfterPt: 8 }, theme) : ''}
      ${buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle, colorHex: theme.colors.primary, bold: true, lineSpacingMultiplier: 1.24, spaceBeforePt: 8, spaceAfterPt: 12 }, theme)}
      ${spec.subtitle ? buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.coverSubtitle, colorHex: theme.colors.textMuted, lineSpacingMultiplier: 1.35, spaceBeforePt: 4, spaceAfterPt: 18 }, theme) : ''}
      ${buildCoverHighlightsList(spec, theme, isRtl)}
    </w:tc>
  </w:tr>
</w:tbl>`;
    return `${splitTable}\n${coverImage ? buildCoverImageBand(coverImage, 'center') : ''}\n${buildPageBreakXml()}`;
  }

  if (layout === 'minimal_typographic') {
    const parts: string[] = [
      buildDividerXml(theme, theme.colors.primary, 2.5),
      spec.institution ? buildParagraphXml({ type: 'paragraph', text: spec.institution, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.h3, colorHex: theme.colors.textMuted, bold: true, spaceBeforePt: 36, spaceAfterPt: 6 }, theme) : '',
      spec.eyebrow ? buildParagraphXml({ type: 'paragraph', text: spec.eyebrow, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.caption + 1, colorHex: theme.colors.accent, bold: true, spaceBeforePt: 18, spaceAfterPt: 8 }, theme) : '',
      buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle + 4, colorHex: theme.colors.primary, bold: true, lineSpacingMultiplier: 1.2, spaceBeforePt: 42, spaceAfterPt: 14 }, theme),
      buildDividerXml(theme, theme.colors.accent, 1),
      spec.subtitle ? buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.coverSubtitle + 1, colorHex: theme.colors.textMuted, lineSpacingMultiplier: 1.4, spaceBeforePt: 12, spaceAfterPt: 48 }, theme) : '',
      metaRows.length > 0 ? buildKeyValueMetaXml({ type: 'keyValueMeta', items: metaRows, columns: 2, direction: isRtl ? 'rtl' : 'ltr', styleVariant: 'minimal' }, theme, contentWidthDxa) : '',
      buildPageBreakXml(),
    ];
    return parts.filter(Boolean).join('\n');
  }

  // Default: 'editorial_hero' — rich full-width hero band + optional bespoke artwork
  const heroBand = `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="24" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="320" w:type="dxa"/><w:left w:w="280" w:type="dxa"/><w:bottom w:w="320" w:type="dxa"/><w:right w:w="280" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.primary}"/></w:tcPr>
    ${spec.institution ? buildParagraphXml({ type: 'paragraph', text: spec.institution, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.h4, colorHex: 'E2E8F0', bold: true, spaceBeforePt: 0, spaceAfterPt: 8 }, theme) : ''}
    ${spec.eyebrow ? buildParagraphXml({ type: 'paragraph', text: spec.eyebrow, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.caption + 0.5, colorHex: 'FDE68A', bold: true, spaceBeforePt: 10, spaceAfterPt: 8 }, theme) : ''}
    ${buildParagraphXml({ type: 'paragraph', text: spec.title, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.coverTitle + 2, colorHex: 'FFFFFF', bold: true, lineSpacingMultiplier: 1.24, spaceBeforePt: 6, spaceAfterPt: 12 }, theme)}
    ${spec.subtitle ? buildParagraphXml({ type: 'paragraph', text: spec.subtitle, direction: isRtl ? 'rtl' : 'ltr', alignment: 'start', fontSizePt: theme.scalePt.coverSubtitle, colorHex: 'E2E8F0', lineSpacingMultiplier: 1.35, spaceBeforePt: 2, spaceAfterPt: 4 }, theme) : ''}
  </w:tc></w:tr>
</w:tbl>`;

  const parts: string[] = [heroBand];
  if (coverImage) parts.push(buildCoverImageBand(coverImage, 'center'));
  if (spec.highlights && spec.highlights.length > 0) {
    parts.push(buildTableSpacerXml());
    parts.push(buildCoverHighlightsList(spec, theme, isRtl));
  }
  if (metaRows.length > 0) {
    parts.push(buildTableSpacerXml());
    parts.push(buildKeyValueMetaXml({ type: 'keyValueMeta', items: metaRows, columns: metaRows.length >= 4 ? 4 : 2, direction: isRtl ? 'rtl' : 'ltr', styleVariant: 'tinted' }, theme, contentWidthDxa));
  }
  parts.push(buildPageBreakXml());
  return parts.join('\n');
}

export function buildImageParagraphXml(options: {
  rId: string;
  docPrId: number;
  widthPx: number;
  heightPx: number;
  align: 'right' | 'center' | 'left';
  altText?: string;
  caption?: string;
  theme: PageDesignTheme;
}): string {
  const jc = options.align === 'right' ? 'right' : options.align === 'left' ? 'left' : 'center';
  const keepNextTag = options.caption ? '<w:keepNext/>' : '';
  const drawingRun = buildInlineDrawingXml({
    rId: options.rId,
    docPrId: options.docPrId,
    widthPx: options.widthPx,
    heightPx: options.heightPx,
    altText: options.altText || options.caption,
  });

  const imgP = `
<w:p>
  <w:pPr>${keepNextTag}<w:keepLines/><w:spacing w:before="120" w:after="${options.caption ? '60' : '140'}"/><w:jc w:val="${jc}"/></w:pPr>
  ${drawingRun}
</w:p>`;

  if (options.caption) {
    return `${imgP}\n${buildCaptionXml(options.caption, options.theme, false)}`;
  }
  return imgP;
}

/**
 * Office-safe canonical diagonal VML watermark using universally installed Arial font & o:spt="136"
 * so Microsoft Word COM ExportAsFixedFormat succeeds cleanly without COMException crashes!
 */
export function buildHeaderXml(options: {
  headerText?: string;
  headerSecondaryText?: string;
  watermarkText?: string;
  isRtl: boolean;
  showDivider?: boolean;
  contentWidthDxa?: number;
  theme: PageDesignTheme;
}): string {
  const { isRtl, theme } = options;
  const widthDxa = options.contentWidthDxa ?? DEFAULT_CONTENT_WIDTH_DXA;
  const hasDual = Boolean(options.headerText && options.headerSecondaryText);
  const borderXml = options.showDivider !== false
    ? `<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="${theme.colors.borderSubtle}"/></w:pBdr>`
    : '';
  // Note ECMA-376 tab order inside <w:pPr>: pStyle -> pBdr -> tabs -> bidi -> jc
  const tabsXml = hasDual
    ? `<w:tabs><w:tab w:val="right" w:pos="${widthDxa}"/></w:tabs>`
    : '';

  const textRun = options.headerText
    ? buildRunXml(
        {
          text: options.headerText,
          fontSizePt: theme.scalePt.headerFooter,
          colorHex: theme.colors.textMuted,
          bold: hasDual,
          direction: isRtl ? 'rtl' : 'ltr',
        },
        theme,
        isRtl
      )
    : '';

  const secondaryRun = options.headerSecondaryText
    ? `${hasDual ? '<w:r><w:tab/></w:r>' : ''}${buildRunXml(
        {
          text: options.headerSecondaryText,
          fontSizePt: theme.scalePt.headerFooter,
          colorHex: theme.colors.accent,
          direction: detectTextDirection(options.headerSecondaryText),
        },
        theme,
        isRtl
      )}`
    : '';

  const watermarkRun = options.watermarkText
    ? `<w:r><w:rPr><w:noProof/></w:rPr><w:pict><v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:formulas><v:f eqn="sum #0 0 10800"/><v:f eqn="prod #0 2 1"/><v:f eqn="sum 21600 0 @1"/><v:f eqn="sum 0 0 @2"/><v:f eqn="sum 21600 0 @3"/><v:f eqn="if @0 @3 0"/><v:f eqn="if @0 21600 @1"/><v:f eqn="if @0 0 @2"/><v:f eqn="if @0 @4 21600"/><v:f eqn="mid @5 @6"/><v:f eqn="mid @8 @5"/><v:f eqn="mid @7 @8"/><v:f eqn="mid @6 @7"/><v:f eqn="sum @6 0 @5"/></v:formulas><v:path textpathok="t" o:connecttype="custom" o:connectlocs="@9,0;@10,10800;@11,21600;@12,10800" o:connectangles="270,180,90,0"/><v:textpath on="t" fitshape="t"/><v:handles><v:h position="#0,bottomRight" xrange="6629,14971"/></v:handles><o:lock v:ext="edit" text="t" shapetype="t"/></v:shapetype><v:shape id="PowerPlusWaterMarkObject1" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:468pt;height:117pt;rotation:315;z-index:-251658240;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" o:allowincell="f" fillcolor="#CBD5E1" stroked="f"><v:fill opacity=".35"/><v:textpath on="t" fitshape="t" style="font-family:&quot;Arial&quot;;font-size:1pt" string="${escapeXml(options.watermarkText)}"/></v:shape></w:pict></w:r>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
  <w:p>
    <w:pPr><w:pStyle w:val="Header"/>${borderXml}${tabsXml}${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
    ${textRun}${secondaryRun}${watermarkRun}
  </w:p>
</w:hdr>`;
}

export type PageNumberStyle = 'arabic_of_total' | 'dash_page' | 'english_of_total' | 'none';
export type FooterStyleVariant = 'classic' | 'dual_sided';

export function buildFooterXml(options: {
  footerText?: string;
  footerStyle?: FooterStyleVariant;
  pageNumberStyle: PageNumberStyle;
  isRtl: boolean;
  showDivider?: boolean;
  contentWidthDxa?: number;
  theme: PageDesignTheme;
}): string {
  const { isRtl, theme } = options;
  const widthDxa = options.contentWidthDxa ?? DEFAULT_CONTENT_WIDTH_DXA;
  const isDual =
    options.footerStyle === 'dual_sided' &&
    Boolean(options.footerText) &&
    options.pageNumberStyle !== 'none';

  const borderXml = options.showDivider !== false
    ? `<w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="${theme.colors.borderSubtle}"/></w:pBdr>`
    : '';
  const tabsXml = isDual
    ? `<w:tabs><w:tab w:val="right" w:pos="${widthDxa}"/></w:tabs>`
    : '';

  const mkRun = (txt: string, rtl = isRtl) =>
    buildRunXml(
      { text: txt, fontSizePt: theme.scalePt.headerFooter, colorHex: theme.colors.textMuted, direction: rtl ? 'rtl' : 'ltr' },
      theme,
      rtl
    );

  const mkField = (instr: 'PAGE' | 'NUMPAGES') =>
    `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${instr} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="${theme.colors.textMuted}"/><w:sz w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/><w:szCs w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/></w:rPr><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;

  const runs: string[] = [];
  if (options.footerText) {
    if (isDual) {
      runs.push(mkRun(options.footerText), '<w:r><w:tab/></w:r>');
    } else {
      runs.push(mkRun(options.pageNumberStyle !== 'none' ? `${options.footerText}  |  ` : options.footerText));
    }
  }

  if (options.pageNumberStyle === 'arabic_of_total') {
    runs.push(mkRun('صفحة ', true), mkField('PAGE'), mkRun(' من ', true), mkField('NUMPAGES'));
  } else if (options.pageNumberStyle === 'dash_page') {
    runs.push(mkRun('- ', true), mkField('PAGE'), mkRun(' -', true));
  } else if (options.pageNumberStyle === 'english_of_total') {
    runs.push(mkRun('Page ', false), mkField('PAGE'), mkRun(' of ', false), mkField('NUMPAGES'));
  }

  const jcVal = isDual ? (isRtl ? 'start' : 'left') : 'center';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:pStyle w:val="Footer"/>${borderXml}${tabsXml}${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:jc w:val="${jcVal}"/></w:pPr>
    ${runs.join('')}
  </w:p>
</w:ftr>`;
}

export function buildTimelineXml(
  spec: TimelineBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const phaseW = Math.round(contentWidthDxa * 0.24);
  const bodyW = contentWidthDxa - phaseW;

  const rows = spec.items
    .map((item, idx) => {
      const accent = sanitizeHexColor(item.accentHex, idx % 2 === 0 ? theme.colors.primary : theme.colors.accent);
      const spineBorder = isRtl
        ? `<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="single" w:sz="18" w:space="0" w:color="${accent}"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>`
        : `<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:right w:val="single" w:sz="18" w:space="0" w:color="${accent}"/>`;
      const bodyBorder = `<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;

      const descP = item.description
        ? `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20" w:line="${lineMultiplierToTwips(1.22)}" w:lineRule="auto"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: item.description, fontSizePt: theme.scalePt.tableCell, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
        : '';

      return `
  <w:tr>
    <w:trPr><w:cantSplit/></w:trPr>
    <w:tc>
      <w:tcPr><w:tcW w:w="1200" w:type="pct"/><w:tcBorders>${spineBorder}</w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/><w:vAlign w:val="center"/></w:tcPr>
      <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: item.dateOrPhase, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableCell, colorHex: accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>
    <w:tc>
      <w:tcPr><w:tcW w:w="3800" w:type="pct"/><w:tcBorders>${bodyBorder}</w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/><w:vAlign w:val="center"/></w:tcPr>
      <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="10"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: item.title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body - 0.3, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
      ${descP}
    </w:tc>
  </w:tr>`;
    })
    .join('\n');

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.primary}"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${phaseW}"/><w:gridCol w:w="${bodyW}"/></w:tblGrid>
  ${rows}
</w:tbl>`;
}

export function buildPullQuoteXml(
  spec: PullQuoteBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const accent = sanitizeHexColor(spec.accentHex, theme.colors.accent);
  const openMark = isRtl ? '«' : '“';
  const closeMark = isRtl ? '»' : '”';
  const attrP = spec.attribution
    ? `<w:p><w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="40" w:after="0"/><w:jc w:val="${isRtl ? 'end' : 'right'}"/></w:pPr>${buildRunXml({ text: `— ${spec.attribution}`, fontSizePt: theme.scalePt.caption + 0.5, colorHex: theme.colors.textMuted, bold: isRtl, italic: !isRtl, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
    : '';

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="12" w:space="0" w:color="${accent}"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="180" w:type="dxa"/><w:left w:w="320" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:right w:w="320" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/></w:tcPr>
    <w:p>
      <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="40" w:line="${lineMultiplierToTwips(1.38)}" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>
      ${buildRunXml({ text: `${openMark} `, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body + 4, colorHex: accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      ${buildRunXml({ text: spec.text, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body + 2, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      ${buildRunXml({ text: ` ${closeMark}`, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body + 4, colorHex: accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
    </w:p>
    ${attrP}
  </w:tc></w:tr>
</w:tbl>`;
}

export function buildStatBarXml(
  spec: StatBarBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const blocks = spec.items.map((item, idx) => {
    const pct = Math.max(1, Math.min(100, Math.round(item.valuePercent)));
    const rem = Math.max(0, 100 - pct);
    const barColor = sanitizeHexColor(item.colorHex, idx % 2 === 0 ? theme.colors.primary : theme.colors.accent);
    const valTxt = item.valueLabel ?? `${pct}%`;

    const fillDxa = Math.round((pct / 100) * contentWidthDxa);
    const remDxa = Math.max(0, contentWidthDxa - fillDxa);
    const fillPctU = Math.round(pct * 50);
    const remPctU = 5000 - fillPctU;

    const noBdr = `<w:tcBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tcBorders>`;

    const labelRow = `
  <w:tr><w:trPr><w:cantSplit/></w:trPr>
    <w:tc><w:tcPr><w:tcW w:w="3800" w:type="pct"/>${noBdr}</w:tcPr>
      <w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="50" w:after="20"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: item.label, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableCell, colorHex: theme.colors.textBody, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="pct"/>${noBdr}</w:tcPr>
      <w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="50" w:after="20"/><w:jc w:val="${isRtl ? 'end' : 'right'}"/></w:pPr>${buildRunXml({ text: valTxt, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.tableCell, colorHex: barColor, bold: true, direction: detectTextDirection(valTxt) }, theme, false)}</w:p>
    </w:tc>
  </w:tr>`;

    const barCells =
      rem > 0
        ? `<w:tc><w:tcPr><w:tcW w:w="${fillPctU}" w:type="pct"/>${noBdr}<w:shd w:val="clear" w:color="auto" w:fill="${barColor}"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p></w:tc><w:tc><w:tcPr><w:tcW w:w="${remPctU}" w:type="pct"/>${noBdr}<w:shd w:val="clear" w:color="auto" w:fill="E2E8F0"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p></w:tc>`
        : `<w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/>${noBdr}<w:shd w:val="clear" w:color="auto" w:fill="${barColor}"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p></w:tc>`;

    const barTbl = `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tblBorders>
    <w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${rem > 0 ? `<w:gridCol w:w="${fillDxa}"/><w:gridCol w:w="${remDxa}"/>` : `<w:gridCol w:w="${contentWidthDxa}"/>`}</w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>${barCells}</w:tr>
</w:tbl>`;

    const hdrTbl = `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tblBorders>
    <w:tblCellMar><w:top w:w="10" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${Math.round(contentWidthDxa * 0.76)}"/><w:gridCol w:w="${Math.round(contentWidthDxa * 0.24)}"/></w:tblGrid>
  ${labelRow}
</w:tbl>`;

    return `${hdrTbl}\n${barTbl}`;
  });
  return blocks.join('\n<w:p><w:pPr><w:spacing w:before="0" w:after="60" w:line="60" w:lineRule="exact"/></w:pPr></w:p>\n');
}

export function buildChecklistXml(
  spec: ChecklistBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const hasBadges = spec.items.some((i) => Boolean(i.statusBadge));
  const checkW = Math.round(contentWidthDxa * 0.08);
  const badgeW = hasBadges ? Math.round(contentWidthDxa * 0.18) : 0;
  const textW = contentWidthDxa - checkW - badgeW;

  const rows = spec.items
    .map((item, idx) => {
      const checked = item.checked !== false;
      const mark = checked ? '☑' : '☐';
      const markColor = checked ? theme.colors.accent : theme.colors.textMuted;
      const fill = idx % 2 === 1 ? theme.colors.surfaceLight : 'FFFFFF';
      const badgeColor = sanitizeHexColor(item.statusColorHex, checked ? theme.colors.primary : '92400E');
      const badgeCell = hasBadges
        ? `<w:tc><w:tcPr><w:tcW w:w="900" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${item.statusBadge ? badgeColor : fill}"/><w:vAlign w:val="center"/></w:tcPr>
            <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="15" w:after="15"/><w:jc w:val="center"/></w:pPr>${item.statusBadge ? buildRunXml({ text: item.statusBadge, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.caption - 0.5, colorHex: 'FFFFFF', bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl) : ''}</w:p>
           </w:tc>`
        : '';

      return `
  <w:tr><w:trPr><w:cantSplit/></w:trPr>
    <w:tc><w:tcPr><w:tcW w:w="400" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:vAlign w:val="center"/></w:tcPr>
      <w:p><w:pPr><w:bidi w:val="0"/><w:spacing w:before="15" w:after="15"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: mark, fontFamily: 'Segoe UI Symbol', latinFontFamily: 'Segoe UI Symbol', fontSizePt: theme.scalePt.body, colorHex: markColor, bold: true, direction: 'ltr' }, theme, false)}</w:p>
    </w:tc>
    <w:tc><w:tcPr><w:tcW w:w="${hasBadges ? 3700 : 4600}" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:vAlign w:val="center"/></w:tcPr>
      <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="20" w:line="${lineMultiplierToTwips(1.22)}" w:lineRule="auto"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: item.text, fontSizePt: theme.scalePt.tableCell, colorHex: theme.colors.textBody, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>
    ${badgeCell}
  </w:tr>`;
    })
    .join('\n');

  const gridCols = hasBadges
    ? `<w:gridCol w:w="${checkW}"/><w:gridCol w:w="${textW}"/><w:gridCol w:w="${badgeW}"/>`
    : `<w:gridCol w:w="${checkW}"/><w:gridCol w:w="${textW}"/>`;

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.primary}"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:bottom w:val="single" w:sz="8" w:space="0" w:color="${theme.colors.primary}"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="130" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="130" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${gridCols}</w:tblGrid>
  ${rows}
</w:tbl>`;
}

export function buildCodeBlockXml(
  spec: CodeBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isDark = (spec.themeVariant ?? 'dark') === 'dark';
  const bg = isDark ? '0F172A' : 'F8FAFC';
  const hdrBg = isDark ? '1E293B' : 'E2E8F0';
  const fg = isDark ? 'E2E8F0' : '1E293B';
  const hdrFg = isDark ? '38BDF8' : theme.colors.primary;
  const borderCol = isDark ? '334155' : 'CBD5E1';

  const headerRow =
    spec.title || spec.language
      ? `<w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${hdrBg}"/></w:tcPr>
          <w:p><w:pPr><w:keepNext/><w:bidi w:val="0"/><w:spacing w:before="15" w:after="15"/><w:jc w:val="left"/></w:pPr>
            ${buildRunXml({ text: [spec.title, spec.language ? `[${spec.language.toUpperCase()}]` : ''].filter(Boolean).join('  '), fontFamily: 'Consolas', latinFontFamily: 'Consolas', fontSizePt: 8.5, colorHex: hdrFg, bold: true, direction: 'ltr' }, theme, false)}
          </w:p>
        </w:tc></w:tr>`
      : '';

  const lines = spec.code.split(/\r?\n/);
  const codeParagraphs = lines
    .map(
      (line) =>
        `<w:p><w:pPr><w:keepLines/><w:bidi w:val="0"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr>${buildRunXml({ text: line || ' ', fontFamily: 'Consolas', latinFontFamily: 'Consolas', fontSizePt: 9, colorHex: fg, direction: 'ltr' }, theme, false)}</w:p>`
    )
    .join('\n');

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:space="0" w:color="${borderCol}"/>
      <w:left w:val="single" w:sz="18" w:space="0" w:color="${theme.colors.accent}"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="${borderCol}"/>
      <w:right w:val="single" w:sz="6" w:space="0" w:color="${borderCol}"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderCol}"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="180" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="${contentWidthDxa}"/></w:tblGrid>
  ${headerRow}
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${bg}"/></w:tcPr>${codeParagraphs}</w:tc></w:tr>
</w:tbl>`;
}

export function buildMultiColumnCardsXml(
  spec: MultiColumnCardsBlockSpec,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const count = spec.cards.length;
  const gapPct = 2.5;
  const cardPct = (100 - gapPct * (count - 1)) / count;

  const gridCols: string[] = [];
  const cells: string[] = [];

  for (let i = 0; i < count; i++) {
    const card = spec.cards[i];
    const barColor = sanitizeHexColor(card.accentHex, i % 2 === 0 ? theme.colors.primary : theme.colors.accent);
    gridCols.push(`<w:gridCol w:w="${Math.round((cardPct / 100) * contentWidthDxa)}"/>`);

    const badgeP = card.badge
      ? `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="10" w:after="20"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: card.badge, fontFamily: theme.fonts.arabicHeading, fontSizePt: Math.max(8, theme.scalePt.caption - 0.5), colorHex: barColor, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
      : '';

    cells.push(`
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="${Math.round(cardPct * 50)}" w:type="pct"/>
        <w:tcBorders>
          <w:top w:val="single" w:sz="22" w:space="0" w:color="${barColor}"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="${theme.colors.borderSubtle}"/>
        </w:tcBorders>
        <w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/>
        <w:vAlign w:val="top"/>
      </w:tcPr>
      ${badgeP}
      <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="20" w:after="40"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: card.title, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body - 0.2, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
      <w:p><w:pPr>${isRtl ? '<w:bidi/>' : '<w:bidi w:val="0"/>'}<w:spacing w:before="0" w:after="20" w:line="${lineMultiplierToTwips(1.26)}" w:lineRule="auto"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>${buildRunXml({ text: card.body, fontSizePt: theme.scalePt.tableCell, colorHex: theme.colors.textBody, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>
    </w:tc>`);

    if (i < count - 1) {
      gridCols.push(`<w:gridCol w:w="${Math.round((gapPct / 100) * contentWidthDxa)}"/>`);
      cells.push(`
    <w:tc>
      <w:tcPr><w:tcW w:w="${Math.round(gapPct * 50)}" w:type="pct"/>
        <w:tcBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tcBorders>
      </w:tcPr>
      <w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>
    </w:tc>`);
    }
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblInd w:w="0" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="130" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:bottom w:w="130" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${gridCols.join('')}</w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.join('')}</w:tr>
</w:tbl>`;
}

export function buildComposableBlockXml(
  block: ComposableBlock,
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA,
  listNumIdOverride?: number
): string {
  switch (block.type) {
    case 'heading':
      return buildHeadingXml(block, theme);
    case 'paragraph':
      return buildParagraphXml(block, theme);
    case 'list':
      return buildListXml(block, theme, listNumIdOverride);
    case 'table':
      return buildTableXml(block, theme, contentWidthDxa);
    case 'callout':
      return buildCalloutBoxXml(block, theme, contentWidthDxa);
    case 'kpiGrid':
      return buildKpiGridXml(block, theme, contentWidthDxa);
    case 'twoColumnComparison':
      return buildTwoColumnComparisonXml(block, theme, contentWidthDxa);
    case 'keyValueMeta':
      return buildKeyValueMetaXml(block, theme, contentWidthDxa);
    case 'timeline':
      return buildTimelineXml(block, theme, contentWidthDxa);
    case 'pullQuote':
      return buildPullQuoteXml(block, theme, contentWidthDxa);
    case 'statBar':
      return buildStatBarXml(block, theme, contentWidthDxa);
    case 'checklist':
      return buildChecklistXml(block, theme, contentWidthDxa);
    case 'codeBlock':
      return buildCodeBlockXml(block, theme, contentWidthDxa);
    case 'multiColumnCards':
      return buildMultiColumnCardsXml(block, theme, contentWidthDxa);
    case 'signatureBlock':
      return buildSignatureBlockXml(block, theme, contentWidthDxa);
    case 'divider':
      return buildDividerXml(theme, block.colorHex, block.thicknessPt);
    case 'pageBreak':
      return buildPageBreakXml();
  }
}

/**
 * Helper to build a sequence of blocks with automatic micro-spacers between adjacent <w:tbl> blocks
 * so consecutive callouts/tables/KPI cards never visually fuse together.
 */
export function buildBlockSequenceXml(
  blocks: ComposableBlock[],
  theme: PageDesignTheme,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): string[] {
  const fragments: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const curr = blocks[i];
    const prev = i > 0 ? blocks[i - 1] : null;
    if (prev && isTableBackedBlock(prev) && isTableBackedBlock(curr)) {
      fragments.push(buildTableSpacerXml());
    }
    fragments.push(buildComposableBlockXml(curr, theme, contentWidthDxa));
  }
  return fragments;
}

/**
 * Async sequence builder that ALSO allocates fresh restarting <w:num> entries with
 * <w:startOverride w:val="1"/> for every ordered list block so separate numbered lists
 * NEVER continue an earlier list's counter (fixes 4-5-6 bug!).
 */
export async function buildBlockSequenceWithPackage(
  blocks: ComposableBlock[],
  theme: PageDesignTheme,
  pkg: DocxPackage,
  contentWidthDxa: number = DEFAULT_CONTENT_WIDTH_DXA
): Promise<string[]> {
  const fragments: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const curr = blocks[i];
    const prev = i > 0 ? blocks[i - 1] : null;
    if (prev && isTableBackedBlock(prev) && isTableBackedBlock(curr)) {
      fragments.push(buildTableSpacerXml());
    }

    let listNumIdOverride: number | undefined;
    if (curr.type === 'list' && curr.style !== 'bullet') {
      const sample = curr.items
        .map((it) => (typeof it === 'string' ? it : `${it.boldPrefix ?? ''} ${it.text}`))
        .join(' ');
      const resolvedDir: 'rtl' | 'ltr' =
        curr.direction === 'auto' || !curr.direction ? detectTextDirection(sample) : curr.direction;
      const abstractId =
        resolvedDir === 'ltr'
          ? 6
          : curr.style === 'arabic_indic'
            ? 3
            : curr.style === 'arabic_abjad'
              ? 4
              : 2;
      listNumIdOverride = await pkg.allocateRestartingListNumId(
        abstractId,
        theme.fonts.arabicBody,
        theme.fonts.latinBody
      );
    }

    fragments.push(buildComposableBlockXml(curr, theme, contentWidthDxa, listNumIdOverride));
  }
  return fragments;
}

/**
 * Reads intrinsic PNG, GIF, or JPEG pixel dimensions from a Buffer without external libraries.
 */
export function readImageDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const segLen = buf.readUInt16BE(offset + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
      }
      if (segLen < 2) break;
      offset += 2 + segLen;
    }
  }
  return null;
}
