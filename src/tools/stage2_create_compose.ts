import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { Logger } from '../core/logger.js';
import { hardenThemePaletteContrast } from '../design/design_intelligence.js';
import { resolveTheme } from '../design/themes.js';
import { cmToDxa, PAGE_SIZES_DXA } from '../design/typography.js';
import { BidiOpenXmlSurgeon } from '../ooxml/bidi_surgeon.js';
import {
  buildBlockSequenceWithPackage,
  buildCoverPageXml,
  buildFooterXml,
  buildHeaderXml,
  buildTocXml,
  readImageDimensions,
  type ComposableBlock,
  type EmbeddedCoverImage,
} from '../ooxml/builder.js';
import { buildPageBordersXml, DocxPackage } from '../ooxml/package.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import {
  composableBlockSchema,
  coverPageSchema,
  envelopeOutputSchema,
  pageBorderStyleSchema,
  pageNumberStyleSchema,
  pageSizeSchema,
  paletteOverrideSchema,
  themeIdSchema,
} from './schemas.js';

function computeContentWidthDxa(
  pageSize: keyof typeof PAGE_SIZES_DXA,
  orientation: 'portrait' | 'landscape',
  marginLeftCm: number,
  marginRightCm: number,
  gutterCm: number = 0
): number {
  const dims = PAGE_SIZES_DXA[pageSize] ?? PAGE_SIZES_DXA.A4;
  const pageW = orientation === 'landscape' ? dims.height : dims.width;
  return Math.max(4000, pageW - cmToDxa(marginLeftCm) - cmToDxa(marginRightCm) - cmToDxa(gutterCm));
}

