import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { getConfig, type PageSizeKey } from '../config/index.js';
import { FileOperationError, OoxmlError, SecurityError } from '../core/errors.js';
import { resolveTheme, type PageDesignTheme, type ThemeId } from '../design/themes.js';
import {
  cmToDxa,
  lineMultiplierToTwips,
  PAGE_SIZES_DXA,
  ptToDxa,
  ptToHalfPt,
  sanitizeHexColor,
} from '../design/typography.js';
import { escapeXml, validateXmlWellFormed } from './xml_utils.js';

export const REL_TYPES = {
  STYLES: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles',
  SETTINGS: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings',
  NUMBERING: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering',
  FONT_TABLE: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable',
  HEADER: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/header',
  FOOTER: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer',
  FOOTNOTES: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes',
  THEME: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme',
  IMAGE: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image',
  HYPERLINK: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',
} as const;

export const CONTENT_TYPES = {
  DOCUMENT: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml',
  STYLES: 'application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml',
  SETTINGS: 'application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml',
  NUMBERING: 'application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml',
  FONT_TABLE: 'application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml',
  HEADER: 'application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml',
  FOOTER: 'application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml',
  FOOTNOTES: 'application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml',
  THEME: 'application/vnd.openxmlformats-officedocument.theme+xml',
  CORE_PROPS: 'application/vnd.openxmlformats-package.core-properties+xml',
  EXT_PROPS: 'application/vnd.openxmlformats-officedocument.extended-properties+xml',
} as const;

export interface CreateDocxPackageOptions {
  title?: string;
  author?: string;
  subject?: string;
  theme?: ThemeId;
  pageSize?: PageSizeKey;
  orientation?: 'portrait' | 'landscape';
  marginTopCm?: number;
  marginBottomCm?: number;
  marginLeftCm?: number;
  marginRightCm?: number;
  gutterCm?: number;
  defaultFont?: string;
  defaultLatinFont?: string;
  pageBorderStyle?: 'none' | 'single' | 'double' | 'institutional';
  rtlSection?: boolean;
}

export interface PageBorderConfig {
  style: 'none' | 'single' | 'double' | 'institutional';
  colorHex?: string;
}

export function buildPageBordersXml(config: PageBorderConfig, defaultColor: string): string {
  if (config.style === 'none') return '';
  const color = sanitizeHexColor(config.colorHex, defaultColor);
  if (config.style === 'single') {
    const attrs = `w:val="single" w:sz="6" w:space="20" w:color="${color}"`;
    return `<w:pgBorders w:offsetFrom="page"><w:top ${attrs}/><w:left ${attrs}/><w:bottom ${attrs}/><w:right ${attrs}/></w:pgBorders>`;
  }
  if (config.style === 'double') {
    const attrs = `w:val="double" w:sz="6" w:space="22" w:color="${color}"`;
    return `<w:pgBorders w:offsetFrom="page"><w:top ${attrs}/><w:left ${attrs}/><w:bottom ${attrs}/><w:right ${attrs}/></w:pgBorders>`;
  }
  // institutional: elegant thin-thick double frame
  const attrs = `w:val="thinThickSmallGap" w:sz="12" w:space="24" w:color="${color}"`;
  return `<w:pgBorders w:offsetFrom="page"><w:top ${attrs}/><w:left ${attrs}/><w:bottom ${attrs}/><w:right ${attrs}/></w:pgBorders>`;
}

export function buildSectPrXml(options: {
  pageSize: PageSizeKey;
  orientation: 'portrait' | 'landscape';
  marginTopCm: number;
  marginBottomCm: number;
  marginLeftCm: number;
  marginRightCm: number;
  gutterCm?: number;
  pageBorderXml?: string;
  rtlSection?: boolean;
  headerRId?: string;
  footerRId?: string;
  differentFirstPage?: boolean;
}): string {
  const dims = PAGE_SIZES_DXA[options.pageSize] ?? PAGE_SIZES_DXA.A4;
  const isLandscape = options.orientation === 'landscape';
  const w = isLandscape ? dims.height : dims.width;
  const h = isLandscape ? dims.width : dims.height;

  const pgSz = isLandscape
    ? `<w:pgSz w:w="${w}" w:h="${h}" w:orient="landscape"/>`
    : `<w:pgSz w:w="${w}" w:h="${h}"/>`;

  const pgMar = `<w:pgMar w:top="${cmToDxa(options.marginTopCm)}" w:right="${cmToDxa(options.marginRightCm)}" w:bottom="${cmToDxa(options.marginBottomCm)}" w:left="${cmToDxa(options.marginLeftCm)}" w:header="708" w:footer="708" w:gutter="${cmToDxa(options.gutterCm ?? 0)}"/>`;

  const parts: string[] = [];
  if (options.headerRId) {
    parts.push(`<w:headerReference w:type="default" r:id="${options.headerRId}"/>`);
  }
  if (options.footerRId) {
    parts.push(`<w:footerReference w:type="default" r:id="${options.footerRId}"/>`);
  }
  parts.push(pgSz);
  parts.push(pgMar);
  if (options.pageBorderXml) {
    parts.push(options.pageBorderXml);
  }
  parts.push('<w:cols w:space="708"/>');
  if (options.differentFirstPage) {
    parts.push('<w:titlePg/>');
  }
  if (options.rtlSection !== false) {
    parts.push('<w:bidi/>');
  }

  return `<w:sectPr>${parts.join('')}</w:sectPr>`;
}

