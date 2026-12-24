import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { FileOperationError } from '../core/errors.js';
import { Logger } from '../core/logger.js';
import { hardenThemePaletteContrast } from '../design/design_intelligence.js';
import { resolveTheme } from '../design/themes.js';
import { runPythonVisualStudio } from '../domain/visual_studio.js';
import {
  buildBlockSequenceWithPackage,
  buildFooterXml,
  buildHeaderXml,
  buildImageParagraphXml,
  buildTableXml,
  readImageDimensions,
  type ComposableBlock,
} from '../ooxml/builder.js';
import { buildPageBordersXml, DocxPackage } from '../ooxml/package.js';
import { extractParagraphPlainText } from '../ooxml/xml_utils.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import {
  composableBlockSchema,
  envelopeOutputSchema,
  pageBorderStyleSchema,
  pageNumberStyleSchema,
  paletteOverrideSchema,
  tableColumnSchema,
  tableRowSchema,
  tableStyleVariantSchema,
  themeIdSchema,
} from './schemas.js';

export function registerStage3Tools(server: McpServer): void {
  // 6. word_append_content (True in-place OOXML appending — ZERO data loss!)
  server.registerTool(
    'word_append_content',
    {
      title: 'Stage 3.1 — Append Structured Content Blocks In-Place (Non-Destructive)',
      description:
        '[STAGE 3: AUTHOR IN-PLACE] Appends one or more rich content blocks (headings, paragraphs with mixed runs, true OOXML bullet/Arabic-Indic/Abjad lists, tables, callout boxes, dividers, page breaks, signature grids) directly into ANY existing .docx file on disk via OOXML DOM injection. Preserves 100% of existing document content, styles, media, footnotes, and relationships — even on external Word files or after server restarts. WHEN TO USE: When extending an existing .docx created earlier or supplied by the user. WHEN NOT TO USE: Use `word_compose_document` when authoring a brand-new document in one pass.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file to append to in-place.'),
        theme: themeIdSchema.optional().default('editorial_classic'),
        paletteOverride: paletteOverrideSchema.optional(),
        blocks: z.array(composableBlockSchema).min(1).describe('Ordered blocks to append before trailing sectPr.'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          blocksAppended: z.number(),
          blockTypes: z.array(z.string()),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const { theme, adjustments } = hardenThemePaletteContrast(resolveTheme(args.theme, args.paletteOverride));
        Logger.info(`Stage 3.1 word_append_content: ${resolved} (+${args.blocks.length} blocks)`);

        const pkg = await DocxPackage.open(resolved);
        const hasLists = args.blocks.some((b) => b.type === 'list');
        if (hasLists) {
          await pkg.ensureNumberingPart(theme.fonts.arabicBody, theme.fonts.latinBody);
        }

        const fragments = await buildBlockSequenceWithPackage(args.blocks as ComposableBlock[], theme, pkg);
        await pkg.appendBodyFragments(fragments);
        await pkg.save(resolved);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Appended ${args.blocks.length} block(s) in-place to '${args.filePath}' without altering existing content.`,
            {
              filePath: resolved,
              blocksAppended: args.blocks.length,
              blockTypes: args.blocks.map((b) => b.type),
            },
            {
              warnings: adjustments,
              artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolved) }],
              nextActions: [`Run 'word_enforce_bidi' or 'word_audit_and_render' once authoring is complete.`],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_append_content failed'));
      }
    }
  );

  // 7. word_add_table
  server.registerTool(
    'word_add_table',
    {
      title: 'Stage 3.2 — Append Publication-Grade RTL/LTR Table In-Place',
      description:
        '[STAGE 3: AUTHOR IN-PLACE] Appends a publication-grade data table to any existing .docx with `w:bidiVisual` RTL column order, repeating header row (`w:tblHeader`), unbreakable rows (`w:cantSplit`), generous cell padding (`w:tcMar`), zebra shading, optional caption tied via `keepNext`, and full Arabic Complex-Script typography. Non-destructive in-place OOXML append. WHEN TO USE: For structured data, KPI comparisons, schedules, or reference matrices.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file.'),
        columns: z.array(tableColumnSchema).min(1),
        rows: z.array(tableRowSchema),
        isRtl: z.boolean().optional().default(true),
        caption: z.string().optional().describe('Optional table caption (e.g. "جدول (١): مؤشرات الأداء").'),
        captionPosition: z.enum(['above', 'below']).optional().default('above'),
        theme: themeIdSchema.optional().default('editorial_classic'),
        headerFillHex: z.string().optional(),
        zebraTintHex: z.string().optional(),
        borderColorHex: z.string().optional(),
        fontFamily: z.string().optional(),
        fontSizePt: z.number().positive().max(36).optional(),
        tableStyleVariant: tableStyleVariantSchema.optional().default('executive_filled'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          columnCount: z.number(),
          rowCount: z.number(),
          isRtl: z.boolean(),
          hasCaption: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const theme = resolveTheme(args.theme);
        Logger.info(`Stage 3.2 word_add_table: ${resolved} (${args.columns.length}x${args.rows.length})`);

        const pkg = await DocxPackage.open(resolved);
        const xml = buildTableXml(
          {
            type: 'table',
            columns: args.columns,
            rows: args.rows,
            isRtl: args.isRtl,
            caption: args.caption,
            captionPosition: args.captionPosition,
            headerFillHex: args.headerFillHex,
            zebraTintHex: args.zebraTintHex,
            borderColorHex: args.borderColorHex,
            fontFamily: args.fontFamily,
            fontSizePt: args.fontSizePt,
            tableStyleVariant: args.tableStyleVariant,
          },
          theme
        );
        await pkg.appendBodyFragments([xml]);
        await pkg.save(resolved);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Appended ${args.columns.length}×${args.rows.length} ${args.isRtl ? 'RTL' : 'LTR'} table to '${args.filePath}'.`,
            {
              filePath: resolved,
              columnCount: args.columns.length,
              rowCount: args.rows.length,
              isRtl: args.isRtl,
              hasCaption: Boolean(args.caption),
            },
            { artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolved) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_add_table failed'));
      }
    }
  );

  // 8. word_add_image
  server.registerTool(
    'word_add_image',
    {
      title: 'Stage 3.3 — Embed Image & Caption In-Place (assets/ Workflow)',
      description:
        '[STAGE 3: AUTHOR IN-PLACE] Embeds a PNG/JPEG/GIF/BMP image (ideally stored in `assets/`) into any existing .docx with full OOXML media registration (`word/media/`, `[Content_Types].xml`, `document.xml.rels`), automatic intrinsic aspect-ratio preservation when only widthPx or heightPx is supplied, accessibility alt-text, and an optional centered caption tied to the image via `keepNext` so figure + caption never split across pages. Non-destructive in-place edit.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file.'),
        imagePath: z.string().min(1).describe('Path to raster image file (PNG, JPG, JPEG, GIF, BMP) inside workspace, preferably under assets/.'),
        widthPx: z.number().positive().max(1200).optional().describe('Target width in pixels (default 420; height auto-scaled from intrinsic aspect ratio if omitted).'),
        heightPx: z.number().positive().max(1600).optional().describe('Target height in pixels (auto-calculated from aspect ratio if omitted).'),
        align: z.enum(['right', 'center', 'left']).optional().default('center'),
        altText: z.string().optional().describe('Accessibility description for the embedded graphic.'),
        caption: z.string().optional().describe('Optional centered Arabic/English figure caption (e.g., "شكل (١): المعمارية العامة").'),
        theme: themeIdSchema.optional().default('editorial_classic'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          imagePath: z.string(),
          mediaTarget: z.string(),
          widthPx: z.number(),
          heightPx: z.number(),
          align: z.string(),
          hasCaption: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolvedDoc = resolveWorkspacePath(args.filePath);
        const resolvedImg = resolveWorkspacePath(args.imagePath);
        if (!fs.existsSync(resolvedImg)) {
          throw new FileOperationError(`Image file not found: '${resolvedImg}'`);
        }

        const theme = resolveTheme(args.theme);
        const imgBuf = fs.readFileSync(resolvedImg);
        const ext = path.extname(resolvedImg).toLowerCase().replace(/^\./, '') || 'png';
        const intrinsic = readImageDimensions(imgBuf);

        let widthPx = args.widthPx;
        let heightPx = args.heightPx;
        if (widthPx && !heightPx && intrinsic && intrinsic.width > 0) {
          heightPx = Math.max(20, Math.round((widthPx * intrinsic.height) / intrinsic.width));
        } else if (!widthPx && heightPx && intrinsic && intrinsic.height > 0) {
          widthPx = Math.max(20, Math.round((heightPx * intrinsic.width) / intrinsic.height));
        } else if (!widthPx && !heightPx) {
          widthPx = 420;
          heightPx =
            intrinsic && intrinsic.width > 0
              ? Math.max(20, Math.round((420 * intrinsic.height) / intrinsic.width))
              : 260;
        }
        widthPx = widthPx ?? 420;
        heightPx = heightPx ?? 260;

        Logger.info(`Stage 3.3 word_add_image: ${resolvedImg} -> ${resolvedDoc} (${widthPx}x${heightPx}px)`);

        const pkg = await DocxPackage.open(resolvedDoc);
        const { rId, mediaTarget, docPrId } = await pkg.addMediaImage(imgBuf, ext);
        const xml = buildImageParagraphXml({
          rId,
          docPrId,
          widthPx,
          heightPx,
          align: args.align,
          altText: args.altText,
          caption: args.caption,
          theme,
        });
        await pkg.appendBodyFragments([xml]);
        await pkg.save(resolvedDoc);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Embedded image '${args.imagePath}' (${widthPx}×${heightPx}px) into '${args.filePath}'.`,
            {
              filePath: resolvedDoc,
              imagePath: resolvedImg,
              mediaTarget,
              widthPx,
              heightPx,
              align: args.align,
              hasCaption: Boolean(args.caption),
            },
            { artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolvedDoc) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_add_image failed'));
      }
    }
  );

  // 9. word_configure_chrome
  server.registerTool(
    'word_configure_chrome',
    {
      title: 'Stage 3.4 — Configure Running Header, Footer, Page Numbers, Watermark & Borders',
      description:
        '[STAGE 3: AUTHOR IN-PLACE] Configures publication-grade page chrome on ANY existing .docx without touching body content: running header/footer properly registered in `[Content_Types].xml`, `document.xml.rels`, and `<w:sectPr>`, `differentFirstPage` (`<w:titlePg/>` so cover pages stay pristine), localized dynamic page numbering (`صفحة X من Y`, `- X -`, `Page X of Y`), subtle diagonal watermark (e.g. "مسودة" / "سري للغاية"), and page borders.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file.'),
        headerText: z.string().optional(),
        headerSecondaryText: z.string().optional().describe('Optional opposite-edge label placed via tab stop for dual-sided running headers.'),
        footerText: z.string().optional(),
        footerStyle: z.enum(['classic', 'dual_sided']).optional().default('classic'),
        pageNumberStyle: pageNumberStyleSchema.optional().default('arabic_of_total'),
        differentFirstPage: z.boolean().optional().describe('Hide header/footer on Page 1 (recommended whenever document has a Cover Page).'),
        watermarkText: z.string().optional().describe('Optional diagonal background watermark text (e.g., "مسودة" or "سري").'),
        pageBorderStyle: pageBorderStyleSchema.optional(),
        showDividers: z.boolean().optional().default(true).describe('Draw crisp hairline rule below header and above footer.'),
        isRtl: z.boolean().optional().default(true),
        theme: themeIdSchema.optional().default('editorial_classic'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          headerConfigured: z.boolean(),
          footerConfigured: z.boolean(),
          pageNumberStyle: z.string(),
          differentFirstPage: z.boolean().optional(),
          watermarkText: z.string().optional(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const theme = resolveTheme(args.theme);
        Logger.info(`Stage 3.4 word_configure_chrome: ${resolved}`);

        const pkg = await DocxPackage.open(resolved);
        const headerXml =
          args.headerText || args.headerSecondaryText || args.watermarkText
            ? buildHeaderXml({
                headerText: args.headerText,
                headerSecondaryText: args.headerSecondaryText,
                watermarkText: args.watermarkText,
                isRtl: args.isRtl,
                showDivider: args.showDividers,
                theme,
              })
            : undefined;

        const footerXml =
          args.footerText || args.pageNumberStyle !== 'none'
            ? buildFooterXml({
                footerText: args.footerText,
                footerStyle: args.footerStyle,
                pageNumberStyle: args.pageNumberStyle,
                isRtl: args.isRtl,
                showDivider: args.showDividers,
                theme,
              })
            : undefined;

        const pageBorderXml =
          args.pageBorderStyle !== undefined
            ? buildPageBordersXml({ style: args.pageBorderStyle, colorHex: theme.colors.accent }, theme.colors.accent)
            : undefined;

        await pkg.setHeaderFooterParts({
          headerXml,
          footerXml,
          differentFirstPage: args.differentFirstPage,
          pageBorderXml,
        });
        await pkg.save(resolved);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Configured page chrome on '${args.filePath}' (header=${Boolean(headerXml)}, footer=${Boolean(footerXml)}, pageNumbers=${args.pageNumberStyle}).`,
            {
              filePath: resolved,
              headerConfigured: Boolean(headerXml),
              footerConfigured: Boolean(footerXml),
              pageNumberStyle: args.pageNumberStyle,
              differentFirstPage: args.differentFirstPage,
              watermarkText: args.watermarkText,
            },
            { artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolved) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_configure_chrome failed'));
      }
    }
  );

  // 10. word_add_footnote
  server.registerTool(
    'word_add_footnote',
    {
      title: 'Stage 3.5 — Insert True OOXML Footnote with RTL Separator',
      description:
        '[STAGE 3: AUTHOR IN-PLACE] Inserts a genuine Microsoft Word footnote (`word/footnotes.xml` with Word\'s RTL right-aligned separator line fix) into any existing .docx and attaches the superscript footnote reference marker either immediately after `anchorText` in `word/document.xml` or at the end of the last non-empty body paragraph. Essential for Arabic academic papers, Islamic jurisprudence/Hadith referencing, and legal citations.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file.'),
        footnoteText: z.string().min(1).describe('Citation or explanatory footnote body text.'),
        anchorText: z.string().optional().describe('Optional exact phrase inside document.xml after which the superscript footnote reference will be inserted. If omitted, attaches to the last body paragraph.'),
        direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
        theme: themeIdSchema.optional().default('editorial_classic'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          footnoteId: z.number(),
          anchoredTo: z.string(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        const theme = resolveTheme(args.theme);
        Logger.info(`Stage 3.5 word_add_footnote: ${resolved}`);

        const pkg = await DocxPackage.open(resolved);
        const fnId = await pkg.addFootnoteEntry(args.footnoteText, {
          arabicFont: theme.fonts.arabicBody,
          latinFont: theme.fonts.latinBody,
          fontSizePt: theme.scalePt.footnote,
          colorHex: theme.colors.textMuted,
          direction: args.direction,
        });

        const rtlTag = args.direction === 'rtl' ? '<w:rtl/>' : '<w:rtl w:val="0"/>';
        const fnRefRun = `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>${rtlTag}</w:rPr><w:footnoteReference w:id="${fnId}"/></w:r>`;

        let docXml = await pkg.readTextPart('word/document.xml');
        let anchoredTo = 'last_prose_paragraph';
        const warnings: string[] = [];

        // Split-run-aware paragraph search so anchorText works even when formatted across multiple <w:r> runs
        if (args.anchorText) {
          const pRegex = /<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g;
          let matched = false;
          let m: RegExpExecArray | null;
          while ((m = pRegex.exec(docXml)) !== null) {
            const pXml = m[0];
            const plain = extractParagraphPlainText(pXml);
            if (!plain.includes(args.anchorText)) continue;

            // Find the exact run containing the end of anchorText if possible
            const anchorEndOffset = plain.indexOf(args.anchorText) + args.anchorText.length;
            let cursor = 0;
            let insertedInParagraph: string | null = null;
            const rRegex = /<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/g;
            let rm: RegExpExecArray | null;
            while ((rm = rRegex.exec(pXml)) !== null) {
              const rText = extractParagraphPlainText(`<w:p>${rm[0]}</w:p>`);
              cursor += rText.length;
              if (cursor >= anchorEndOffset) {
                const insertPos = rm.index + rm[0].length;
                insertedInParagraph = pXml.slice(0, insertPos) + fnRefRun + pXml.slice(insertPos);
                break;
              }
            }
            if (!insertedInParagraph) {
              const closeP = pXml.lastIndexOf('</w:p>');
              insertedInParagraph = pXml.slice(0, closeP) + fnRefRun + pXml.slice(closeP);
            }
            docXml = docXml.slice(0, m.index) + insertedInParagraph + docXml.slice(m.index + pXml.length);
            anchoredTo = `after "${args.anchorText}"`;
            matched = true;
            break;
          }
          if (!matched) {
            warnings.push(
              `Anchor text "${args.anchorText}" was not found; attached footnote #${fnId} to the last non-caption body paragraph instead.`
            );
          }
        }

        if (anchoredTo === 'last_prose_paragraph') {
          // Never attach fallback footnote to a Caption, image drawing, or page-break paragraph!
          const pRegex = /<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g;
          let fallbackStart = -1;
          let fallbackXml = '';
          let m: RegExpExecArray | null;
          while ((m = pRegex.exec(docXml)) !== null) {
            const pXml = m[0];
            if (/w:pStyle\s+w:val="Caption"/i.test(pXml)) continue;
            if (pXml.includes('<w:drawing') || pXml.includes('<w:br w:type="page"')) continue;
            if (extractParagraphPlainText(pXml).trim().length === 0) continue;
            fallbackStart = m.index;
            fallbackXml = pXml;
          }
          if (fallbackStart === -1) {
            throw new FileOperationError('Document has no prose paragraph to attach footnote to.');
          }
          const closeP = fallbackXml.lastIndexOf('</w:p>');
          const updated = fallbackXml.slice(0, closeP) + fnRefRun + fallbackXml.slice(closeP);
          docXml = docXml.slice(0, fallbackStart) + updated + docXml.slice(fallbackStart + fallbackXml.length);
        }

        pkg.writeTextPart('word/document.xml', docXml);
        await pkg.save(resolved);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Inserted footnote #${fnId} (${anchoredTo}) into '${args.filePath}'.`,
            {
              filePath: resolved,
              footnoteId: fnId,
              anchoredTo,
            },
            { warnings, artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolved) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_add_footnote failed'));
      }
    }
  );

  // 11. word_generate_visual (Stage 3.6 — Built-in Python Visual Studio!)
  server.registerTool(
    'word_generate_visual',
    {
      title: 'Stage 3.6 — Generate High-DPI Arabic Chart, Diagram, or Cover Banner (Python Visual Studio)',
      description:
        '[STAGE 3: VISUAL STUDIO] Generates publication-grade, properly shaped RTL Arabic (via arabic_reshaper + python-bidi) high-DPI PNG visuals directly into `assets/` using the bundled Python graphics studio (`matplotlib` + `Pillow` + `numpy`). Supports 10 visual types matched to the document\'s exact WCAG-verified theme hex palette: `bar_chart`, `line_chart`, `donut_chart`, `radar_chart`, `matrix_2x2`, `timeline_graphic`, `grouped_comparison`, `process_flow`, `architecture_diagram`, and bespoke geometric `cover_banner` (`islamic_geometric` | `tech_grid` | `executive_waves` | `academic_ribbon` | `minimal_architectural`). Optionally embeds the generated graphic straight into an existing `.docx` via `embedIntoDocx`. Zero temp files left in workspace.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        outputImagePath: z.string().min(1).describe('Output PNG path inside workspace (recommended: assets/<name>.png).'),
        visualType: z
          .enum([
            'bar_chart',
            'line_chart',
            'donut_chart',
            'radar_chart',
            'matrix_2x2',
            'timeline_graphic',
            'grouped_comparison',
            'process_flow',
            'architecture_diagram',
            'cover_banner',
          ])
          .describe('Graphic type to generate.'),
        theme: themeIdSchema.optional().default('editorial_classic'),
        paletteOverride: paletteOverrideSchema.optional(),
        direction: z.enum(['rtl', 'ltr']).optional().default('rtl'),
        title: z.string().optional(),
        subtitle: z.string().optional(),
        source: z.string().optional(),
        widthPx: z.number().int().positive().max(3200).optional(),
        heightPx: z.number().int().positive().max(2400).optional(),
        dpi: z.number().int().min(100).max(400).optional().default(220),
        motif: z
          .enum(['islamic_geometric', 'tech_grid', 'executive_waves', 'academic_ribbon', 'minimal_architectural'])
          .optional()
          .describe('Artistic geometric motif (for visualType="cover_banner").'),
        chartData: z
          .object({
            labels: z.array(z.string()).min(1),
            series: z
              .array(
                z.object({
                  name: z.string(),
                  values: z.array(z.number()),
                  colorHex: z.string().optional(),
                })
              )
              .min(1),
            orientation: z.enum(['vertical', 'horizontal']).optional().default('vertical'),
            unit: z.string().optional(),
            centerLabel: z.string().optional(),
            maxValue: z.number().positive().optional(),
          })
          .optional()
          .describe('Data payload for bar_chart, line_chart, donut_chart, or radar_chart.'),
        matrixData: z
          .object({
            xAxisLabel: z.string().min(1),
            yAxisLabel: z.string().min(1),
            quadrants: z.tuple([z.string(), z.string(), z.string(), z.string()]),
            points: z.array(
              z.object({
                label: z.string().min(1),
                x: z.number().min(0).max(100),
                y: z.number().min(0).max(100),
                colorHex: z.string().optional(),
              })
            ),
          })
          .optional()
          .describe('Data payload for visualType="matrix_2x2" ([topRight, topLeft, bottomRight, bottomLeft]).'),
        comparisonData: z
          .object({
            labels: z.array(z.string()).min(1),
            beforeName: z.string().min(1),
            afterName: z.string().min(1),
            beforeValues: z.array(z.number()),
            afterValues: z.array(z.number()),
            unit: z.string().optional(),
          })
          .optional()
          .describe('Data payload for visualType="grouped_comparison" (Before-vs-After dumbbell delta chart).'),
        steps: z
          .array(
            z.object({
              title: z.string().min(1),
              description: z.string().optional(),
              badge: z.string().optional(),
              accentHex: z.string().optional(),
            })
          )
          .min(2)
          .max(6)
          .optional()
          .describe('Ordered step cards for visualType="process_flow".'),
        layers: z
          .array(
            z.object({
              name: z.string().min(1),
              components: z.array(z.string()).min(1),
              accentHex: z.string().optional(),
            })
          )
          .min(2)
          .max(6)
          .optional()
          .describe('Stacked architectural tiers for visualType="architecture_diagram".'),
        embedIntoDocx: z
          .object({
            filePath: z.string().min(1),
            widthPx: z.number().positive().max(700).optional().default(500),
            align: z.enum(['center', 'right', 'left']).optional().default('center'),
            caption: z.string().optional(),
          })
          .optional()
          .describe('Optional target .docx to embed the generated PNG directly into with keepNext caption.'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          outputPath: z.string(),
          visualType: z.string(),
          widthPx: z.number(),
          heightPx: z.number(),
          fontUsed: z.string(),
          embeddedIntoDocx: z.string().optional(),
        })
      ),
    },
    async (args) => {
      try {
        const resolvedImg = resolveWorkspacePath(args.outputImagePath);
        const { theme } = hardenThemePaletteContrast(resolveTheme(args.theme, args.paletteOverride));
        Logger.info(`Stage 3.6 word_generate_visual: ${args.visualType} -> ${resolvedImg}`);

        const result = runPythonVisualStudio({
          visualType: args.visualType,
          outputImagePath: resolvedImg,
          theme,
          direction: args.direction,
          title: args.title,
          subtitle: args.subtitle,
          source: args.source,
          widthPx: args.widthPx,
          heightPx: args.heightPx,
          dpi: args.dpi,
          motif: args.motif,
          chartData: args.chartData,
          matrixData: args.matrixData,
          comparisonData: args.comparisonData,
          steps: args.steps,
          layers: args.layers,
        });

        let embeddedIntoDocx: string | undefined;
        const artifacts = [{ label: `Generated ${args.visualType}`, uri: toFileUri(result.outputPath), mimeType: 'image/png' }];

        if (args.embedIntoDocx) {
          const resolvedDoc = resolveWorkspacePath(args.embedIntoDocx.filePath);
          const imgBuf = fs.readFileSync(result.outputPath);
          const targetW = args.embedIntoDocx.widthPx ?? 500;
          const targetH = Math.max(40, Math.round((targetW * result.heightPx) / Math.max(1, result.widthPx)));
          const pkg = await DocxPackage.open(resolvedDoc);
          const media = await pkg.addMediaImage(imgBuf, 'png');
          const xml = buildImageParagraphXml({
            rId: media.rId,
            docPrId: media.docPrId,
            widthPx: targetW,
            heightPx: targetH,
            align: args.embedIntoDocx.align ?? 'center',
            altText: args.title || args.visualType,
            caption: args.embedIntoDocx.caption,
            theme,
          });
          await pkg.appendBodyFragments([xml]);
          await pkg.save(resolvedDoc);
          embeddedIntoDocx = resolvedDoc;
          artifacts.push({ label: 'Updated DOCX', uri: toFileUri(resolvedDoc), mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        }

        return toMcpToolResult(
          createSuccessEnvelope(
            `Generated ${args.visualType} (${result.widthPx}×${result.heightPx}px) at '${args.outputImagePath}'${embeddedIntoDocx ? ` and embedded into '${args.embedIntoDocx?.filePath}'` : ''}.`,
            {
              outputPath: result.outputPath,
              visualType: result.visualType,
              widthPx: result.widthPx,
              heightPx: result.heightPx,
              fontUsed: result.fontUsed,
              embeddedIntoDocx,
            },
            { artifacts }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_generate_visual failed'));
      }
    }
  );
}
