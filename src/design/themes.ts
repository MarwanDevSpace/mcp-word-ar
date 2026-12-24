import type { PageSizeKey } from '../config/index.js';
import { sanitizeHexColor } from './typography.js';

export type ThemeId =
  | 'editorial_classic'
  | 'academic_islamic'
  | 'modern_executive'
  | 'royal_diwani'
  | 'legal_formal'
  | 'bilingual_tech'
  | 'malzama_modern'
  | 'journal_springer_ar'
  | 'consulting_mckinsey'
  | 'heritage_manuscript';

export interface PaletteOverride {
  primary?: string;
  accent?: string;
  textBody?: string;
  textMuted?: string;
  surfaceLight?: string;
  surfaceVerse?: string;
  borderSubtle?: string;
}

export interface PageDesignTheme {
  id: ThemeId;
  nameAr: string;
  nameEn: string;
  description: string;
  fonts: {
    arabicHeading: string;
    arabicBody: string;
    latinHeading: string;
    latinBody: string;
    monospace: string;
  };
  colors: {
    primary: string;      // Headings H1/H2, table headers, cover accent
    accent: string;       // Subtle borders, callout bar, metadata highlights
    textBody: string;     // Dark charcoal body text (never harsh pure #000000 for modern polish)
    textMuted: string;    // Headers, footers, captions, footnotes
    surfaceLight: string; // Zebra row tint & subtle callout fill
    surfaceVerse: string; // Dedicated tint for Quranic/Hadith/Editorial callouts
    borderSubtle: string; // Table grid & subtle divider lines
  };
  scalePt: {
    coverTitle: number;
    coverSubtitle: number;
    h1: number;
    h2: number;
    h3: number;
    h4: number;
    body: number;
    tableHeader: number;
    tableCell: number;
    caption: number;
    footnote: number;
    headerFooter: number;
  };
  rhythm: {
    lineSpacingMultiplier: number;
    paragraphSpaceBeforePt: number;
    paragraphSpaceAfterPt: number;
    headingSpaceBeforePt: number;
    headingSpaceAfterPt: number;
    firstLineIndentCm: number;
  };
  page: {
    defaultSize: PageSizeKey;
    marginTopCm: number;
    marginBottomCm: number;
    marginLeftCm: number;
    marginRightCm: number;
    pageBorderStyle: 'none' | 'single' | 'double' | 'institutional';
  };
}

