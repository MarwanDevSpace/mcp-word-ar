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
  direction?: 'rtl' | 'ltr';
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
}

export interface CalloutBlockSpec {
  type: 'callout';
  variant: 'verse' | 'hadith' | 'summary' | 'info' | 'warning' | 'legal_notice';
  title?: string;
  text: string;
  source?: string;
  direction?: 'rtl' | 'ltr';
  fontFamily?: string;
  fontSizePt?: number;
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
  institution?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  author?: string;
  organization?: string;
  date?: string;
  referenceNumber?: string;
  metadata?: Array<{ label: string; value: string }>;
  direction?: 'rtl' | 'ltr';
}

export type ComposableBlock =
  | ParagraphBlockSpec
  | HeadingBlockSpec
  | ListBlockSpec
  | TableBlockSpec
  | CalloutBlockSpec
  | SignatureBlockSpec
  | DividerBlockSpec
  | PageBreakBlockSpec;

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
  if (isRtl) {
    rPrParts.push('<w:rtl/>');
  }
  rPrParts.push(isRtl ? '<w:lang w:val="en-US" w:bidi="ar-SA"/>' : '<w:lang w:val="en-US"/>');

  const baseRun = `<w:r><w:rPr>${rPrParts.join('')}</w:rPr>${buildTextContentXml(spec.text)}</w:r>`;

  if (spec.footnoteRefId !== undefined) {
    const fnRtl = isRtl ? '<w:rtl/>' : '';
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
  if (isRtl) pPrParts.push('<w:bidi/>');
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
  const beforeTwips = ptToDxa(spec.level === 1 ? theme.rhythm.headingSpaceBeforePt + 4 : theme.rhythm.headingSpaceBeforePt);
  const afterTwips = ptToDxa(theme.rhythm.headingSpaceAfterPt);

  const pPrParts: string[] = [
    `<w:pStyle w:val="Heading${spec.level}"/>`,
    '<w:keepNext/>',
    '<w:keepLines/>',
  ];
  if (spec.pageBreakBefore) pPrParts.push('<w:pageBreakBefore/>');
  pPrParts.push('<w:widowControl/>');
  if (spec.bottomRule) {
    pPrParts.push(
      `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${theme.colors.accent}"/></w:pBdr>`
    );
  }
  if (isRtl) pPrParts.push('<w:bidi/>');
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

export function buildListXml(spec: ListBlockSpec, theme: PageDesignTheme): string {
  const numIdMap: Record<ListBlockSpec['style'], number> = {
    bullet: 1,
    decimal: 2,
    arabic_indic: 3,
    arabic_abjad: 4,
  };
  const numId = numIdMap[spec.style] ?? 1;
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const lineTwips = lineMultiplierToTwips(theme.rhythm.lineSpacingMultiplier);

  return spec.items
    .map((rawItem) => {
      const item: ListItemSpec = typeof rawItem === 'string' ? { text: rawItem, level: 0 } : rawItem;
      const ilvl = item.level ?? 0;

      const pPrParts = [
        '<w:widowControl/>',
        `<w:numPr><w:ilvl w:val="${ilvl}"/><w:numId w:val="${numId}"/></w:numPr>`,
      ];
      if (isRtl) pPrParts.push('<w:bidi/>');
      pPrParts.push(`<w:spacing w:before="20" w:after="80" w:line="${lineTwips}" w:lineRule="auto"/>`);
      pPrParts.push(`<w:jc w:val="${isRtl ? 'start' : 'left'}"/>`);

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
              direction: isRtl ? 'rtl' : 'ltr',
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
            direction: isRtl ? 'rtl' : 'ltr',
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
  if (isRtl) pPrParts.push('<w:bidi/>');
  pPrParts.push('<w:spacing w:before="80" w:after="140"/>');
  pPrParts.push('<w:jc w:val="center"/>');

  const run = buildRunXml(
    {
      text,
      fontSizePt: theme.scalePt.caption,
      colorHex: theme.colors.textMuted,
      italic: true,
      direction: isRtl ? 'rtl' : 'ltr',
    },
    theme,
    isRtl
  );
  return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${run}</w:p>`;
}

export function buildTableXml(spec: TableBlockSpec, theme: PageDesignTheme): string {
  const isRtl = spec.isRtl ?? true;
  const headerFill = sanitizeHexColor(spec.headerFillHex, theme.colors.primary);
  const zebraTint = sanitizeHexColor(spec.zebraTintHex, theme.colors.surfaceLight);
  const borderColor = sanitizeHexColor(spec.borderColorHex, theme.colors.borderSubtle);

  const colCount = spec.columns.length;
  const totalPct = spec.columns.reduce((acc, c) => acc + (c.widthPercent ?? 0), 0);
  const normalizedWidthsPct = spec.columns.map((c) => {
    if (c.widthPercent && totalPct > 0) return (c.widthPercent / totalPct) * 100;
    return 100 / colCount;
  });

  // OOXML width in fifths of a percent (5000 = 100%)
  const tblPr = `
    <w:tblPr>
      <w:tblW w:w="5000" w:type="pct"/>
      ${isRtl ? '<w:bidiVisual/>' : ''}
      <w:jc w:val="center"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="8" w:space="0" w:color="${headerFill}"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:bottom w:val="single" w:sz="8" w:space="0" w:color="${headerFill}"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="110" w:type="dxa"/>
        <w:left w:w="150" w:type="dxa"/>
        <w:bottom w:w="110" w:type="dxa"/>
        <w:right w:w="150" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>`;

  const gridCols = normalizedWidthsPct
    .map((pct) => `<w:gridCol w:w="${Math.round((pct / 100) * 9000)}"/>`)
    .join('');

  const headerCells = spec.columns
    .map((col, idx) => {
      const pctUnits = Math.round(normalizedWidthsPct[idx] * 50);
      const run = buildRunXml(
        {
          text: col.header,
          fontFamily: spec.fontFamily || theme.fonts.arabicHeading,
          fontSizePt: spec.fontSizePt ?? theme.scalePt.tableHeader,
          colorHex: 'FFFFFF',
          bold: true,
          direction: isRtl ? 'rtl' : 'ltr',
        },
        theme,
        isRtl
      );
      return `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${pctUnits}" w:type="pct"/>
          <w:shd w:val="clear" w:color="auto" w:fill="${headerFill}"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr>
          ${run}
        </w:p>
      </w:tc>`;
    })
    .join('');

  const headerRow = `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${headerCells}</w:tr>`;

  const bodyRows = spec.rows
    .map((row, rowIdx) => {
      const fill = row.backgroundColor
        ? sanitizeHexColor(row.backgroundColor, zebraTint)
        : rowIdx % 2 === 1
          ? zebraTint
          : 'FFFFFF';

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
            <w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="20" w:after="20" w:line="${lineMultiplierToTwips(1.2)}" w:lineRule="auto"/><w:jc w:val="${cellJc}"/></w:pPr>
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

export function buildCalloutBoxXml(spec: CalloutBlockSpec, theme: PageDesignTheme): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const variantColors: Record<CalloutBlockSpec['variant'], { fill: string; accent: string; titleDefault?: string }> = {
    verse: { fill: theme.colors.surfaceVerse, accent: theme.colors.accent },
    hadith: { fill: theme.colors.surfaceVerse, accent: theme.colors.primary },
    summary: { fill: theme.colors.surfaceLight, accent: theme.colors.primary, titleDefault: 'خلاصة تنفيذية' },
    info: { fill: theme.colors.surfaceLight, accent: theme.colors.accent, titleDefault: 'ملاحظة' },
    warning: { fill: 'FEF2F2', accent: 'B91C1C', titleDefault: 'تنبيه مهم' },
    legal_notice: { fill: 'F3F4F6', accent: '111827', titleDefault: 'تنويه قانوني' },
  };

  const palette = variantColors[spec.variant] ?? variantColors.info;
  const isVerseLike = spec.variant === 'verse' || spec.variant === 'hadith';
  const titleText = spec.title ?? palette.titleDefault;

  // ECMA-376 CT_TblBorders strict order: top -> left -> bottom -> right
  const bordersXml = isRtl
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
        <w:pPr><w:keepNext/><w:keepLines/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="20" w:after="60"/><w:jc w:val="${isVerseLike ? 'center' : isRtl ? 'start' : 'left'}"/></w:pPr>
        ${buildRunXml({ text: titleText, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body, colorHex: palette.accent, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>`
    );
  }

  innerParagraphs.push(
    `<w:p>
      <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="40" w:after="${spec.source ? '60' : '40'}" w:line="${lineMultiplierToTwips(isVerseLike ? 1.45 : 1.3)}" w:lineRule="auto"/><w:jc w:val="${isVerseLike ? 'center' : isRtl ? 'both' : 'left'}"/></w:pPr>
      ${buildRunXml({
        text: spec.text,
        fontFamily: spec.fontFamily || (isVerseLike ? 'Amiri' : theme.fonts.arabicBody),
        fontSizePt: spec.fontSizePt ?? (isVerseLike ? theme.scalePt.body + 1 : theme.scalePt.body - 0.5),
        colorHex: isVerseLike ? theme.colors.primary : theme.colors.textBody,
        bold: isVerseLike,
        direction: isRtl ? 'rtl' : 'ltr',
      }, theme, isRtl)}
    </w:p>`
  );

  if (spec.source) {
    innerParagraphs.push(
      `<w:p>
        <w:pPr><w:keepLines/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="0" w:after="20"/><w:jc w:val="${isVerseLike ? 'center' : isRtl ? 'end' : 'right'}"/></w:pPr>
        ${buildRunXml({ text: spec.source, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, italic: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
      </w:p>`
    );
  }

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:jc w:val="center"/>
    <w:tblBorders>
      ${bordersXml}
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="160" w:type="dxa"/>
      <w:left w:w="220" w:type="dxa"/>
      <w:bottom w:w="160" w:type="dxa"/>
      <w:right w:w="220" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="9000"/></w:tblGrid>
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

export function buildDividerXml(theme: PageDesignTheme, colorHex?: string, thicknessPt: number = 1): string {
  const color = sanitizeHexColor(colorHex, theme.colors.accent);
  const szEighths = Math.max(4, Math.min(36, Math.round(thicknessPt * 8)));
  return `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="${szEighths}" w:space="4" w:color="${color}"/></w:pBdr><w:spacing w:before="80" w:after="120"/></w:pPr></w:p>`;
}

export function buildPageBreakXml(): string {
  return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
}

export function buildTocXml(title: string, theme: PageDesignTheme, isRtl: boolean = true): string {
  const heading = buildHeadingXml(
    { type: 'heading', text: title, level: 1, direction: isRtl ? 'rtl' : 'ltr', bottomRule: true },
    theme
  );
  const tocField = `
<w:p>
  <w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="80" w:after="120"/><w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
  <w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>
  <w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>
  <w:r><w:fldChar w:fldCharType="separate"/></w:r>
  ${buildRunXml({ text: isRtl ? 'انقر بالزر الأيمن واختر «تحديث الحقل» لعرض فهرس المحتويات وأرقام الصفحات.' : 'Right-click and select "Update Field" to populate the Table of Contents.', fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, italic: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
  <w:r><w:fldChar w:fldCharType="end"/></w:r>
</w:p>`;
  return `${heading}\n${tocField}\n${buildPageBreakXml()}`;
}

export function buildSignatureBlockXml(spec: SignatureBlockSpec, theme: PageDesignTheme): string {
  const isRtl = spec.isRtl ?? true;
  const count = Math.max(1, spec.parties.length);
  const pctPerCol = Math.round(5000 / count);

  const cells = spec.parties
    .map((party) => {
      const lines: string[] = [];
      lines.push(
        `<w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="40" w:after="40"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: party.role, fontFamily: theme.fonts.arabicHeading, fontSizePt: theme.scalePt.body, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
      );
      if (party.name) {
        lines.push(
          `<w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: party.name, fontSizePt: theme.scalePt.body - 0.5, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
        );
      }
      if (party.title) {
        lines.push(
          `<w:p><w:pPr><w:keepNext/>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="0" w:after="80"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: party.title, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
        );
      }
      lines.push(
        `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="140" w:after="40"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: isRtl ? 'التوقيع: _______________________' : 'Signature: _______________________', fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
      );
      if (party.dateLabel) {
        lines.push(
          `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="20" w:after="40"/><w:jc w:val="center"/></w:pPr>${buildRunXml({ text: party.dateLabel, fontSizePt: theme.scalePt.caption, colorHex: theme.colors.textMuted, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}</w:p>`
        );
      }
      return `<w:tc><w:tcPr><w:tcW w:w="${pctPerCol}" w:type="pct"/></w:tcPr>${lines.join('')}</w:tc>`;
    })
    .join('');

  return `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="5000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="120" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid>${spec.parties.map(() => `<w:gridCol w:w="${Math.round(9000 / count)}"/>`).join('')}</w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr>${cells}</w:tr>
</w:tbl>`;
}

export function buildCoverPageXml(spec: CoverPageSpec, theme: PageDesignTheme): string {
  const isRtl = (spec.direction ?? 'rtl') === 'rtl';
  const parts: string[] = [];

  // Top decorative bar
  parts.push(buildDividerXml(theme, theme.colors.primary, 3));

  if (spec.institution) {
    parts.push(
      buildParagraphXml(
        {
          type: 'paragraph',
          text: spec.institution,
          direction: isRtl ? 'rtl' : 'ltr',
          alignment: 'center',
          fontFamily: theme.fonts.arabicHeading,
          fontSizePt: theme.scalePt.h3,
          colorHex: theme.colors.textMuted,
          bold: true,
          spaceBeforePt: 18,
          spaceAfterPt: 6,
        },
        theme
      )
    );
  }

  if (spec.eyebrow) {
    parts.push(
      buildParagraphXml(
        {
          type: 'paragraph',
          text: spec.eyebrow,
          direction: isRtl ? 'rtl' : 'ltr',
          alignment: 'center',
          fontSizePt: theme.scalePt.caption + 1,
          colorHex: theme.colors.accent,
          bold: true,
          spaceBeforePt: 36,
          spaceAfterPt: 10,
        },
        theme
      )
    );
  }

  // Main Cover Title with generous vertical breathing space
  parts.push(
    buildParagraphXml(
      {
        type: 'paragraph',
        text: spec.title,
        direction: isRtl ? 'rtl' : 'ltr',
        alignment: 'center',
        fontFamily: theme.fonts.arabicHeading,
        fontSizePt: theme.scalePt.coverTitle,
        colorHex: theme.colors.primary,
        bold: true,
        lineSpacingMultiplier: 1.25,
        spaceBeforePt: spec.eyebrow ? 8 : 72,
        spaceAfterPt: 14,
      },
      theme
    )
  );

  parts.push(buildDividerXml(theme, theme.colors.accent, 1.5));

  if (spec.subtitle) {
    parts.push(
      buildParagraphXml(
        {
          type: 'paragraph',
          text: spec.subtitle,
          direction: isRtl ? 'rtl' : 'ltr',
          alignment: 'center',
          fontFamily: theme.fonts.arabicBody,
          fontSizePt: theme.scalePt.coverSubtitle,
          colorHex: theme.colors.textMuted,
          lineSpacingMultiplier: 1.35,
          spaceBeforePt: 14,
          spaceAfterPt: 48,
        },
        theme
      )
    );
  }

  // Metadata card
  const metaRows: Array<{ label: string; value: string }> = [];
  if (spec.author) metaRows.push({ label: isRtl ? 'إعداد' : 'Author', value: spec.author });
  if (spec.organization) metaRows.push({ label: isRtl ? 'الجهة' : 'Organization', value: spec.organization });
  if (spec.date) metaRows.push({ label: isRtl ? 'التاريخ' : 'Date', value: spec.date });
  if (spec.referenceNumber) metaRows.push({ label: isRtl ? 'الرقم المرجعي' : 'Reference', value: spec.referenceNumber });
  if (spec.metadata) metaRows.push(...spec.metadata);

  if (metaRows.length > 0) {
    const metaParagraphs = metaRows
      .map(
        (m) =>
          `<w:p>
            <w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:spacing w:before="40" w:after="40"/><w:jc w:val="center"/></w:pPr>
            ${buildRunXml({ text: `${m.label}: `, fontSizePt: theme.scalePt.body - 1, colorHex: theme.colors.primary, bold: true, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
            ${buildRunXml({ text: m.value, fontSizePt: theme.scalePt.body - 1, colorHex: theme.colors.textBody, direction: isRtl ? 'rtl' : 'ltr' }, theme, isRtl)}
          </w:p>`
      )
      .join('');

    parts.push(`
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="4000" w:type="pct"/>
    ${isRtl ? '<w:bidiVisual/>' : ''}
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:space="0" w:color="${theme.colors.accent}"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="${theme.colors.accent}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="140" w:type="dxa"/><w:left w:w="220" w:type="dxa"/><w:bottom w:w="140" w:type="dxa"/><w:right w:w="220" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblGrid><w:gridCol w:w="7200"/></w:tblGrid>
  <w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${theme.colors.surfaceLight}"/></w:tcPr>${metaParagraphs}</w:tc></w:tr>
</w:tbl>`);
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
  const cx = pxToEmu(options.widthPx);
  const cy = pxToEmu(options.heightPx);
  const jc = options.align === 'right' ? 'right' : options.align === 'left' ? 'left' : 'center';
  const descr = escapeXml(options.altText || options.caption || `Image ${options.docPrId}`);
  const keepNextTag = options.caption ? '<w:keepNext/>' : '';

  const imgP = `
<w:p>
  <w:pPr>${keepNextTag}<w:keepLines/><w:spacing w:before="120" w:after="${options.caption ? '60' : '140'}"/><w:jc w:val="${jc}"/></w:pPr>
  <w:r>
    <w:drawing>
      <wp:inline distT="0" distB="0" distL="0" distR="0">
        <wp:extent cx="${cx}" cy="${cy}"/>
        <wp:docPr id="${options.docPrId}" name="Picture ${options.docPrId}" descr="${descr}"/>
        <wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>
        <a:graphic>
          <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
            <pic:pic>
              <pic:nvPicPr>
                <pic:cNvPr id="${options.docPrId}" name="Picture ${options.docPrId}" descr="${descr}"/>
                <pic:cNvPicPr/>
              </pic:nvPicPr>
              <pic:blipFill>
                <a:blip r:embed="${options.rId}"/>
                <a:stretch><a:fillRect/></a:stretch>
              </pic:blipFill>
              <pic:spPr>
                <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
                <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
              </pic:spPr>
            </pic:pic>
          </a:graphicData>
        </a:graphic>
      </wp:inline>
    </w:drawing>
  </w:r>
</w:p>`;

  if (options.caption) {
    return `${imgP}\n${buildCaptionXml(options.caption, options.theme, false)}`;
  }
  return imgP;
}

export function buildHeaderXml(options: {
  headerText?: string;
  watermarkText?: string;
  isRtl: boolean;
  showDivider?: boolean;
  theme: PageDesignTheme;
}): string {
  const { isRtl, theme } = options;
  const borderXml = options.showDivider !== false
    ? `<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="${theme.colors.borderSubtle}"/></w:pBdr>`
    : '';

  const textRun = options.headerText
    ? buildRunXml(
        {
          text: options.headerText,
          fontSizePt: theme.scalePt.headerFooter,
          colorHex: theme.colors.textMuted,
          direction: isRtl ? 'rtl' : 'ltr',
        },
        theme,
        isRtl
      )
    : '';

  const watermarkRun = options.watermarkText
    ? `<w:r><w:pict><v:shapetype id="_x0000_t136" coordsize="21600,21600" path="m@7,l@8,m@5,21600l@6,21600e"><v:path textpathok="t"/></v:shapetype><v:shape id="PowerPlusWaterMarkObject" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:468pt;height:117pt;rotation:315;z-index:-251658240;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" fillcolor="#E2E8F0" stroked="f"><v:fill opacity=".35"/><v:textpath style="font-family:&quot;${escapeXml(theme.fonts.arabicHeading)}&quot;;font-size:1pt" string="${escapeXml(options.watermarkText)}"/></v:shape></w:pict></w:r>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
  <w:p>
    <w:pPr><w:pStyle w:val="Header"/>${borderXml}${isRtl ? '<w:bidi/>' : ''}<w:jc w:val="${isRtl ? 'start' : 'left'}"/></w:pPr>
    ${textRun}${watermarkRun}
  </w:p>
</w:hdr>`;
}

export type PageNumberStyle = 'arabic_of_total' | 'dash_page' | 'english_of_total' | 'none';

export function buildFooterXml(options: {
  footerText?: string;
  pageNumberStyle: PageNumberStyle;
  isRtl: boolean;
  showDivider?: boolean;
  theme: PageDesignTheme;
}): string {
  const { isRtl, theme } = options;
  const borderXml = options.showDivider !== false
    ? `<w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="${theme.colors.borderSubtle}"/></w:pBdr>`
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
    runs.push(mkRun(options.pageNumberStyle !== 'none' ? `${options.footerText}  |  ` : options.footerText));
  }

  if (options.pageNumberStyle === 'arabic_of_total') {
    runs.push(mkRun('صفحة ', true), mkField('PAGE'), mkRun(' من ', true), mkField('NUMPAGES'));
  } else if (options.pageNumberStyle === 'dash_page') {
    runs.push(mkRun('- ', true), mkField('PAGE'), mkRun(' -', true));
  } else if (options.pageNumberStyle === 'english_of_total') {
    runs.push(mkRun('Page ', false), mkField('PAGE'), mkRun(' of ', false), mkField('NUMPAGES'));
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:pStyle w:val="Footer"/>${borderXml}${isRtl ? '<w:bidi/>' : ''}<w:jc w:val="center"/></w:pPr>
    ${runs.join('')}
  </w:p>
</w:ftr>`;
}

export function buildComposableBlockXml(block: ComposableBlock, theme: PageDesignTheme): string {
  switch (block.type) {
    case 'heading':
      return buildHeadingXml(block, theme);
    case 'paragraph':
      return buildParagraphXml(block, theme);
    case 'list':
      return buildListXml(block, theme);
    case 'table':
      return buildTableXml(block, theme);
    case 'callout':
      return buildCalloutBoxXml(block, theme);
    case 'signatureBlock':
      return buildSignatureBlockXml(block, theme);
    case 'divider':
      return buildDividerXml(theme, block.colorHex, block.thicknessPt);
    case 'pageBreak':
      return buildPageBreakXml();
  }
}

/**
 * Reads intrinsic PNG or JPEG pixel dimensions from a Buffer without external libraries.
 */
export function readImageDimensions(buf: Buffer): { width: number; height: number } | null {
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A, IHDR width@16, height@20
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // GIF signature: GIF87a / GIF89a, width@6, height@8 (little-endian)
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  // JPEG SOF0/SOF2 marker scan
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
