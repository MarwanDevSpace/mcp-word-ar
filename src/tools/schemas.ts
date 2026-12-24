import { z } from 'zod';

export const themeIdSchema = z
  .enum([
    'editorial_classic',
    'academic_islamic',
    'modern_executive',
    'royal_diwani',
    'legal_formal',
    'bilingual_tech',
    'malzama_modern',
    'journal_springer_ar',
    'consulting_mckinsey',
    'heritage_manuscript',
  ])
  .describe('Publication design theme ID (10 WCAG-verified themes).');

export const tableStyleVariantSchema = z
  .enum(['executive_filled', 'academic_booktabs', 'minimal_borderless', 'striped_grid'])
  .describe('Table visual aesthetic: executive_filled (shaded header + horizontal rules), academic_booktabs (zero vertical lines, Springer/IEEE style), minimal_borderless, or striped_grid.');

export const paletteOverrideSchema = z
  .object({
    primary: z.string().optional().describe('6-char hex primary color override (no #).'),
    accent: z.string().optional().describe('6-char hex accent color override (no #).'),
    textBody: z.string().optional().describe('6-char hex body text color override.'),
    textMuted: z.string().optional().describe('6-char hex muted text color override.'),
    surfaceLight: z.string().optional().describe('6-char hex light card/zebra tint override.'),
    surfaceVerse: z.string().optional().describe('6-char hex verse/tip tint override.'),
    borderSubtle: z.string().optional().describe('6-char hex subtle border color override.'),
  })
  .describe('Optional domain-specific hex palette override so every topic has a distinct visual identity.');

export const coverLayoutSchema = z
  .enum([
    'academic_crest',
    'editorial_hero',
    'malzama_modern',
    'tech_blueprint',
    'executive_split',
    'minimal_typographic',
  ])
  .describe('Architectural cover composition variant (eliminates repetitive generic covers).');

export const pageSizeSchema = z
  .enum(['A4', 'Letter', 'A3', 'B5', 'Royal'])
  .describe('Physical page size (A4, Letter, A3, B5 book, Royal monograph).');

export const pageBorderStyleSchema = z
  .enum(['none', 'single', 'double', 'institutional'])
  .describe('Page border framing style.');

export const pageNumberStyleSchema = z
  .enum(['arabic_of_total', 'dash_page', 'english_of_total', 'none'])
  .describe('Footer page numbering format: arabic_of_total ("صفحة X من Y"), dash_page ("- X -"), english_of_total ("Page X of Y"), or none.');

export const textRunSchema = z.object({
  text: z.string().describe('Inline run text content.'),
  fontFamily: z.string().optional().describe('Arabic/Complex-Script font family override.'),
  latinFontFamily: z.string().optional().describe('Latin font family override.'),
  fontSizePt: z.number().positive().max(144).optional().describe('Font size in points.'),
  colorHex: z.string().optional().describe('6-char hex color without #.'),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  underline: z.boolean().optional(),
  highlightHex: z.string().optional().describe('Optional background shading hex.'),
  direction: z.enum(['rtl', 'ltr']).optional().describe('Run direction override for mixed bilingual text.'),
  footnoteRefId: z.number().int().positive().optional().describe('Footnote ID to attach at end of this run.'),
});

export const coverPageSchema = z.object({
  layout: coverLayoutSchema.optional().default('editorial_hero'),
  institution: z.string().optional().describe('Top institution / ministry / university line.'),
  eyebrow: z.string().optional().describe('Category eyebrow label above main title.'),
  badgeText: z.string().optional().describe('Optional compact badge/pill label (e.g. "CS-402", "v2.1 SPEC", "بحث محكّم").'),
  title: z.string().min(1).describe('Main cover title.'),
  subtitle: z.string().optional().describe('Cover subtitle or descriptive tagline.'),
  author: z.string().optional().describe('Author / researcher / preparing team.'),
  organization: z.string().optional().describe('Department or organization name.'),
  date: z.string().optional().describe('Publication date string (Hijri and/or Gregorian).'),
  referenceNumber: z.string().optional().describe('Official reference or document control number.'),
  coverImagePath: z.string().optional().describe('Optional path (inside workspace, ideally assets/) to bespoke Python cover_banner or Nano Banana editorial artwork PNG/JPG.'),
  coverImageWidthPx: z.number().positive().max(650).optional().describe('Optional cover artwork display width in px (auto-scaled to preserve aspect ratio).'),
  highlights: z.array(z.string()).max(5).optional().describe('Optional 2–4 concise cover highlights, objectives, or executive takeaways.'),
  metadata: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional()
    .describe('Additional labeled metadata lines on the cover card.'),
  direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
});