function buildThemeStylesXml(theme: PageDesignTheme, arabicFont: string, latinFont: string): string {
  const bodySizeHalf = ptToHalfPt(theme.scalePt.body);
  const lineTwips = lineMultiplierToTwips(theme.rhythm.lineSpacingMultiplier);
  const afterTwips = ptToDxa(theme.rhythm.paragraphSpaceAfterPt);
  const hBefore = ptToDxa(theme.rhythm.headingSpaceBeforePt);
  const hAfter = ptToDxa(theme.rhythm.headingSpaceAfterPt);

  const headingStyle = (level: number, sizePt: number, color: string) => {
    const sz = ptToHalfPt(sizePt);
    return `
  <w:style w:type="paragraph" w:styleId="Heading${level}">
    <w:name w:val="heading ${level}"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:keepNext/>
      <w:keepLines/>
      <w:widowControl/>
      <w:bidi/>
      <w:spacing w:before="${hBefore}" w:after="${hAfter}" w:line="${lineTwips}" w:lineRule="auto"/>
      <w:jc w:val="start"/>
      <w:outlineLvl w:val="${level - 1}"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:b/>
      <w:bCs/>
      <w:color w:val="${color}"/>
      <w:sz w:val="${sz}"/>
      <w:szCs w:val="${sz}"/>
      <w:rtl/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>`;
  };

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
        <w:color w:val="${theme.colors.textBody}"/>
        <w:sz w:val="${bodySizeHalf}"/>
        <w:szCs w:val="${bodySizeHalf}"/>
        <w:lang w:val="en-US" w:bidi="ar-SA"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:widowControl/>
        <w:bidi/>
        <w:spacing w:after="${afterTwips}" w:line="${lineTwips}" w:lineRule="auto"/>
        <w:jc w:val="start"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:widowControl/>
      <w:spacing w:after="${afterTwips}" w:line="${lineTwips}" w:lineRule="auto"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:color w:val="${theme.colors.textBody}"/>
      <w:sz w:val="${bodySizeHalf}"/>
      <w:szCs w:val="${bodySizeHalf}"/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="TOCHeading">
    <w:name w:val="TOC Heading"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:keepNext/>
      <w:keepLines/>
      <w:widowControl/>
      <w:bidi/>
      <w:spacing w:before="${hBefore}" w:after="${hAfter}" w:line="${lineTwips}" w:lineRule="auto"/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:b/>
      <w:bCs/>
      <w:color w:val="${theme.colors.primary}"/>
      <w:sz w:val="${ptToHalfPt(theme.scalePt.h1)}"/>
      <w:szCs w:val="${ptToHalfPt(theme.scalePt.h1)}"/>
      <w:rtl/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="TOC1">
    <w:name w:val="toc 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr>
      <w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9070"/></w:tabs>
      <w:bidi/>
      <w:spacing w:before="100" w:after="40" w:line="276" w:lineRule="auto"/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:b/>
      <w:bCs/>
      <w:color w:val="${theme.colors.primary}"/>
      <w:sz w:val="${ptToHalfPt(Math.max(10.5, theme.scalePt.body - 0.5))}"/>
      <w:szCs w:val="${ptToHalfPt(Math.max(10.5, theme.scalePt.body - 0.5))}"/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="TOC2">
    <w:name w:val="toc 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr>
      <w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9070"/></w:tabs>
      <w:bidi/>
      <w:spacing w:before="20" w:after="30" w:line="264" w:lineRule="auto"/>
      <w:ind w:left="360"/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:color w:val="${theme.colors.textBody}"/>
      <w:sz w:val="${ptToHalfPt(Math.max(10, theme.scalePt.body - 1))}"/>
      <w:szCs w:val="${ptToHalfPt(Math.max(10, theme.scalePt.body - 1))}"/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="TOC3">
    <w:name w:val="toc 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr>
      <w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9070"/></w:tabs>
      <w:bidi/>
      <w:spacing w:before="10" w:after="20" w:line="252" w:lineRule="auto"/>
      <w:ind w:left="680"/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:color w:val="${theme.colors.textMuted}"/>
      <w:sz w:val="${ptToHalfPt(Math.max(9.5, theme.scalePt.body - 1.5))}"/>
      <w:szCs w:val="${ptToHalfPt(Math.max(9.5, theme.scalePt.body - 1.5))}"/>
      <w:lang w:val="en-US" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
  ${headingStyle(1, theme.scalePt.h1, theme.colors.primary)}
  ${headingStyle(2, theme.scalePt.h2, theme.colors.primary)}
  ${headingStyle(3, theme.scalePt.h3, theme.colors.accent)}
  ${headingStyle(4, theme.scalePt.h4, theme.colors.accent)}
  ${headingStyle(5, Math.max(11, theme.scalePt.h4 - 1), theme.colors.textBody)}
  ${headingStyle(6, Math.max(10.5, theme.scalePt.h4 - 1.5), theme.colors.textMuted)}
  <w:style w:type="paragraph" w:styleId="Caption">
    <w:name w:val="caption"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:keepLines/>
      <w:bidi/>
      <w:spacing w:before="60" w:after="140"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:color w:val="${theme.colors.textMuted}"/>
      <w:sz w:val="${ptToHalfPt(theme.scalePt.caption)}"/>
      <w:szCs w:val="${ptToHalfPt(theme.scalePt.caption)}"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="FootnoteText">
    <w:name w:val="footnote text"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:bidi/>
      <w:spacing w:after="40" w:line="264" w:lineRule="auto"/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/>
      <w:color w:val="${theme.colors.textMuted}"/>
      <w:sz w:val="${ptToHalfPt(theme.scalePt.footnote)}"/>
      <w:szCs w:val="${ptToHalfPt(theme.scalePt.footnote)}"/>
      <w:rtl/>
    </w:rPr>
  </w:style>
  <w:style w:type="character" w:styleId="FootnoteReference">
    <w:name w:val="footnote reference"/>
    <w:rPr>
      <w:vertAlign w:val="superscript"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Header">
    <w:name w:val="header"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:bidi/><w:spacing w:after="0"/></w:pPr>
    <w:rPr>
      <w:color w:val="${theme.colors.textMuted}"/>
      <w:sz w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/>
      <w:szCs w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Footer">
    <w:name w:val="footer"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:bidi/><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr>
    <w:rPr>
      <w:color w:val="${theme.colors.textMuted}"/>
      <w:sz w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/>
      <w:szCs w:val="${ptToHalfPt(theme.scalePt.headerFooter)}"/>
    </w:rPr>
  </w:style>
</w:styles>`;
}

function buildNumberingXml(arabicFont: string, latinFont: string = 'Segoe UI'): string {
  const mkBulletLevels = () => {
    const glyphs = ['•', '◦', '▪'];
    return [0, 1, 2]
      .map(
        (ilvl) => `
    <w:lvl w:ilvl="${ilvl}">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="${glyphs[ilvl]}"/>
      <w:lvlJc w:val="right"/>
      <w:pPr><w:bidi/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr>
      <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="${escapeXml(arabicFont)}"/></w:rPr>
    </w:lvl>`
      )
      .join('');
  };

  const mkOrderedLevels = (numFmt: string, suffix: string) =>
    [0, 1, 2]
      .map(
        (ilvl) => `
    <w:lvl w:ilvl="${ilvl}">
      <w:start w:val="1"/>
      <w:numFmt w:val="${numFmt}"/>
      <w:lvlText w:val="%${ilvl + 1}${suffix}"/>
      <w:lvlJc w:val="right"/>
      <w:pPr><w:bidi/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr>
      <w:rPr><w:rFonts w:ascii="${escapeXml(arabicFont)}" w:hAnsi="${escapeXml(arabicFont)}" w:cs="${escapeXml(arabicFont)}"/><w:rtl/></w:rPr>
    </w:lvl>`
      )
      .join('');

  const mkLtrBulletLevels = () => {
    const glyphs = ['•', '◦', '▪'];
    return [0, 1, 2]
      .map(
        (ilvl) => `
    <w:lvl w:ilvl="${ilvl}">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="${glyphs[ilvl]}"/>
      <w:lvlJc w:val="left"/>
      <w:pPr><w:bidi w:val="0"/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr>
      <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:rtl w:val="0"/></w:rPr>
    </w:lvl>`
      )
      .join('');
  };

  const mkLtrOrderedLevels = () =>
    [0, 1, 2]
      .map(
        (ilvl) => `
    <w:lvl w:ilvl="${ilvl}">
      <w:start w:val="1"/>
      <w:numFmt w:val="decimal"/>
      <w:lvlText w:val="%${ilvl + 1}."/>
      <w:lvlJc w:val="left"/>
      <w:pPr><w:bidi w:val="0"/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr>
      <w:rPr><w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(latinFont)}"/><w:rtl w:val="0"/></w:rPr>
    </w:lvl>`
      )
      .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="1">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkBulletLevels()}
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="2">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkOrderedLevels('decimal', '.')}
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="3">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkOrderedLevels('hindiNumbers', ' -')}
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="4">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkOrderedLevels('arabicAbjad', ' -')}
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="5">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkLtrBulletLevels()}
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="6">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${mkLtrOrderedLevels()}
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num>
  <w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num>
  <w:num w:numId="3"><w:abstractNumId w:val="3"/></w:num>
  <w:num w:numId="4"><w:abstractNumId w:val="4"/></w:num>
  <w:num w:numId="5"><w:abstractNumId w:val="5"/></w:num>
  <w:num w:numId="6"><w:abstractNumId w:val="6"/></w:num>
</w:numbering>`;
}

