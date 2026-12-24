import type { PageSizeKey } from '../config/index.js';

export interface PageDimensionsDxa {
  width: number;
  height: number;
  label: string;
  mmWidth: number;
  mmHeight: number;
}

/** Exact ECMA-376 page dimensions in twips (1 inch = 1440 dxa, 1 cm = 566.9291 dxa). */
export const PAGE_SIZES_DXA: Record<PageSizeKey, PageDimensionsDxa> = {
  A4: { width: 11906, height: 16838, label: 'A4 (210 × 297 mm)', mmWidth: 210, mmHeight: 297 },
  Letter: { width: 12240, height: 15840, label: 'US Letter (215.9 × 279.4 mm)', mmWidth: 215.9, mmHeight: 279.4 },
  A3: { width: 16838, height: 23811, label: 'A3 (297 × 420 mm)', mmWidth: 297, mmHeight: 420 },
  B5: { width: 9979, height: 14175, label: 'ISO B5 (176 × 250 mm — Academic Book)', mmWidth: 176, mmHeight: 250 },
  Royal: { width: 8845, height: 13268, label: 'Royal Octavo (156 × 234 mm — Monograph)', mmWidth: 156, mmHeight: 234 },
};

export interface ArabicFontSpec {
  name: string;
  category: 'naskh' | 'classic_editorial' | 'modern_sans' | 'quranic' | 'system_safe';
  recommendedLatinPairing: string;
  recommendedLineSpacing: number;
  recommendedBodyPt: number;
  idealFor: string;
}

export const ARABIC_FONT_REGISTRY: ArabicFontSpec[] = [
  {
    name: 'Amiri',
    category: 'naskh',
    recommendedLatinPairing: 'Georgia',
    recommendedLineSpacing: 1.35,
    recommendedBodyPt: 13.5,
    idealFor: 'Formal letters, classical books, literature, editorial reports, Islamic studies',
  },
  {
    name: 'Traditional Arabic',
    category: 'classic_editorial',
    recommendedLatinPairing: 'Times New Roman',
    recommendedLineSpacing: 1.25,
    recommendedBodyPt: 15,
    idealFor: 'Academic theses, university research papers, Sharia/Fiqh papers, government circulars',
  },
  {
    name: 'Sakkal Majalla',
    category: 'classic_editorial',
    recommendedLatinPairing: 'Calibri',
    recommendedLineSpacing: 1.25,
    recommendedBodyPt: 14.5,
    idealFor: 'Editorial journals, executive summaries, ministerial memos, clean print layouts',
  },
  {
    name: 'Simplified Arabic',
    category: 'system_safe',
    recommendedLatinPairing: 'Times New Roman',
    recommendedLineSpacing: 1.25,
    recommendedBodyPt: 13.5,
    idealFor: 'Universal Windows Word compatibility, legal contracts, official correspondence',
  },
  {
    name: 'Cairo',
    category: 'modern_sans',
    recommendedLatinPairing: 'Segoe UI',
    recommendedLineSpacing: 1.3,
    recommendedBodyPt: 11.5,
    idealFor: 'Modern executive reports, dashboards, corporate proposals, policy manuals',
  },
  {
    name: 'Dubai',
    category: 'modern_sans',
    recommendedLatinPairing: 'Segoe UI',
    recommendedLineSpacing: 1.3,
    recommendedBodyPt: 11.5,
    idealFor: 'Installed-safe modern Windows/Office bilingual tech specs, Malzamas, executive summaries',
  },
  {
    name: 'IBM Plex Sans Arabic',
    category: 'modern_sans',
    recommendedLatinPairing: 'IBM Plex Sans',
    recommendedLineSpacing: 1.35,
    recommendedBodyPt: 11,
    idealFor: 'Optional external font for bilingual technical specs (fallback to Dubai/Cairo when uninstalled)',
  },
  {
    name: 'Scheherazade New',
    category: 'quranic',
    recommendedLatinPairing: 'Georgia',
    recommendedLineSpacing: 1.45,
    recommendedBodyPt: 15,
    idealFor: 'Heavily vocalized (Tashkeel) texts, Hadith collections, classical heritage editing',
  },
  {
    name: 'Calibri',
    category: 'system_safe',
    recommendedLatinPairing: 'Calibri',
    recommendedLineSpacing: 1.2,
    recommendedBodyPt: 12,
    idealFor: 'Cross-platform safe fallback when custom Arabic fonts are unavailable',
  },
];

export function ptToDxa(pt: number): number {
  return Math.round(pt * 20);
}

export function cmToDxa(cm: number): number {
  return Math.round(cm * 566.9291);
}

export function mmToDxa(mm: number): number {
  return Math.round(mm * 56.69291);
}

export function ptToHalfPt(pt: number): number {
  return Math.round(pt * 2);
}

export function pxToEmu(px: number): number {
  return Math.round(px * 9525);
}

export function lineMultiplierToTwips(multiplier: number): number {
  return Math.round(multiplier * 240);
}

export function sanitizeHexColor(hex: string | undefined, fallback: string = '1F2937'): string {
  if (!hex) return fallback;
  const cleaned = hex.trim().replace(/^#/, '').toUpperCase();
  if (/^[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^[0-9A-F]{3}$/.test(cleaned)) {
    return cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return fallback;
}

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const WESTERN_MAP: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function toEasternArabicDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)] ?? d);
}

export function toWesternArabicDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (d) => WESTERN_MAP[d] ?? d);
}

export function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

export function detectTextDirection(text: string): 'rtl' | 'ltr' {
  const arabicCount = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;
  if (arabicCount === 0 && latinCount > 0) return 'ltr';
  if (latinCount > arabicCount * 1.5 && arabicCount < 4) return 'ltr';
  return 'rtl';
}

export function isQuranOrHadithText(text: string): boolean {
  return (
    text.includes('﴿') ||
    text.includes('﴾') ||
    /(?:قال\s+تعالى|قوله\s+تعالى|عز\s+وجل|سبحانه\s+وتعالى|صلى\s+الله\s+عليه\s+وسلم|ﷺ|عليه\s+الصلاة\s+والسلام|روى\s+البخاري|روى\s+مسلم|متفق\s+عليه|حديث\s+شريف|أخرجه\s+البخاري|أخرجه\s+مسلم)/.test(
      text
    )
  );
}
