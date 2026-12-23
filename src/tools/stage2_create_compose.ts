import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { Logger } from '../core/logger.js';
import { resolveTheme } from '../design/themes.js';
import { BidiOpenXmlSurgeon } from '../ooxml/bidi_surgeon.js';
import {
  buildComposableBlockXml,
  buildCoverPageXml,
  buildFooterXml,
  buildHeaderXml,
  buildTocXml,
  type ComposableBlock,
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
  themeIdSchema,
} from './schemas.js';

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
            footerText: z.string().optional(),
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
        const theme = resolveTheme(args.theme);
        const pageSize = args.pageSize ?? theme.page.defaultSize;
        const arabicFont = args.defaultFont ?? theme.fonts.arabicBody;
        const latinFont = args.defaultLatinFont ?? theme.fonts.latinBody;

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
          marginLeftCm: args.marginLeftCm,
          marginRightCm: args.marginRightCm,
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

        const fragments: string[] = [];
        if (args.coverPage) {
          fragments.push(buildCoverPageXml(args.coverPage, theme));
        }
        if (args.includeToc) {
          fragments.push(buildTocXml(args.tocTitle, theme, args.rtlSection));
        }
        for (const block of args.blocks) {
          fragments.push(buildComposableBlockXml(block as ComposableBlock, theme));
        }
        await pkg.appendBodyFragments(fragments);

        // Configure running chrome if provided or if coverPage sets differentFirstPage
        const hf = args.headerFooter;
        const diffFirst = hf?.differentFirstPage ?? Boolean(args.coverPage);
        const pageBorderXml = args.pageBorderStyle
          ? buildPageBordersXml({ style: args.pageBorderStyle, colorHex: theme.colors.accent }, theme.colors.accent)
          : undefined;

        if (hf || diffFirst || pageBorderXml) {
          const headerXml =
            hf?.headerText || hf?.watermarkText
              ? buildHeaderXml({
                  headerText: hf.headerText,
                  watermarkText: hf.watermarkText,
                  isRtl: hf.isRtl ?? true,
                  showDivider: hf.showDividers,
                  theme,
                })
              : undefined;

          const footerXml =
            hf && (hf.footerText || hf.pageNumberStyle !== 'none')
              ? buildFooterXml({
                  footerText: hf.footerText,
                  pageNumberStyle: hf.pageNumberStyle ?? 'arabic_of_total',
                  isRtl: hf.isRtl ?? true,
                  showDivider: hf.showDividers,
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