export const tableColumnSchema = z.object({
  header: z.string().describe('Column header label.'),
  widthPercent: z.number().positive().max(100).optional().describe('Relative width percentage.'),
  alignment: z.enum(['start', 'right', 'left', 'center']).optional().describe('Cell alignment for this column.'),
});

export const tableRowSchema = z.object({
  cells: z.array(z.string()).describe('Cell strings matching column order.'),
  backgroundColor: z.string().optional().describe('Optional row highlight hex color without #.'),
  bold: z.boolean().optional().describe('Render entire row in bold (e.g. totals row).'),
});

export const composableBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('heading'),
    text: z.string().min(1),
    level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]).default(1),
    direction: z.enum(['rtl', 'ltr', 'auto']).optional().default('rtl'),
    alignment: z.enum(['start', 'right', 'left', 'center']).optional(),
    fontFamily: z.string().optional(),
    latinFontFamily: z.string().optional(),
    fontSizePt: z.number().positive().max(72).optional(),
    colorHex: z.string().optional(),
    bottomRule: z.boolean().optional().describe('Add decorative subtle accent rule underneath heading.'),
    styleVariant: z.enum(['classic', 'accent_bar', 'banner']).optional().default('classic').describe('Visual heading treatment: classic editorial, vertical accent bar, or shaded section banner.'),
    pageBreakBefore: z.boolean().optional().describe('Start this heading cleanly on a new page (ideal for Chapters).'),
  }),
  z.object({
    type: z.literal('paragraph'),
    text: z.string().optional(),
    runs: z.array(textRunSchema).optional().describe('Mixed-format inline runs (overrides text if provided).'),
    direction: z.enum(['rtl', 'ltr', 'auto']).optional().default('rtl'),
    alignment: z.enum(['start', 'right', 'left', 'center', 'justify', 'kashida']).optional(),
    fontFamily: z.string().optional(),
    latinFontFamily: z.string().optional(),
    fontSizePt: z.number().positive().max(72).optional(),
    colorHex: z.string().optional(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    lineSpacingMultiplier: z.number().min(1).max(3).optional(),
    spaceBeforePt: z.number().min(0).max(200).optional(),
    spaceAfterPt: z.number().min(0).max(200).optional(),
    firstLineIndentCm: z.number().min(0).max(5).optional(),
    keepNext: z.boolean().optional(),
    keepLines: z.boolean().optional(),
    pageBreakBefore: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('list'),
    style: z.enum(['bullet', 'decimal', 'arabic_indic', 'arabic_abjad']).default('bullet'),
    items: z
      .array(
        z.union([
          z.string(),
          z.object({
            text: z.string(),
            level: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
            boldPrefix: z.string().optional(),
          }),
        ])
      )
      .min(1),
    direction: z.enum(['rtl', 'ltr', 'auto']).optional().default('auto'),
    fontFamily: z.string().optional(),
    fontSizePt: z.number().positive().max(48).optional(),
  }),
  z.object({
    type: z.literal('table'),
    columns: z.array(tableColumnSchema).min(1),
    rows: z.array(tableRowSchema),
    isRtl: z.boolean().optional().default(true),
    caption: z.string().optional(),
    captionPosition: z.enum(['above', 'below']).optional().default('above'),
    headerFillHex: z.string().optional(),
    zebraTintHex: z.string().optional(),
    borderColorHex: z.string().optional(),
    fontFamily: z.string().optional(),
    fontSizePt: z.number().positive().max(36).optional(),
    tableStyleVariant: tableStyleVariantSchema.optional().default('executive_filled'),
  }),
  z.object({
    type: z.literal('callout'),
    variant: z.enum(['verse', 'hadith', 'summary', 'info', 'warning', 'legal_notice', 'exam_tip', 'definition']).default('info'),
    title: z.string().optional(),
    text: z.string().min(1),
    source: z.string().optional().describe('Citation / Surah & Ayah / Hadith source.'),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
    fontFamily: z.string().optional(),
    fontSizePt: z.number().positive().max(48).optional(),
  }),
  z.object({
    type: z.literal('kpiGrid'),
    items: z
      .array(
        z.object({
          value: z.string().min(1).describe('Prominent metric/stat value (e.g. "98.4%", "17", "250 ms").'),
          label: z.string().min(1).describe('Short metric label.'),
          sublabel: z.string().optional().describe('Optional context or delta note.'),
          accentHex: z.string().optional().describe('Optional card top-bar hex color.'),
        })
      )
      .min(2)
      .max(4),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('twoColumnComparison'),
    rightColumn: z.object({
      title: z.string().min(1),
      items: z.array(z.string()).min(1),
      accentHex: z.string().optional(),
    }),
    leftColumn: z.object({
      title: z.string().min(1),
      items: z.array(z.string()).min(1),
      accentHex: z.string().optional(),
    }),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('keyValueMeta'),
    items: z
      .array(
        z.object({
          label: z.string().min(1),
          value: z.string().min(1),
        })
      )
      .min(1),
    columns: z.union([z.literal(2), z.literal(4)]).optional().default(2),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
    styleVariant: z.enum(['tinted', 'minimal', 'bordered']).optional().default('tinted'),
  }),
  z.object({
    type: z.literal('timeline'),
    items: z
      .array(
        z.object({
          dateOrPhase: z.string().min(1),
          title: z.string().min(1),
          description: z.string().optional(),
          accentHex: z.string().optional(),
        })
      )
      .min(2),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('pullQuote'),
    text: z.string().min(1),
    attribution: z.string().optional(),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
    accentHex: z.string().optional(),
  }),
  z.object({
    type: z.literal('statBar'),
    items: z
      .array(
        z.object({
          label: z.string().min(1),
          valuePercent: z.number().min(0).max(100),
          valueLabel: z.string().optional(),
          colorHex: z.string().optional(),
        })
      )
      .min(1),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('checklist'),
    items: z
      .array(
        z.object({
          text: z.string().min(1),
          checked: z.boolean().optional().default(true),
          statusBadge: z.string().optional(),
          statusColorHex: z.string().optional(),
        })
      )
      .min(1),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('codeBlock'),
    code: z.string().min(1),
    language: z.string().optional(),
    title: z.string().optional(),
    themeVariant: z.enum(['light', 'dark']).optional().default('dark'),
  }),
  z.object({
    type: z.literal('multiColumnCards'),
    cards: z
      .array(
        z.object({
          title: z.string().min(1),
          body: z.string().min(1),
          badge: z.string().optional(),
          accentHex: z.string().optional(),
        })
      )
      .min(2)
      .max(3),
    direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
  }),
  z.object({
    type: z.literal('signatureBlock'),
    parties: z
      .array(
        z.object({
          role: z.string(),
          name: z.string().optional(),
          title: z.string().optional(),
          dateLabel: z.string().optional(),
        })
      )
      .min(1)
      .max(4),
    isRtl: z.boolean().optional().default(true),
  }),
  z.object({
    type: z.literal('divider'),
    colorHex: z.string().optional(),
    thicknessPt: z.number().min(0.5).max(6).optional(),
  }),
  z.object({
    type: z.literal('pageBreak'),
  }),
]);

export const artifactRefSchema = z.object({
  label: z.string(),
  uri: z.string(),
  mimeType: z.string().optional(),
});

export function envelopeOutputSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    status: z.enum(['success', 'partial', 'blocked', 'failed']),
    summary: z.string(),
    data: dataSchema.optional(),
    warnings: z.array(z.string()),
    artifacts: z.array(artifactRefSchema).optional(),
    nextActions: z.array(z.string()).optional(),
    errorCode: z.string().optional(),
  });
}