export const DESIGN_THEMES: Record<ThemeId, PageDesignTheme> = {
  editorial_classic: {
    id: 'editorial_classic',
    nameAr: 'التحريري الكلاسيكي الرصين',
    nameEn: 'Editorial Classic',
    description: 'Timeless Arabic publication aesthetic with Amiri/Georgia pairing, deep navy hierarchy, and generous margins.',
    fonts: {
      arabicHeading: 'Amiri',
      arabicBody: 'Amiri',
      latinHeading: 'Georgia',
      latinBody: 'Georgia',
      monospace: 'Consolas',
    },
    colors: {
      primary: '1B365D',
      accent: '8C6D46',
      textBody: '1F2937',
      textMuted: '5A6577',
      surfaceLight: 'F5F7FA',
      surfaceVerse: 'F8F5EE',
      borderSubtle: 'D6DCE5',
    },
    scalePt: {
      coverTitle: 28,
      coverSubtitle: 16,
      h1: 20,
      h2: 16,
      h3: 14,
      h4: 13,
      body: 13.5,
      tableHeader: 12.5,
      tableCell: 12,
      caption: 10.5,
      footnote: 10.5,
      headerFooter: 10,
    },
    rhythm: {
      lineSpacingMultiplier: 1.35,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 14,
      headingSpaceAfterPt: 6,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.5,
      marginBottomCm: 2.5,
      marginLeftCm: 2.5,
      marginRightCm: 2.8,
      pageBorderStyle: 'none',
    },
  },
  academic_islamic: {
    id: 'academic_islamic',
    nameAr: 'الأكاديمي والبحثي المحكّم',
    nameEn: 'Academic & Islamic Research',
    description: 'Peer-reviewed Arabic thesis & university research layout using Traditional Arabic, emerald-slate palette, verse framing, and formal margins.',
    fonts: {
      arabicHeading: 'Traditional Arabic',
      arabicBody: 'Traditional Arabic',
      latinHeading: 'Times New Roman',
      latinBody: 'Times New Roman',
      monospace: 'Consolas',
    },
    colors: {
      primary: '0F4C3A',
      accent: '9A7B3E',
      textBody: '1A1A1A',
      textMuted: '4B5563',
      surfaceLight: 'F2F7F5',
      surfaceVerse: 'F7F5EC',
      borderSubtle: 'CBD5D0',
    },
    scalePt: {
      coverTitle: 28,
      coverSubtitle: 18,
      h1: 22,
      h2: 18,
      h3: 16,
      h4: 15,
      body: 15,
      tableHeader: 14,
      tableCell: 13.5,
      caption: 12,
      footnote: 11.5,
      headerFooter: 11,
    },
    rhythm: {
      lineSpacingMultiplier: 1.3,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 14,
      headingSpaceAfterPt: 6,
      firstLineIndentCm: 0.6,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.5,
      marginBottomCm: 2.5,
      marginLeftCm: 2.5,
      marginRightCm: 3.0, // Binding margin on right side for RTL thesis
      pageBorderStyle: 'none',
    },
  },
  modern_executive: {
    id: 'modern_executive',
    nameAr: 'التنفيذي العصري للتقارير',
    nameEn: 'Modern Executive',
    description: 'Sharp contemporary corporate reporting using Cairo/Segoe UI, crisp executive navy + steel blue accents, and clean scannable grids.',
    fonts: {
      arabicHeading: 'Cairo',
      arabicBody: 'Cairo',
      latinHeading: 'Segoe UI',
      latinBody: 'Segoe UI',
      monospace: 'Cascadia Mono',
    },
    colors: {
      primary: '0F2C59',
      accent: '2563EB',
      textBody: '1E293B',
      textMuted: '64748B',
      surfaceLight: 'F1F5F9',
      surfaceVerse: 'EFF6FF',
      borderSubtle: 'CBD5E1',
    },
    scalePt: {
      coverTitle: 26,
      coverSubtitle: 14,
      h1: 18,
      h2: 14.5,
      h3: 12.5,
      h4: 11.5,
      body: 11.5,
      tableHeader: 11,
      tableCell: 10.5,
      caption: 9.5,
      footnote: 9.5,
      headerFooter: 9,
    },
    rhythm: {
      lineSpacingMultiplier: 1.3,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 7,
      headingSpaceBeforePt: 14,
      headingSpaceAfterPt: 5,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.2,
      marginBottomCm: 2.2,
      marginLeftCm: 2.2,
      marginRightCm: 2.2,
      pageBorderStyle: 'none',
    },
  },
  royal_diwani: {
    id: 'royal_diwani',
    nameAr: 'الديواني الرسمي للمخاطبات',
    nameEn: 'Royal Diwani & Official Correspondence',
    description: 'Dignified ministerial & official khatab style with Sakkal Majalla, deep burgundy-gold restraint, and subtle institutional framing.',
    fonts: {
      arabicHeading: 'Sakkal Majalla',
      arabicBody: 'Sakkal Majalla',
      latinHeading: 'Calibri',
      latinBody: 'Calibri',
      monospace: 'Consolas',
    },
    colors: {
      primary: '5B1A2B',
      accent: '9E7B3B',
      textBody: '1C1917',
      textMuted: '57534E',
      surfaceLight: 'FAF7F5',
      surfaceVerse: 'FBF8F1',
      borderSubtle: 'DDD4C8',
    },
    scalePt: {
      coverTitle: 26,
      coverSubtitle: 15,
      h1: 18,
      h2: 15,
      h3: 13.5,
      h4: 13,
      body: 13.5,
      tableHeader: 12.5,
      tableCell: 12,
      caption: 10.5,
      footnote: 10.5,
      headerFooter: 10,
    },
    rhythm: {
      lineSpacingMultiplier: 1.2,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 4.5,
      headingSpaceBeforePt: 10,
      headingSpaceAfterPt: 4,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.0,
      marginBottomCm: 2.0,
      marginLeftCm: 2.2,
      marginRightCm: 2.2,
      pageBorderStyle: 'institutional',
    },
  },
  legal_formal: {
    id: 'legal_formal',
    nameAr: 'القانوني والعقود الرسمية',
    nameEn: 'Legal & Contracts',
    description: 'High-contrast legal authority with Simplified Arabic/Times New Roman, charcoal monochrome discipline, and zero visual distraction.',
    fonts: {
      arabicHeading: 'Simplified Arabic',
      arabicBody: 'Simplified Arabic',
      latinHeading: 'Times New Roman',
      latinBody: 'Times New Roman',
      monospace: 'Consolas',
    },
    colors: {
      primary: '111827',
      accent: '374151',
      textBody: '111827',
      textMuted: '4B5563',
      surfaceLight: 'F3F4F6',
      surfaceVerse: 'F9FAFB',
      borderSubtle: '9CA3AF',
    },
    scalePt: {
      coverTitle: 24,
      coverSubtitle: 15,
      h1: 18,
      h2: 15,
      h3: 14,
      h4: 13.5,
      body: 13.5,
      tableHeader: 12.5,
      tableCell: 12,
      caption: 10.5,
      footnote: 10.5,
      headerFooter: 10,
    },
    rhythm: {
      lineSpacingMultiplier: 1.25,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 12,
      headingSpaceAfterPt: 4,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.54,
      marginBottomCm: 2.54,
      marginLeftCm: 2.54,
      marginRightCm: 2.54,
      pageBorderStyle: 'single',
    },
  },
  bilingual_tech: {
    id: 'bilingual_tech',
    nameAr: 'التقني ثنائي اللغة (عربي / إنجليزي)',
    nameEn: 'Bilingual Technical & Architecture',
    description: 'Harmonized Arabic + English specification style using Cairo/Dubai + Segoe UI (installed-safe across Windows/Office) with balanced optical weight and clear code/callout blocks.',
    fonts: {
      arabicHeading: 'Cairo',
      arabicBody: 'Dubai',
      latinHeading: 'Segoe UI',
      latinBody: 'Segoe UI',
      monospace: 'Cascadia Mono',
    },
    colors: {
      primary: '1E3A8A',
      accent: '0284C7',
      textBody: '0F172A',
      textMuted: '475569',
      surfaceLight: 'F1F5F9',
      surfaceVerse: 'F0F9FF',
      borderSubtle: 'CBD5E1',
    },
    scalePt: {
      coverTitle: 25,
      coverSubtitle: 14,
      h1: 18,
      h2: 14.5,
      h3: 12.5,
      h4: 11.5,
      body: 11,
      tableHeader: 10.5,
      tableCell: 10,
      caption: 9.5,
      footnote: 9,
      headerFooter: 9,
    },
    rhythm: {
      lineSpacingMultiplier: 1.35,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 14,
      headingSpaceAfterPt: 5,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.2,
      marginBottomCm: 2.2,
      marginLeftCm: 2.2,
      marginRightCm: 2.2,
      pageBorderStyle: 'none',
    },
  },
  malzama_modern: {
    id: 'malzama_modern',
    nameAr: 'الملازم الجامعية والملخصات الدراسية',
    nameEn: 'Modern University Study Guide (Malzama)',
    description: 'Scannable, vibrant university lecture handout aesthetic pairing Cairo headings + Dubai body + Segoe UI Latin with indigo/teal accents and structured study callouts.',
    fonts: {
      arabicHeading: 'Cairo',
      arabicBody: 'Dubai',
      latinHeading: 'Segoe UI',
      latinBody: 'Segoe UI',
      monospace: 'Cascadia Mono',
    },
    colors: {
      primary: '312E81',
      accent: '0D9488',
      textBody: '1E293B',
      textMuted: '475569',
      surfaceLight: 'EEF2FF',
      surfaceVerse: 'FFFBEB',
      borderSubtle: 'CBD5E1',
    },
    scalePt: {
      coverTitle: 26,
      coverSubtitle: 13.5,
      h1: 17.5,
      h2: 14.5,
      h3: 12.5,
      h4: 11.5,
      body: 11.5,
      tableHeader: 11,
      tableCell: 10.5,
      caption: 9.5,
      footnote: 9.5,
      headerFooter: 9,
    },
    rhythm: {
      lineSpacingMultiplier: 1.3,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 13,
      headingSpaceAfterPt: 5,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.0,
      marginBottomCm: 2.0,
      marginLeftCm: 2.0,
      marginRightCm: 2.0,
      pageBorderStyle: 'none',
    },
  },
  journal_springer_ar: {
    id: 'journal_springer_ar',
    nameAr: 'المجلات العلمية المحكّمة (Booktabs)',
    nameEn: 'Peer-Reviewed Journal (Springer/IEEE Inspired)',
    description: 'Corpus-distilled academic journal aesthetic pairing Amiri + Georgia with deep slate & burgundy-crimson accents, clean booktabs tables, and crisp 1.28x leading.',
    fonts: {
      arabicHeading: 'Amiri',
      arabicBody: 'Amiri',
      latinHeading: 'Georgia',
      latinBody: 'Georgia',
      monospace: 'Consolas',
    },
    colors: {
      primary: '1E293B',
      accent: '881337',
      textBody: '111827',
      textMuted: '475569',
      surfaceLight: 'F8FAFC',
      surfaceVerse: 'FFF1F2',
      borderSubtle: 'CBD5E1',
    },
    scalePt: {
      coverTitle: 25,
      coverSubtitle: 14,
      h1: 18,
      h2: 14.5,
      h3: 12.5,
      h4: 11.5,
      body: 12,
      tableHeader: 10.5,
      tableCell: 10,
      caption: 9.5,
      footnote: 9.5,
      headerFooter: 9,
    },
    rhythm: {
      lineSpacingMultiplier: 1.28,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 5.5,
      headingSpaceBeforePt: 13,
      headingSpaceAfterPt: 5,
      firstLineIndentCm: 0.45,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 2.4,
      marginBottomCm: 2.4,
      marginLeftCm: 2.2,
      marginRightCm: 2.2,
      pageBorderStyle: 'none',
    },
  },
  consulting_mckinsey: {
    id: 'consulting_mckinsey',
    nameAr: 'التقارير الاستراتيجية والاستشارات العليا',
    nameEn: 'Strategy & Executive Consulting (McKinsey Inspired)',
    description: 'Board-ready consulting report aesthetic pairing Cairo/Dubai + Segoe UI with midnight navy, crisp cobalt accents, cool-ice surfaces, and generous table real estate.',
    fonts: {
      arabicHeading: 'Cairo',
      arabicBody: 'Dubai',
      latinHeading: 'Segoe UI',
      latinBody: 'Segoe UI',
      monospace: 'Cascadia Mono',
    },
    colors: {
      primary: '0B1F3A',
      accent: '1D4ED8',
      textBody: '0F172A',
      textMuted: '475569',
      surfaceLight: 'F0F6FF',
      surfaceVerse: 'EFF6FF',
      borderSubtle: 'BFDBFE',
    },
    scalePt: {
      coverTitle: 26,
      coverSubtitle: 13.5,
      h1: 18,
      h2: 14,
      h3: 12,
      h4: 11,
      body: 10.8,
      tableHeader: 10,
      tableCell: 9.8,
      caption: 9,
      footnote: 9,
      headerFooter: 8.8,
    },
    rhythm: {
      lineSpacingMultiplier: 1.28,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 12,
      headingSpaceAfterPt: 5,
      firstLineIndentCm: 0,
    },
    page: {
      defaultSize: 'A4',
      marginTopCm: 1.9,
      marginBottomCm: 1.9,
      marginLeftCm: 1.9,
      marginRightCm: 1.9,
      pageBorderStyle: 'none',
    },
  },
  heritage_manuscript: {
    id: 'heritage_manuscript',
    nameAr: 'التحقيق التراثي والكتب الكلاسيكية',
    nameEn: 'Classical Heritage & Manuscript Editing',
    description: 'Warm archival book typography pairing Amiri + Georgia with deep espresso ink, antique gold accents, parchment tint, 3.0cm binding margin, and 1.40x Tashkeel leading.',
    fonts: {
      arabicHeading: 'Amiri',
      arabicBody: 'Amiri',
      latinHeading: 'Georgia',
      latinBody: 'Georgia',
      monospace: 'Consolas',
    },
    colors: {
      primary: '3B2314',
      accent: '8A6526',
      textBody: '1F1711',
      textMuted: '5C4A3E',
      surfaceLight: 'FBF8F1',
      surfaceVerse: 'F7F1E3',
      borderSubtle: 'DDD0BC',
    },
    scalePt: {
      coverTitle: 28,
      coverSubtitle: 16,
      h1: 20,
      h2: 16,
      h3: 14,
      h4: 13,
      body: 14,
      tableHeader: 12.5,
      tableCell: 12,
      caption: 10.5,
      footnote: 10.5,
      headerFooter: 10,
    },
    rhythm: {
      lineSpacingMultiplier: 1.4,
      paragraphSpaceBeforePt: 0,
      paragraphSpaceAfterPt: 6,
      headingSpaceBeforePt: 16,
      headingSpaceAfterPt: 6,
      firstLineIndentCm: 0.6,
    },
    page: {
      defaultSize: 'B5',
      marginTopCm: 2.4,
      marginBottomCm: 2.4,
      marginLeftCm: 2.2,
      marginRightCm: 3.0,
      pageBorderStyle: 'none',
    },
  },
};