function buildThemeXml(theme: PageDesignTheme, arabicFont: string, latinFont: string): string {
  const c = theme.colors;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${escapeXml(theme.nameEn)}">
  <a:themeElements>
    <a:clrScheme name="${escapeXml(theme.id)}">
      <a:dk1><a:srgbClr val="${c.textBody}"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="${c.primary}"/></a:dk2>
      <a:lt2><a:srgbClr val="${c.surfaceLight}"/></a:lt2>
      <a:accent1><a:srgbClr val="${c.primary}"/></a:accent1>
      <a:accent2><a:srgbClr val="${c.accent}"/></a:accent2>
      <a:accent3><a:srgbClr val="0F766E"/></a:accent3>
      <a:accent4><a:srgbClr val="B45309"/></a:accent4>
      <a:accent5><a:srgbClr val="475569"/></a:accent5>
      <a:accent6><a:srgbClr val="${c.borderSubtle}"/></a:accent6>
      <a:hlink><a:srgbClr val="${c.accent}"/></a:hlink>
      <a:folHlink><a:srgbClr val="${c.primary}"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="${escapeXml(theme.id)}_fonts">
      <a:majorFont>
        <a:latin typeface="${escapeXml(theme.fonts.latinHeading)}"/>
        <a:ea typeface=""/>
        <a:cs typeface="${escapeXml(theme.fonts.arabicHeading)}"/>
      </a:majorFont>
      <a:minorFont>
        <a:latin typeface="${escapeXml(latinFont)}"/>
        <a:ea typeface=""/>
        <a:cs typeface="${escapeXml(arabicFont)}"/>
      </a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Office">
      <a:fillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="50000"/><a:satMod val="300000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="50000"/><a:satMod val="300000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>
        <a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="80000"/><a:satMod val="300000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="30000"/><a:satMod val="200000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>
      </a:fillStyleLst>
      <a:lnStyleLst>
        <a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="25400" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="38100" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
      </a:lnStyleLst>
      <a:effectStyleLst>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
      </a:effectStyleLst>
      <a:bgFillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/></a:schemeClr></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:shade val="95000"/></a:schemeClr></a:solidFill>
      </a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>`;
}

export class DocxPackage {
  private zip: JSZip;
  private modifiedXmlParts: Set<string> = new Set();

  private constructor(zip: JSZip) {
    this.zip = zip;
  }

  public static async open(filePath: string): Promise<DocxPackage> {
    if (!fs.existsSync(filePath)) {
      throw new FileOperationError(`Document not found: '${filePath}'`);
    }

    const config = getConfig();
    const stats = fs.statSync(filePath);
    if (stats.size > config.maxArchiveBytes) {
      throw new SecurityError(
        `Archive '${filePath}' (${stats.size} bytes) exceeds maximum allowed size (${config.maxArchiveBytes} bytes).`
      );
    }

    const buffer = fs.readFileSync(filePath);
    const zip = await JSZip.loadAsync(buffer);
    const entries = Object.keys(zip.files);

    if (entries.length > config.maxArchiveEntries) {
      throw new SecurityError(
        `Archive '${filePath}' contains ${entries.length} entries, exceeding safety limit (${config.maxArchiveEntries}).`
      );
    }

    if (!zip.file('word/document.xml')) {
      throw new OoxmlError(`Invalid DOCX archive '${filePath}': missing 'word/document.xml'.`);
    }

    return new DocxPackage(zip);
  }

  public static async createFresh(options: CreateDocxPackageOptions = {}): Promise<DocxPackage> {
    const theme = resolveTheme(options.theme);
    const arabicFont = options.defaultFont || theme.fonts.arabicBody;
    const latinFont = options.defaultLatinFont || theme.fonts.latinBody;
    const pageSize = options.pageSize || theme.page.defaultSize;
    const orientation = options.orientation || 'portrait';
    const borderStyle = options.pageBorderStyle ?? theme.page.pageBorderStyle;
    const nowIso = new Date().toISOString();

    const zip = new JSZip();

    zip.file(
      '[Content_Types].xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="${CONTENT_TYPES.DOCUMENT}"/>
  <Override PartName="/word/styles.xml" ContentType="${CONTENT_TYPES.STYLES}"/>
  <Override PartName="/word/settings.xml" ContentType="${CONTENT_TYPES.SETTINGS}"/>
  <Override PartName="/word/numbering.xml" ContentType="${CONTENT_TYPES.NUMBERING}"/>
  <Override PartName="/word/fontTable.xml" ContentType="${CONTENT_TYPES.FONT_TABLE}"/>
  <Override PartName="/word/theme/theme1.xml" ContentType="${CONTENT_TYPES.THEME}"/>
  <Override PartName="/docProps/core.xml" ContentType="${CONTENT_TYPES.CORE_PROPS}"/>
  <Override PartName="/docProps/app.xml" ContentType="${CONTENT_TYPES.EXT_PROPS}"/>
</Types>`
    );

    zip.file(
      '_rels/.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`
    );

    zip.file(
      'docProps/core.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(options.title || '')}</dc:title>
  <dc:subject>${escapeXml(options.subject || '')}</dc:subject>
  <dc:creator>${escapeXml(options.author || 'mcp-word-ar')}</dc:creator>
  <cp:lastModifiedBy>${escapeXml(options.author || 'mcp-word-ar')}</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`
    );

    zip.file(
      'docProps/app.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>mcp-word-ar v2.3.0</Application>
</Properties>`
    );

    zip.file(
      'word/_rels/document.xml.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="${REL_TYPES.STYLES}" Target="styles.xml"/>
  <Relationship Id="rId2" Type="${REL_TYPES.SETTINGS}" Target="settings.xml"/>
  <Relationship Id="rId3" Type="${REL_TYPES.NUMBERING}" Target="numbering.xml"/>
  <Relationship Id="rId4" Type="${REL_TYPES.FONT_TABLE}" Target="fontTable.xml"/>
  <Relationship Id="rId5" Type="${REL_TYPES.THEME}" Target="theme/theme1.xml"/>
</Relationships>`
    );

    zip.file('word/styles.xml', buildThemeStylesXml(theme, arabicFont, latinFont));
    zip.file('word/numbering.xml', buildNumberingXml(arabicFont, latinFont));
    zip.file('word/theme/theme1.xml', buildThemeXml(theme, arabicFont, latinFont));

    zip.file(
      'word/settings.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:defaultTabStop w:val="720"/>
  <w:updateFields w:val="true"/>
  <w:compat>
    <w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/>
  </w:compat>
  <w:themeFontLang w:val="en-US" w:bidi="ar-SA"/>
</w:settings>`
    );

    const uniqueFonts = Array.from(new Set([arabicFont, latinFont, theme.fonts.arabicHeading, theme.fonts.monospace, 'Arial']));
    zip.file(
      'word/fontTable.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${uniqueFonts.map((f) => `<w:font w:name="${escapeXml(f)}"><w:charset w:val="B2"/></w:font>`).join('\n  ')}
</w:fonts>`
    );

    const pageBorderXml = buildPageBordersXml(
      { style: borderStyle, colorHex: theme.colors.accent },
      theme.colors.accent
    );

    const sectPr = buildSectPrXml({
      pageSize,
      orientation,
      marginTopCm: options.marginTopCm ?? theme.page.marginTopCm,
      marginBottomCm: options.marginBottomCm ?? theme.page.marginBottomCm,
      marginLeftCm: options.marginLeftCm ?? theme.page.marginLeftCm,
      marginRightCm: options.marginRightCm ?? theme.page.marginRightCm,
      gutterCm: options.gutterCm ?? 0,
      pageBorderXml,
      rtlSection: options.rtlSection !== false,
    });

    zip.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
  <w:body>${sectPr}</w:body>
</w:document>`
    );

    return new DocxPackage(zip);
  }

  public listParts(): string[] {
    return Object.keys(this.zip.files).filter((p) => !this.zip.files[p].dir).sort();
  }

  public hasPart(partPath: string): boolean {
    return Boolean(this.zip.file(partPath));
  }

  public async readTextPart(partPath: string): Promise<string> {
    const file = this.zip.file(partPath);
    if (!file) {
      throw new OoxmlError(`Part '${partPath}' does not exist in DOCX archive.`);
    }
    return file.async('text');
  }

  public writeTextPart(partPath: string, content: string): void {
    if (partPath.endsWith('.xml') || partPath.endsWith('.rels')) {
      validateXmlWellFormed(content, partPath);
      this.modifiedXmlParts.add(partPath);
    }
    this.zip.file(partPath, content);
  }

  public writeBinaryPart(partPath: string, data: Buffer): void {
    this.zip.file(partPath, data);
  }

  public async ensureContentTypeDefault(extension: string, contentType: string): Promise<void> {
    const ext = extension.toLowerCase().replace(/^\./, '');
    let xml = await this.readTextPart('[Content_Types].xml');
    if (new RegExp(`Extension="${ext}"`, 'i').test(xml)) return;
    xml = xml.replace('</Types>', `  <Default Extension="${ext}" ContentType="${contentType}"/>\n</Types>`);
    this.writeTextPart('[Content_Types].xml', xml);
  }

  public async ensureContentTypeOverride(partName: string, contentType: string): Promise<void> {
    const normalized = partName.startsWith('/') ? partName : `/${partName}`;
    let xml = await this.readTextPart('[Content_Types].xml');
    if (xml.includes(`PartName="${normalized}"`)) return;
    xml = xml.replace('</Types>', `  <Override PartName="${normalized}" ContentType="${contentType}"/>\n</Types>`);
    this.writeTextPart('[Content_Types].xml', xml);
  }

  public async ensureDocumentRelationship(type: string, target: string, targetMode?: 'External'): Promise<string> {
    const relsPath = 'word/_rels/document.xml.rels';
    let relsXml = this.hasPart(relsPath)
      ? await this.readTextPart(relsPath)
      : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;

    const existingRegex = new RegExp(
      `<Relationship[^>]*Id="([^"]+)"[^>]*Type="${type.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*Target="${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`,
      'i'
    );
    const existingMatch = existingRegex.exec(relsXml);
    if (existingMatch) {
      return existingMatch[1];
    }

    // Compute next unused rId
    const usedNums = Array.from(relsXml.matchAll(/Id="rId(\d+)"/g)).map((m) => Number.parseInt(m[1], 10));
    const nextNum = usedNums.length > 0 ? Math.max(...usedNums) + 1 : 1;
    const newId = `rId${nextNum}`;

    const modeAttr = targetMode ? ` TargetMode="${targetMode}"` : '';
    const relTag = `  <Relationship Id="${newId}" Type="${type}" Target="${escapeXml(target)}"${modeAttr}/>\n`;
    relsXml = relsXml.replace('</Relationships>', `${relTag}</Relationships>`);
    this.writeTextPart(relsPath, relsXml);
    return newId;
  }

  /**
   * Ensures word/numbering.xml exists even when editing an external .docx that lacked lists.
   */
  public async ensureNumberingPart(arabicFont: string = 'Amiri', latinFont: string = 'Segoe UI'): Promise<void> {
    if (!this.hasPart('word/numbering.xml')) {
      this.writeTextPart('word/numbering.xml', buildNumberingXml(arabicFont, latinFont));
    } else {
      const existing = await this.readTextPart('word/numbering.xml');
      if (!existing.includes('w:numId="5"') || !existing.includes('w:numId="6"')) {
        // Safely ensure LTR list definitions exist when upgrading an older archive
        let updated = existing;
        if (!updated.includes('w:abstractNumId="5"')) {
          const glyphs = ['•', '◦', '▪'];
          const abs5 = `
  <w:abstractNum w:abstractNumId="5">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${[0, 1, 2].map((ilvl) => `<w:lvl w:ilvl="${ilvl}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${glyphs[ilvl]}"/><w:lvlJc w:val="left"/><w:pPr><w:bidi w:val="0"/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:rtl w:val="0"/></w:rPr></w:lvl>`).join('')}
  </w:abstractNum>`;
          updated = updated.replace(/<w:num\b/, `${abs5}\n  <w:num`);
        }
        if (!updated.includes('w:abstractNumId="6"')) {
          const abs6 = `
  <w:abstractNum w:abstractNumId="6">
    <w:multiLevelType w:val="hybridMultilevel"/>
    ${[0, 1, 2].map((ilvl) => `<w:lvl w:ilvl="${ilvl}"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%${ilvl + 1}."/><w:lvlJc w:val="left"/><w:pPr><w:bidi w:val="0"/><w:ind w:left="${(ilvl + 1) * 540}" w:hanging="320"/></w:pPr><w:rPr><w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(latinFont)}"/><w:rtl w:val="0"/></w:rPr></w:lvl>`).join('')}
  </w:abstractNum>`;
          updated = updated.replace(/<w:num\b/, `${abs6}\n  <w:num`);
        }
        if (!updated.includes('w:numId="5"')) {
          updated = updated.replace('</w:numbering>', '  <w:num w:numId="5"><w:abstractNumId w:val="5"/></w:num>\n</w:numbering>');
        }
        if (!updated.includes('w:numId="6"')) {
          updated = updated.replace('</w:numbering>', '  <w:num w:numId="6"><w:abstractNumId w:val="6"/></w:num>\n</w:numbering>');
        }
        if (updated !== existing) {
          this.writeTextPart('word/numbering.xml', updated);
        }
      }
    }
    await this.ensureContentTypeOverride('/word/numbering.xml', CONTENT_TYPES.NUMBERING);
    await this.ensureDocumentRelationship(REL_TYPES.NUMBERING, 'numbering.xml');
  }

  /**
   * Allocates a fresh <w:num> referencing `abstractNumId` with <w:startOverride w:val="1"/>
   * so each ordered list block restarts cleanly at 1 instead of continuing an earlier list's counter.
   */
  public async allocateRestartingListNumId(
    abstractNumId: number,
    arabicFont: string = 'Amiri',
    latinFont: string = 'Segoe UI'
  ): Promise<number> {
    await this.ensureNumberingPart(arabicFont, latinFont);
    const xml = await this.readTextPart('word/numbering.xml');
    const existingIds = Array.from(xml.matchAll(/w:numId="(\d+)"/g)).map((m) => Number.parseInt(m[1], 10));
    const nextNumId = Math.max(6, ...existingIds) + 1;
    const entry = `  <w:num w:numId="${nextNumId}"><w:abstractNumId w:val="${abstractNumId}"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>\n</w:numbering>`;
    const updated = xml.replace('</w:numbering>', entry);
    this.writeTextPart('word/numbering.xml', updated);
    return nextNumId;
  }

  /**
   * Ensures word/footnotes.xml exists with Word's RTL-fixed right-aligned separator lines.
   */
  public async ensureFootnotesPart(arabicFont: string = 'Amiri'): Promise<void> {
    if (!this.hasPart('word/footnotes.xml')) {
      const footnotesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:type="separator" w:id="-1">
    <w:p>
      <w:pPr><w:bidi/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>
      <w:r><w:rPr><w:rtl/></w:rPr><w:separator/></w:r>
    </w:p>
  </w:footnote>
  <w:footnote w:type="continuationSeparator" w:id="0">
    <w:p>
      <w:pPr><w:bidi/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>
      <w:r><w:rPr><w:rtl/></w:rPr><w:continuationSeparator/></w:r>
    </w:p>
  </w:footnote>
</w:footnotes>`;
      this.writeTextPart('word/footnotes.xml', footnotesXml);
    }
    await this.ensureContentTypeOverride('/word/footnotes.xml', CONTENT_TYPES.FOOTNOTES);
    await this.ensureDocumentRelationship(REL_TYPES.FOOTNOTES, 'footnotes.xml');

    // Make sure FootnoteReference style exists if missing
    if (this.hasPart('word/styles.xml')) {
      const stylesXml = await this.readTextPart('word/styles.xml');
      if (!stylesXml.includes('w:styleId="FootnoteReference"')) {
        const extra = `
  <w:style w:type="character" w:styleId="FootnoteReference">
    <w:name w:val="footnote reference"/>
    <w:rPr><w:rFonts w:cs="${escapeXml(arabicFont)}"/><w:vertAlign w:val="superscript"/></w:rPr>
  </w:style>`;
        this.writeTextPart('word/styles.xml', stylesXml.replace('</w:styles>', `${extra}\n</w:styles>`));
      }
    }
  }

  public async addFootnoteEntry(
    text: string,
    options: { arabicFont?: string; latinFont?: string; fontSizePt?: number; colorHex?: string; direction?: 'rtl' | 'ltr' } = {}
  ): Promise<number> {
    const arabicFont = options.arabicFont || 'Amiri';
    const latinFont = options.latinFont || 'Georgia';
    const sz = ptToHalfPt(options.fontSizePt ?? 10.5);
    const color = sanitizeHexColor(options.colorHex, '4B5563');
    const isRtl = (options.direction ?? 'rtl') === 'rtl';

    await this.ensureFootnotesPart(arabicFont);
    let footnotesXml = await this.readTextPart('word/footnotes.xml');

    const ids = Array.from(footnotesXml.matchAll(/w:id="(-?\d+)"/g)).map((m) => Number.parseInt(m[1], 10));
    const nextId = Math.max(0, ...ids) + 1;

    const pPr = isRtl
      ? '<w:pPr><w:pStyle w:val="FootnoteText"/><w:bidi/><w:spacing w:after="40" w:line="264" w:lineRule="auto"/><w:jc w:val="start"/></w:pPr>'
      : '<w:pPr><w:pStyle w:val="FootnoteText"/><w:spacing w:after="40" w:line="264" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr>';

    const rtlTag = isRtl ? '<w:rtl/>' : '';
    const langTag = isRtl ? '<w:lang w:val="en-US" w:bidi="ar-SA"/>' : '<w:lang w:val="en-US"/>';

    const entry = `
  <w:footnote w:id="${nextId}">
    <w:p>
      ${pPr}
      <w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>${rtlTag}</w:rPr><w:footnoteRef/></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="${escapeXml(latinFont)}" w:hAnsi="${escapeXml(latinFont)}" w:cs="${escapeXml(arabicFont)}"/><w:color w:val="${color}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${rtlTag}${langTag}</w:rPr><w:t xml:space="preserve"> ${escapeXml(text)}</w:t></w:r>
    </w:p>
  </w:footnote>`;

    footnotesXml = footnotesXml.replace('</w:footnotes>', `${entry}\n</w:footnotes>`);
    this.writeTextPart('word/footnotes.xml', footnotesXml);
    return nextId;
  }

  /**
   * Registers an image binary in word/media/, updates Content_Types & document.xml.rels,
   * and returns the relationship ID for <a:blip r:embed="..."/>.
   */
  public async addMediaImage(imageBuffer: Buffer, extension: string): Promise<{ rId: string; mediaTarget: string; docPrId: number }> {
    const ext = extension.toLowerCase().replace(/^\./, '');
    const mimeMap: Record<string, string> = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      bmp: 'image/bmp',
    };
    const mime = mimeMap[ext];
    if (!mime) {
      throw new OoxmlError(`Unsupported image extension '.${ext}'. Supported: png, jpg, jpeg, gif, bmp.`);
    }

    const existingMedia = this.listParts().filter((p) => p.startsWith('word/media/image'));
    const nextIdx = existingMedia.length + 1;
    const mediaTarget = `media/image${nextIdx}.${ext}`;

    this.writeBinaryPart(`word/${mediaTarget}`, imageBuffer);
    await this.ensureContentTypeDefault(ext, mime);
    const rId = await this.ensureDocumentRelationship(REL_TYPES.IMAGE, mediaTarget);

    // Ensure DrawingML namespaces exist on <w:document>
    await this.ensureDocumentNamespaces();

    return { rId, mediaTarget, docPrId: 100 + nextIdx };
  }

  public async ensureDocumentNamespaces(): Promise<void> {
    let docXml = await this.readTextPart('word/document.xml');
    const requiredNs: Array<[string, string]> = [
      ['xmlns:r', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'],
      ['xmlns:wp', 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'],
      ['xmlns:a', 'http://schemas.openxmlformats.org/drawingml/2006/main'],
      ['xmlns:pic', 'http://schemas.openxmlformats.org/drawingml/2006/picture'],
      ['xmlns:v', 'urn:schemas-microsoft-com:vml'],
      ['xmlns:o', 'urn:schemas-microsoft-com:office:office'],
    ];

    const openMatch = /<w:document\b[^>]*>/.exec(docXml);
    if (!openMatch) return;
    let openTag = openMatch[0];
    let changed = false;

    for (const [attr, uri] of requiredNs) {
      if (!openTag.includes(`${attr}=`)) {
        openTag = openTag.replace('>', ` ${attr}="${uri}">`);
        changed = true;
      }
    }

    if (changed) {
      docXml = docXml.replace(openMatch[0], openTag);
      this.writeTextPart('word/document.xml', docXml);
    }
  }

  /**
   * Appends OOXML body fragments (<w:p>, <w:tbl>, etc.) cleanly before the trailing <w:sectPr>
   * in word/document.xml, preserving 100% of existing document content!
   */
  public async appendBodyFragments(fragments: string[]): Promise<void> {
    if (fragments.length === 0) return;
    let docXml = await this.readTextPart('word/document.xml');
    const payload = fragments.join('\n');

    // Insert strictly before the final top-level <w:sectPr> if present, else before </w:body>
    const lastSectPrIndex = docXml.lastIndexOf('<w:sectPr');
    const bodyCloseIndex = docXml.lastIndexOf('</w:body>');
    if (bodyCloseIndex === -1) {
      throw new OoxmlError("Malformed 'word/document.xml': missing </w:body> closing tag.");
    }

    // Verify lastSectPr is a direct child of <w:body> (not inside a paragraph's <w:pPr>)
    let insertAt = bodyCloseIndex;
    if (lastSectPrIndex !== -1 && lastSectPrIndex < bodyCloseIndex) {
      const afterSectPr = docXml.slice(lastSectPrIndex, bodyCloseIndex);
      if (!afterSectPr.includes('</w:pPr>')) {
        insertAt = lastSectPrIndex;
      }
    }

    docXml = docXml.slice(0, insertAt) + payload + docXml.slice(insertAt);
    this.writeTextPart('word/document.xml', docXml);
  }

  /**
   * Wires header/footer XML parts properly into [Content_Types].xml, document.xml.rels, AND <w:sectPr>.
   */
  public async setHeaderFooterParts(options: {
    headerXml?: string;
    footerXml?: string;
    differentFirstPage?: boolean;
    pageBorderXml?: string;
  }): Promise<{ headerRId?: string; footerRId?: string }> {
    let headerRId: string | undefined;
    let footerRId: string | undefined;

    if (options.headerXml) {
      this.writeTextPart('word/header1.xml', options.headerXml);
      await this.ensureContentTypeOverride('/word/header1.xml', CONTENT_TYPES.HEADER);
      headerRId = await this.ensureDocumentRelationship(REL_TYPES.HEADER, 'header1.xml');
    }

    if (options.footerXml) {
      this.writeTextPart('word/footer1.xml', options.footerXml);
      await this.ensureContentTypeOverride('/word/footer1.xml', CONTENT_TYPES.FOOTER);
      footerRId = await this.ensureDocumentRelationship(REL_TYPES.FOOTER, 'footer1.xml');
    }

    await this.ensureDocumentNamespaces();
    let docXml = await this.readTextPart('word/document.xml');
    const bodyCloseIdx = docXml.lastIndexOf('</w:body>');
    if (bodyCloseIdx === -1) {
      throw new OoxmlError("Malformed 'word/document.xml': missing </w:body>.");
    }

    const lastSectPrIdx = docXml.lastIndexOf('<w:sectPr');
    let sectPrXml: string;
    let sectPrStart: number;
    let sectPrEnd: number;

    if (lastSectPrIdx !== -1 && lastSectPrIdx < bodyCloseIdx && !docXml.slice(lastSectPrIdx, bodyCloseIdx).includes('</w:pPr>')) {
      const closeTag = '</w:sectPr>';
      const closeIdx = docXml.indexOf(closeTag, lastSectPrIdx);
      sectPrStart = lastSectPrIdx;
      sectPrEnd = closeIdx + closeTag.length;
      sectPrXml = docXml.slice(sectPrStart, sectPrEnd);
    } else {
      sectPrStart = bodyCloseIdx;
      sectPrEnd = bodyCloseIdx;
      sectPrXml = buildSectPrXml({
        pageSize: 'A4',
        orientation: 'portrait',
        marginTopCm: 2.54,
        marginBottomCm: 2.54,
        marginLeftCm: 2.54,
        marginRightCm: 2.54,
      });
    }

    if (footerRId) {
      sectPrXml = sectPrXml.replace(/<w:footerReference[^>]*w:type="default"[^>]*\/>/g, '');
      sectPrXml = sectPrXml.replace(/<w:sectPr([^>]*)>/, `<w:sectPr$1><w:footerReference w:type="default" r:id="${footerRId}"/>`);
    }

    // Insert headerReference AFTER footerReference insertion so <w:headerReference> precedes <w:footerReference> per ECMA-376!
    if (headerRId) {
      sectPrXml = sectPrXml.replace(/<w:headerReference[^>]*w:type="default"[^>]*\/>/g, '');
      sectPrXml = sectPrXml.replace(/<w:sectPr([^>]*)>/, `<w:sectPr$1><w:headerReference w:type="default" r:id="${headerRId}"/>`);
    }

    if (options.differentFirstPage !== undefined) {
      sectPrXml = sectPrXml.replace(/<w:titlePg\s*\/>/g, '');
      if (options.differentFirstPage) {
        // ECMA-376 CT_SectPr order: <w:titlePg/> MUST precede <w:bidi/>!
        if (sectPrXml.includes('<w:bidi')) {
          sectPrXml = sectPrXml.replace('<w:bidi', '<w:titlePg/><w:bidi');
        } else {
          sectPrXml = sectPrXml.replace('</w:sectPr>', '<w:titlePg/></w:sectPr>');
        }
      }
    }

    if (options.pageBorderXml !== undefined) {
      sectPrXml = sectPrXml.replace(/<w:pgBorders[\s\S]*?<\/w:pgBorders>/g, '');
      if (options.pageBorderXml) {
        if (sectPrXml.includes('<w:pgMar')) {
          sectPrXml = sectPrXml.replace(/(<w:pgMar[^>]*\/>)/, `$1${options.pageBorderXml}`);
        } else {
          sectPrXml = sectPrXml.replace('</w:sectPr>', `${options.pageBorderXml}</w:sectPr>`);
        }
      }
    }

    docXml = docXml.slice(0, sectPrStart) + sectPrXml + docXml.slice(sectPrEnd);
    this.writeTextPart('word/document.xml', docXml);
    return { headerRId, footerRId };
  }

  public async save(outputPath: string): Promise<string> {
    // Re-validate all modified XML parts before persisting
    for (const part of this.modifiedXmlParts) {
      if (this.hasPart(part)) {
        const xml = await this.readTextPart(part);
        validateXmlWellFormed(xml, part);
      }
    }

    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const buffer = await this.zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    fs.writeFileSync(outputPath, buffer);
    return outputPath;
  }
}
