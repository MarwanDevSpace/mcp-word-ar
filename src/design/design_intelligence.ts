import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { type PageDesignTheme } from './themes.js';
import { sanitizeHexColor } from './typography.js';

export function hexToRgb(hex: string): [number, number, number] {
  const h = sanitizeHexColor(hex, '1F2937');
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return [clamp(r), clamp(g), clamp(b)].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function sRgbChannelToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Exact WCAG 2.1 relative luminance for a 6-digit hex color. */
export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * sRgbChannelToLinear(r) + 0.7152 * sRgbChannelToLinear(g) + 0.0722 * sRgbChannelToLinear(b);
}

/** Exact WCAG 2.1 contrast ratio (1.0 to 21.0), rounded to 2 decimals. */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Iteratively darkens (against light background) or lightens (against dark background)
 * a foreground hex color until it achieves at least `minRatio` WCAG contrast.
 */
export function ensureContrast(
  fgHex: string,
  bgHex: string,
  minRatio: number
): { color: string; adjusted: boolean; ratio: number } {
  const cleanFg = sanitizeHexColor(fgHex, '1F2937');
  const cleanBg = sanitizeHexColor(bgHex, 'FFFFFF');
  const initialRatio = getContrastRatio(cleanFg, cleanBg);
  if (initialRatio >= minRatio) {
    return { color: cleanFg, adjusted: false, ratio: initialRatio };
  }

  const bgLum = getRelativeLuminance(cleanBg);
  const darken = bgLum >= 0.45;
  let [r, g, b] = hexToRgb(cleanFg);

  for (let i = 0; i < 40; i++) {
    if (darken) {
      r *= 0.88;
      g *= 0.88;
      b *= 0.88;
    } else {
      r = r + (255 - r) * 0.14;
      g = g + (255 - g) * 0.14;
      b = b + (255 - b) * 0.14;
    }
    const candidate = rgbToHex(r, g, b);
    const ratio = getContrastRatio(candidate, cleanBg);
    if (ratio >= minRatio) {
      return { color: candidate, adjusted: true, ratio };
    }
  }

  const fallback = darken ? '111827' : 'FFFFFF';
  return { color: fallback, adjusted: true, ratio: getContrastRatio(fallback, cleanBg) };
}

export interface ContrastAuditReport {
  bodyOnWhite: number;
  primaryOnWhite: number;
  accentOnWhite: number;
  whiteOnPrimary: number;
  whiteOnAccent: number;
  bodyOnSurfaceLight: number;
  passesWcagAA: boolean;
  passesWcagAAA: boolean;
  warnings: string[];
}

export function auditThemeContrast(theme: PageDesignTheme): ContrastAuditReport {
  const bodyOnWhite = getContrastRatio(theme.colors.textBody, 'FFFFFF');
  const primaryOnWhite = getContrastRatio(theme.colors.primary, 'FFFFFF');
  const accentOnWhite = getContrastRatio(theme.colors.accent, 'FFFFFF');
  const whiteOnPrimary = getContrastRatio('FFFFFF', theme.colors.primary);
  const whiteOnAccent = getContrastRatio('FFFFFF', theme.colors.accent);
  const bodyOnSurfaceLight = getContrastRatio(theme.colors.textBody, theme.colors.surfaceLight);

  const warnings: string[] = [];
  if (bodyOnWhite < 7.0) {
    warnings.push(`Body text contrast on white is ${bodyOnWhite}:1 (recommended >= 7.0:1 WCAG AAA for comfortable print reading).`);
  }
  if (primaryOnWhite < 4.5) {
    warnings.push(`Primary heading/color contrast on white is ${primaryOnWhite}:1 (below WCAG AA 4.5:1).`);
  }
  if (whiteOnPrimary < 4.5) {
    warnings.push(`White text on primary banner/table header is ${whiteOnPrimary}:1 (below WCAG AA 4.5:1).`);
  }
  if (whiteOnAccent < 3.0) {
    warnings.push(`White text on accent badge/card header is ${whiteOnAccent}:1 (consider darkening accent color).`);
  }
  if (bodyOnSurfaceLight < 4.5) {
    warnings.push(`Body text on surfaceLight (${theme.colors.surfaceLight}) is ${bodyOnSurfaceLight}:1 (below WCAG AA 4.5:1).`);
  }

  return {
    bodyOnWhite,
    primaryOnWhite,
    accentOnWhite,
    whiteOnPrimary,
    whiteOnAccent,
    bodyOnSurfaceLight,
    passesWcagAA:
      bodyOnWhite >= 4.5 &&
      primaryOnWhite >= 4.5 &&
      whiteOnPrimary >= 4.5 &&
      bodyOnSurfaceLight >= 4.5,
    passesWcagAAA: bodyOnWhite >= 7.0,
    warnings,
  };
}