export function applyPaletteOverride(theme: PageDesignTheme, override?: PaletteOverride): PageDesignTheme {
  if (!override) return theme;
  return {
    ...theme,
    colors: {
      primary: override.primary ? sanitizeHexColor(override.primary, theme.colors.primary) : theme.colors.primary,
      accent: override.accent ? sanitizeHexColor(override.accent, theme.colors.accent) : theme.colors.accent,
      textBody: override.textBody ? sanitizeHexColor(override.textBody, theme.colors.textBody) : theme.colors.textBody,
      textMuted: override.textMuted ? sanitizeHexColor(override.textMuted, theme.colors.textMuted) : theme.colors.textMuted,
      surfaceLight: override.surfaceLight ? sanitizeHexColor(override.surfaceLight, theme.colors.surfaceLight) : theme.colors.surfaceLight,
      surfaceVerse: override.surfaceVerse ? sanitizeHexColor(override.surfaceVerse, theme.colors.surfaceVerse) : theme.colors.surfaceVerse,
      borderSubtle: override.borderSubtle ? sanitizeHexColor(override.borderSubtle, theme.colors.borderSubtle) : theme.colors.borderSubtle,
    },
  };
}

export function resolveTheme(themeId?: string, override?: PaletteOverride): PageDesignTheme {
  const base =
    themeId && themeId in DESIGN_THEMES
      ? DESIGN_THEMES[themeId as ThemeId]
      : DESIGN_THEMES.editorial_classic;
  return applyPaletteOverride(base, override);
}

export function listThemes(): PageDesignTheme[] {
  return Object.values(DESIGN_THEMES);
}
