/**
 * Empirical Design Benchmarks Distilled from 178 Real-World Word Reference Assets:
 *  - 116 validated .docx / .dotx templates from GitHub & open-source libraries
 *  - 40 official local Microsoft Office .thmx themes
 *  - 22 markdown design notes from 6 top open-source Arabic Word skill repositories
 *
 * Raw downloaded corpus remains locally in `Bench/reference_corpus/` (untracked in git).
 */
export const CORPUS_BENCHMARKS = {
  summary: {
    validatedDocxDotxAnalyzed: 116,
    officialOfficeThemesParsed: 40,
    arabicSkillNotesAudited: 22,
    totalReferenceAssets: 178,
    categories: {
      english_resumes_templates: 51,
      english_business_reports: 29,
      english_academic: 26,
      arabic_docs: 7,
      bilingual_docs: 3,
    },
    pageSizeDistribution: { A4: 87, Letter: 29 },
  },
  featureAdoptionPercent: {
    hasTheme1Xml: 94.8,
    hasFooter: 65.5,
    hasFootnotes: 57.8,
    hasHeader: 52.6,
    hasTocStyles: 6.0, // Rare in amateur docs, present in ALL top-craft (84/100) templates!
    hasDualTabHeader: 0.9,
  },
  empiricalTypography: {
    medianStyleSizesPt: {
      title: 26.0,
      heading1: 18.0,
      heading2: 14.0,
      heading3: 12.0,
      normalLatin: 10.5,
      caption: 10.0,
      footnoteText: 10.0,
    },
    medianH1ToBodyRatio: 1.19,
    medianLineSpacingMultiplier: 1.5,
    medianMarginsCm: {
      arabicBilingual: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 },
      english: { top: 2.5, bottom: 2.5, left: 3.0, right: 3.0 },
    },
    dominantWordCompatMode: '15', // 67/102 documents (Word 2013–365 modern layout engine)
  },
  officialOfficeThemePalettes: [
    { name: 'Office Theme (2024–2026)', majorLatin: 'Aptos Display', minorLatin: 'Aptos', accent1: '156082' },
    { name: 'Slice', majorLatin: 'Century Gothic', minorLatin: 'Century Gothic', accent1: '052F61' },
    { name: 'Gallery', majorLatin: 'Gill Sans MT', minorLatin: 'Gill Sans MT', accent1: 'B71E42' },
    { name: 'Ion Boardroom', majorLatin: 'Century Gothic', minorLatin: 'Century Gothic', accent1: 'B31166' },
    { name: 'Facet', majorLatin: 'Trebuchet MS', minorLatin: 'Trebuchet MS', accent1: '90C226' },
    { name: 'Wisp', majorLatin: 'Century Gothic', minorLatin: 'Century Gothic', accent1: 'A53010' },
  ],
  tablePatternsObserved: {
    totalTablesInspected: 81,
    filledShadedHeader: 38,
    fullGrid: 33,
    repeatingTblHeader: 24,
    cantSplitRows: 16,
    booktabsHorizontalOnly: 2,
    recommendation:
      'Use academic_booktabs (zero vertical lines) for scholarly journals & monographs; executive_filled for reports/Malzamas; striped_grid for formal legal schedules.',
  },
  arabicSkillsConsensus: {
    reposAudited: [
      'ibadwi/arabic-rtl-fixer-ai-skill',
      'iiAMMAR11/saffaf',
      'Bannovich/arabic-word-production',
      'muhmoosa/claude-arabic-docs',
      'asadeisa/arabic-office-skills',
      'Darhous/arabic-legal-research-skill',
    ],
    sharedEngineeringInvariants: [
      'Always declare <w:bidi/> + <w:jc w:val="start"/> for Arabic headings (never bidi+right).',
      'Always emit w:rFonts/@w:cs, w:szCs, w:bCs, and <w:rtl/> on Arabic runs.',
      'Always apply <w:bidiVisual/> on RTL tables and w:tblHeader + w:cantSplit.',
      'Embed compatibilityMode="15" in word/settings.xml and a real word/theme/theme1.xml.',
      'Define explicit TOC1–TOC3 paragraph styles so generated Tables of Contents match theme typography.',
    ],
  },
  v23UpgradesDrivenByCorpus: [
    'Genuine word/theme/theme1.xml color & font scheme registered in Content_Types + rels (matching 94.8% of real Word docs).',
    'compatibilityMode="15" added to word/settings.xml (matching modern Word 2013–365 engine).',
    'Custom branded TOC1, TOC2, and TOC3 paragraph styles with dot-leader tabs.',
    '4 explicit tableStyleVariant aesthetics (executive_filled, academic_booktabs, minimal_borderless, striped_grid).',
    'Dual-sided tab-stopped running header (headerSecondaryText) and footerStyle ("classic" | "dual_sided").',
    '3 new WCAG-hardened corpus-inspired themes: journal_springer_ar, consulting_mckinsey, heritage_manuscript.',
  ],
} as const;