/**
 * Automatically hardens any theme (especially user-supplied paletteOverrides)
 * so body text stays >= 7.0:1 on white, primary headers/banners stay >= 4.5:1 with white text,
 * and accent badges keep crisp readability.
 */
export function hardenThemePaletteContrast(theme: PageDesignTheme): {
  theme: PageDesignTheme;
  audit: ContrastAuditReport;
  adjustments: string[];
} {
  const adjustments: string[] = [];
  let primary = sanitizeHexColor(theme.colors.primary, '1B365D');
  let accent = sanitizeHexColor(theme.colors.accent, '8C6D46');
  let textBody = sanitizeHexColor(theme.colors.textBody, '1F2937');

  const bodyCheck = ensureContrast(textBody, 'FFFFFF', 7.0);
  if (bodyCheck.adjusted) {
    adjustments.push(`Darkened textBody #${textBody} -> #${bodyCheck.color} (${bodyCheck.ratio}:1 on white).`);
    textBody = bodyCheck.color;
  }

  const primCheck = ensureContrast(primary, 'FFFFFF', 4.5);
  if (primCheck.adjusted) {
    adjustments.push(`Darkened primary #${primary} -> #${primCheck.color} (${primCheck.ratio}:1 for headings & white table-header text).`);
    primary = primCheck.color;
  }

  // Ensure body text stays >= 4.5:1 on surfaceLight as well
  const surfCheck = ensureContrast(textBody, theme.colors.surfaceLight, 4.5);
  if (surfCheck.adjusted) {
    adjustments.push(`Darkened textBody #${textBody} -> #${surfCheck.color} (${surfCheck.ratio}:1 on surfaceLight #${theme.colors.surfaceLight}).`);
    textBody = surfCheck.color;
  }

  // Keep accent readable for headings/borders and badges (>= 3.5:1 on white)
  const accCheck = ensureContrast(accent, 'FFFFFF', 3.5);
  if (accCheck.adjusted) {
    adjustments.push(`Darkened accent #${accent} -> #${accCheck.color} (${accCheck.ratio}:1 on white).`);
    accent = accCheck.color;
  }

  const hardened: PageDesignTheme = {
    ...theme,
    colors: {
      ...theme.colors,
      primary,
      accent,
      textBody,
    },
  };

  return {
    theme: hardened,
    audit: auditThemeContrast(hardened),
    adjustments,
  };
}

let cachedFontFiles: Set<string> | null = null;

/** Scans host OS font directories once and caches lowercase font filenames. */
export function detectInstalledFontFiles(): Set<string> {
  if (cachedFontFiles) return cachedFontFiles;
  const files = new Set<string>();
  const dirs: string[] = [];

  if (process.platform === 'win32') {
    dirs.push(path.join(process.env.WINDIR || 'C:\\Windows', 'Fonts'));
    if (process.env.LOCALAPPDATA) {
      dirs.push(path.join(process.env.LOCALAPPDATA, 'Microsoft', 'Windows', 'Fonts'));
    }
  } else if (process.platform === 'darwin') {
    dirs.push('/System/Library/Fonts', '/Library/Fonts', path.join(os.homedir(), 'Library', 'Fonts'));
  } else {
    dirs.push('/usr/share/fonts', '/usr/local/share/fonts', path.join(os.homedir(), '.local', 'share', 'fonts'));
  }

  const walk = (dir: string, depth: number) => {
    if (depth > 3 || !fs.existsSync(dir)) return;
    try {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          walk(path.join(dir, entry.name), depth + 1);
        } else if (/\.(ttf|otf|ttc)$/i.test(entry.name)) {
          files.add(entry.name.toLowerCase());
        }
      }
    } catch {
      // Ignore unreadable system directories
    }
  };

  for (const d of dirs) walk(d, 0);
  cachedFontFiles = files;
  return files;
}