export function registerStage2Tools(server: McpServer): void {
  // 4. word_create_document
  server.registerTool(
    'word_create_document',
    {
      title: 'Stage 2.1 — Create Publication-Grade Arabic/Bilingual DOCX Foundation',
      description:
        '[STAGE 2: CREATE] Initializes a pristine, ECMA-376 valid .docx file on disk with real physical page geometry (A4/Letter/A3/B5/Royal, portrait/landscape, margins & binding gutter), full theme-driven styles.xml (Complex Script w:cs, w:szCs, w:lang w:bidi="ar-SA", H1–H6 outline levels & keepNext), pre-wired Arabic numbering.xml (bullets, decimal, Arabic-Indic, Abjad), optional page borders, and optional Cover Page. Overwrites `filePath` if it exists. WHEN TO USE: When building a document incrementally with Stage 3 tools (`word_append_content`, `word_add_table`, `word_add_image`). WHEN NOT TO USE: Use `word_compose_document` when you already have the full document content ready to write in one atomic pass.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Output .docx path (relative to workspace or absolute inside workspace).'),
        theme: themeIdSchema.optional().default('editorial_classic'),
        pageSize: pageSizeSchema.optional(),
        orientation: z.enum(['portrait', 'landscape']).optional().default('portrait'),
        marginTopCm: z.number().positive().max(10).optional(),
        marginBottomCm: z.number().positive().max(10).optional(),
        marginLeftCm: z.number().positive().max(10).optional(),
        marginRightCm: z.number().positive().max(10).optional(),
        gutterCm: z.number().min(0).max(5).optional().default(0).describe('Extra binding gutter margin in cm (for books/theses).'),
        defaultFont: z.string().optional().describe('Override Arabic Complex Script font family.'),
        defaultLatinFont: z.string().optional().describe('Override Latin font family.'),
        pageBorderStyle: pageBorderStyleSchema.optional(),
        title: z.string().optional(),
        author: z.string().optional(),
        subject: z.string().optional(),
        coverPage: coverPageSchema.optional().describe('Optional publication-grade Cover Page.'),
        rtlSection: z.boolean().optional().default(true),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          theme: z.string(),
          pageSize: z.string(),
          orientation: z.string(),
          arabicFont: z.string(),
          latinFont: z.string(),
          hasCoverPage: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const theme = resolveTheme(args.theme);
        const pageSize = args.pageSize ?? theme.page.defaultSize;
        const arabicFont = args.defaultFont ?? theme.fonts.arabicBody;
        const latinFont = args.defaultLatinFont ?? theme.fonts.latinBody;

        Logger.info(`Stage 2.1 word_create_document: ${resolved} (theme=${theme.id}, size=${pageSize})`);

        const pkg = await DocxPackage.createFresh({
          title: args.title ?? args.coverPage?.title,
          author: args.author ?? args.coverPage?.author,
          subject: args.subject,
          theme: theme.id,
          pageSize,
          orientation: args.orientation,
          marginTopCm: args.marginTopCm,
          marginBottomCm: args.marginBottomCm,
          marginLeftCm: args.marginLeftCm,
          marginRightCm: args.marginRightCm,
          gutterCm: args.gutterCm,
          defaultFont: arabicFont,
          defaultLatinFont: latinFont,
          pageBorderStyle: args.pageBorderStyle,
          rtlSection: args.rtlSection,
        });

        if (args.coverPage) {
          await pkg.appendBodyFragments([buildCoverPageXml(args.coverPage, theme)]);
          await pkg.setHeaderFooterParts({ differentFirstPage: true });
        }

        await pkg.save(resolved);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Created Arabic/bilingual DOCX '${args.filePath}' with theme '${theme.id}' (${pageSize} ${args.orientation}).`,
            {
              filePath: resolved,
              theme: theme.id,
              pageSize,
              orientation: args.orientation,
              arabicFont,
              latinFont,
              hasCoverPage: Boolean(args.coverPage),
            },
            {
              artifacts: [{ label: 'Created DOCX', uri: toFileUri(resolved) }],
              nextActions: [
                `Populate content with 'word_append_content', 'word_add_table', 'word_add_image', and 'word_configure_chrome'.`,
              ],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_create_document failed'));
      }
    }
  );

  // 5. word_compose_document (Flagship declarative composer)
  server.registerTool(
    'word_compose_document',
    {
      title: 'Stage 2.2 — Compose Complete Publication-Grade DOCX in One Pass',
      description:
        '[STAGE 2: COMPOSE — FLAGSHIP] Declaratively builds an entire publication-grade Arabic or bilingual Microsoft Word (.docx) document in a single atomic call: design theme, physical page geometry, optional Cover Page (with automatic differentFirstPage), optional Table of Contents, running headers/footers & watermark, rich structured blocks (headings, mixed RTL/LTR paragraphs, true OOXML bullet/Arabic-Indic/Abjad lists, repeating-header RTL tables, Quranic/Hadith/Executive callout boxes, dividers, page breaks, 2-column signature grids), optional inline footnotes (word/footnotes.xml with RTL separator), and an optional ECMA-376 BiDi verification pass. WHEN TO USE: Default primary tool for authoring any complete new document with real eloquent content. WHEN NOT TO USE: Do not use to append to an existing document (use `word_append_content` instead).',
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Output .docx path inside workspace.'),
        theme: themeIdSchema.optional().default('editorial_classic'),
        paletteOverride: paletteOverrideSchema.optional(),
        pageSize: pageSizeSchema.optional(),
        orientation: z.enum(['portrait', 'landscape']).optional().default('portrait'),
        marginTopCm: z.number().positive().max(10).optional(),
        marginBottomCm: z.number().positive().max(10).optional(),
        marginLeftCm: z.number().positive().max(10).optional(),
        marginRightCm: z.number().positive().max(10).optional(),
        gutterCm: z.number().min(0).max(5).optional().default(0),
        defaultFont: z.string().optional(),
        defaultLatinFont: z.string().optional(),
        pageBorderStyle: pageBorderStyleSchema.optional(),
        title: z.string().optional(),
        author: z.string().optional(),
        subject: z.string().optional(),
        rtlSection: z.boolean().optional().default(true),
        coverPage: coverPageSchema.optional(),
        includeToc: z.boolean().optional().default(false),
        tocTitle: z.string().optional().default('فهرس المحتويات'),
        headerFooter: z
          .object({
            headerText: z.string().optional(),
            headerSecondaryText: z.string().optional().describe('Optional opposite-edge label placed cleanly via right-aligned tab stop (dual-sided running header).'),
            footerText: z.string().optional(),
            footerStyle: z.enum(['classic', 'dual_sided']).optional().default('classic').describe('classic (centered) or dual_sided (footerText at start, page number at opposite edge).'),
            pageNumberStyle: pageNumberStyleSchema.optional().default('arabic_of_total'),
            differentFirstPage: z.boolean().optional(),
            watermarkText: z.string().optional(),
            showDividers: z.boolean().optional().default(true),
            isRtl: z.boolean().optional().default(true),
          })
          .optional(),
        blocks: z.array(composableBlockSchema).min(1).describe('Ordered sequence of document content blocks.'),
        footnotes: z
          .array(
            z.object({
              id: z.number().int().positive().describe('Footnote ID referenced by runs[].footnoteRefId.'),
              text: z.string().min(1),
              direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
            })
          )
          .optional()
          .describe('Optional footnotes definitions matching footnoteRefId values used in paragraph runs.'),
        enforceBidi: z.boolean().optional().default(true).describe('Automatically run ECMA-376 BiDi verification pass after composition.'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          theme: z.string(),
          pageSize: z.string(),
          blocksRendered: z.number(),
          footnotesCreated: z.number(),
          hasCoverPage: z.boolean(),
          hasToc: z.boolean(),
          bidiEnforced: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const rawTheme = resolveTheme(args.theme, args.paletteOverride);
        const { theme, adjustments: contrastAdjustments } = hardenThemePaletteContrast(rawTheme);
        const pageSize = args.pageSize ?? theme.page.defaultSize;
        const arabicFont = args.defaultFont ?? theme.fonts.arabicBody;
        const latinFont = args.defaultLatinFont ?? theme.fonts.latinBody;
        const marginLeftCm = args.marginLeftCm ?? theme.page.marginLeftCm;
        const marginRightCm = args.marginRightCm ?? theme.page.marginRightCm;
        const contentWidthDxa = computeContentWidthDxa(pageSize, args.orientation, marginLeftCm, marginRightCm, args.gutterCm);

        Logger.info(`Stage 2.2 word_compose_document: ${resolved} (${args.blocks.length} blocks, theme=${theme.id})`);

        const pkg = await DocxPackage.createFresh({
          title: args.title ?? args.coverPage?.title,
          author: args.author ?? args.coverPage?.author,
          subject: args.subject,
          theme: theme.id,
          pageSize,
          orientation: args.orientation,
          marginTopCm: args.marginTopCm,
          marginBottomCm: args.marginBottomCm,
          marginLeftCm,
          marginRightCm,
          gutterCm: args.gutterCm,
          defaultFont: arabicFont,
          defaultLatinFont: latinFont,
          pageBorderStyle: args.pageBorderStyle,
          rtlSection: args.rtlSection,
        });

        // Register footnotes first if provided
        let footnotesCreated = 0;
        if (args.footnotes && args.footnotes.length > 0) {
          for (const fn of args.footnotes) {
            await pkg.addFootnoteEntry(fn.text, {
              arabicFont,
              latinFont,
              fontSizePt: theme.scalePt.footnote,
              colorHex: theme.colors.textMuted,
              direction: fn.direction,
            });
            footnotesCreated++;
          }
        }

        // Optional bespoke cover artwork embedding (Python cover_banner or Nano Banana PNG/JPG)
        let coverImage: EmbeddedCoverImage | undefined;
        const warnings: string[] = [...contrastAdjustments];
        if (args.coverPage?.coverImagePath) {
          const resolvedCoverImg = resolveWorkspacePath(args.coverPage.coverImagePath);
          if (fs.existsSync(resolvedCoverImg)) {
            const imgBuf = fs.readFileSync(resolvedCoverImg);
            const ext = path.extname(resolvedCoverImg).toLowerCase().replace(/^\./, '') || 'png';
            const intrinsic = readImageDimensions(imgBuf);
            const targetW = args.coverPage.coverImageWidthPx ?? 560;
            const targetH =
              intrinsic && intrinsic.width > 0
                ? Math.max(40, Math.round((targetW * intrinsic.height) / intrinsic.width))
                : 200;
            const media = await pkg.addMediaImage(imgBuf, ext);
            coverImage = {
              rId: media.rId,
              docPrId: media.docPrId,
              widthPx: targetW,
              heightPx: targetH,
              altText: args.coverPage.title,
            };
          } else {
            warnings.push(`Cover image not found: '${args.coverPage.coverImagePath}'. Rendered cover without artwork.`);
          }
        }

        const fragments: string[] = [];
        if (args.coverPage) {
          fragments.push(buildCoverPageXml(args.coverPage, theme, coverImage, contentWidthDxa));
        }
        if (args.includeToc) {
          fragments.push(buildTocXml(args.tocTitle, theme, args.rtlSection));
        }
        fragments.push(...(await buildBlockSequenceWithPackage(args.blocks as ComposableBlock[], theme, pkg, contentWidthDxa)));
        await pkg.appendBodyFragments(fragments);

        // Configure running chrome if provided or if coverPage sets differentFirstPage
        const hf = args.headerFooter;
        const diffFirst = hf?.differentFirstPage ?? Boolean(args.coverPage);
        const pageBorderXml = args.pageBorderStyle
          ? buildPageBordersXml({ style: args.pageBorderStyle, colorHex: theme.colors.accent }, theme.colors.accent)
          : undefined;

        if (hf || diffFirst || pageBorderXml) {
          const headerXml =
            hf?.headerText || hf?.headerSecondaryText || hf?.watermarkText
              ? buildHeaderXml({
                  headerText: hf.headerText,
                  headerSecondaryText: hf.headerSecondaryText,
                  watermarkText: hf.watermarkText,
                  isRtl: hf.isRtl ?? true,
                  showDivider: hf.showDividers,
                  contentWidthDxa,
                  theme,
                })
              : undefined;

          const footerXml =
            hf && (hf.footerText || hf.pageNumberStyle !== 'none')
              ? buildFooterXml({
                  footerText: hf.footerText,
                  footerStyle: hf.footerStyle ?? 'classic',
                  pageNumberStyle: hf.pageNumberStyle ?? 'arabic_of_total',
                  isRtl: hf.isRtl ?? true,
                  showDivider: hf.showDividers,
                  contentWidthDxa,
                  theme,
                })
              : undefined;

          await pkg.setHeaderFooterParts({
            headerXml,
            footerXml,
            differentFirstPage: diffFirst,
            pageBorderXml,
          });
        }

        await pkg.save(resolved);

        let bidiEnforced = false;
        if (args.enforceBidi) {
          const surgeon = new BidiOpenXmlSurgeon();
          await surgeon.enforce(resolved, {
            fixHeadings: true,
            headingBidiMode: 'ecma_start',
            justifyBodyParagraphs: false, // preserve explicit per-block alignment from composer
            protectVersesAndHadiths: true,
            isolateEnglishParagraphs: true,
            enforceComplexScriptFonts: true,
            arabicFontFamily: arabicFont,
            fixTablesRtl: true,
            fixFootnoteSeparators: true,
            injectPageNumbers: false,
            theme: theme.id,
          });
          bidiEnforced = true;
        }

        return toMcpToolResult(
          createSuccessEnvelope(
            `Composed complete DOCX '${args.filePath}' (${args.blocks.length} blocks, theme '${theme.id}', BiDi verified).`,
            {
              filePath: resolved,
              theme: theme.id,
              pageSize,
              blocksRendered: args.blocks.length,
              footnotesCreated,
              hasCoverPage: Boolean(args.coverPage),
              hasToc: Boolean(args.includeToc),
              bidiEnforced,
            },
            {
              warnings,
              artifacts: [{ label: 'Composed DOCX', uri: toFileUri(resolved) }],
              nextActions: [
                `Optional: embed images from assets/ via 'word_add_image' or insert footnotes via 'word_add_footnote'.`,
                `MANDATORY QA GATE: Call 'word_audit_and_render' on '${args.filePath}' to render Pages/ and verify visual layout.`,
              ],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_compose_document failed'));
      }
    }
  );
}