const FONT_FILE_HINTS: Record<string, { patterns: string[]; fallback: string }> = {
  amiri: { patterns: ['amiri'], fallback: 'Traditional Arabic' },
  cairo: { patterns: ['cairo'], fallback: 'Dubai' },
  dubai: { patterns: ['dubai'], fallback: 'Tahoma' },
  'traditional arabic': { patterns: ['trado', 'traditionalarabic', 'traditional'], fallback: 'Simplified Arabic' },
  'simplified arabic': { patterns: ['simpo', 'simplified'], fallback: 'Arial' },
  'sakkal majalla': { patterns: ['majalla'], fallback: 'Traditional Arabic' },
  'ibm plex sans arabic': { patterns: ['ibmplexsansarabic', 'plexsansarabic'], fallback: 'Dubai' },
  'scheherazade new': { patterns: ['scheherazade'], fallback: 'Amiri' },
  georgia: { patterns: ['georgia'], fallback: 'Times New Roman' },
  'segoe ui': { patterns: ['segoeui'], fallback: 'Arial' },
  calibri: { patterns: ['calibri'], fallback: 'Arial' },
  'times new roman': { patterns: ['times'], fallback: 'Georgia' },
  consolas: { patterns: ['consola'], fallback: 'Courier New' },
  'cascadia mono': { patterns: ['cascadia'], fallback: 'Consolas' },
  tahoma: { patterns: ['tahoma'], fallback: 'Arial' },
  arial: { patterns: ['arial'], fallback: 'Tahoma' },
};

export interface FontAvailabilityResult {
  font: string;
  installed: boolean;
  fallback?: string;
}

export function checkFontAvailability(fontNames: string[]): FontAvailabilityResult[] {
  const installedFiles = detectInstalledFontFiles();
  const unique = Array.from(new Set(fontNames.filter(Boolean)));
  return unique.map((font) => {
    const key = font.trim().toLowerCase();
    const hint = FONT_FILE_HINTS[key];
    const searchPatterns = hint ? hint.patterns : [key.replace(/\s+/g, '')];
    let found = false;
    for (const f of installedFiles) {
      if (searchPatterns.some((p) => f.includes(p))) {
        found = true;
        break;
      }
    }
    return {
      font,
      installed: found,
      fallback: found ? undefined : hint?.fallback ?? 'Arial',
    };
  });
}

export interface TypographyReasoning {
  modularScaleName: string;
  arabicToLatinOpticalNote: string;
  targetWhitespacePercent: string;
  maxProseLinesBeforeVisualAnchor: string;
  colorHarmonyTheory: string;
  harmonyRationale: string;
}

export function computeTypographyReasoning(
  theme: PageDesignTheme,
  archetypeId: string,
  harmonyScheme?: string
): TypographyReasoning {
  const ratio = theme.scalePt.h1 / Math.max(8, theme.scalePt.body);
  const modularScaleName =
    ratio >= 1.5
      ? 'Perfect Fourth (1.333 / high-contrast display)'
      : ratio >= 1.35
        ? 'Major Third (1.250 / balanced editorial)'
        : 'Minor Third (1.200 / restrained formal)';

  const arFont = theme.fonts.arabicBody.toLowerCase();
  const arabicToLatinOpticalNote = arFont.includes('traditional')
    ? `Traditional Arabic has a compact x-height, so ${theme.scalePt.body}pt pairs harmoniously with ${theme.fonts.latinBody} (${Math.max(10, theme.scalePt.body - 2)}pt–${theme.scalePt.body}pt) with ${theme.rhythm.lineSpacingMultiplier}× line spacing for Tashkeel clearance.`
    : arFont.includes('amiri') || arFont.includes('majalla')
      ? `${theme.fonts.arabicBody} carries classical Naskh proportions paired with ${theme.fonts.latinBody}; ${theme.rhythm.lineSpacingMultiplier}× leading preserves ascenders/diacritics cleanly.`
      : `${theme.fonts.arabicBody} + ${theme.fonts.latinBody} share matched contemporary sans-serif proportions (~1:1 optical weight) with crisp scannability at ${theme.scalePt.body}pt.`;

  const isPrintBookOrAcademic = archetypeId === 'book_monograph' || archetypeId === 'academic_research';
  const isDenseStudyOrExec = archetypeId === 'study_malzama' || archetypeId === 'executive_report' || archetypeId === 'bilingual_proposal';

  return {
    modularScaleName,
    arabicToLatinOpticalNote,
    targetWhitespacePercent: isPrintBookOrAcademic ? '52–60%' : isDenseStudyOrExec ? '45–52%' : '50–58%',
    maxProseLinesBeforeVisualAnchor: isDenseStudyOrExec ? '6–8 lines' : '10–12 lines',
    colorHarmonyTheory: harmonyScheme ?? 'Editorial 60-30-10 Split Balance',
    harmonyRationale: `60%+ calm white space, 30% dark charcoal body ink (#${theme.colors.textBody}), and <=10% identity accents (primary #${theme.colors.primary} / accent #${theme.colors.accent}) verified against WCAG 2.1.`,
  };
}
