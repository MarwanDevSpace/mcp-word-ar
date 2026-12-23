import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { FileOperationError } from '../core/errors.js';
import { Logger } from '../core/logger.js';
import { resolveTheme } from '../design/themes.js';
import {
  buildComposableBlockXml,
  buildFooterXml,
  buildHeaderXml,
  buildImageParagraphXml,
  buildTableXml,
  readImageDimensions,
  type ComposableBlock,
} from '../ooxml/builder.js';
import { buildPageBordersXml, DocxPackage } from '../ooxml/package.js';
import { escapeXml } from '../ooxml/xml_utils.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import {
  composableBlockSchema,
  envelopeOutputSchema,
  pageBorderStyleSchema,
  pageNumberStyleSchema,
  tableColumnSchema,
  tableRowSchema,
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
        const theme = resolveTheme(args.theme);
        Logger.info(`Stage 3.1 word_append_content: ${resolved} (+${args.blocks.length} blocks)`);

        const pkg = await DocxPackage.open(resolved);
        const hasLists = args.blocks.some((b) => b.type === 'list');
        if (hasLists) {
          await pkg.ensureNumberingPart(theme.fonts.arabicBody);
        }

        const fragments = args.blocks.map((b) => buildComposableBlockXml(b as ComposableBlock, theme));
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
        footerText: z.string().optional(),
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
          args.headerText || args.watermarkText
            ? buildHeaderXml({
                headerText: args.headerText,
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

        const rtlTag = args.direction === 'rtl' ? '<w:rtl/>' : '';
        const fnRefRun = `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>${rtlTag}</w:rPr><w:footnoteReference w:id="${fnId}"/></w:r>`;

        let docXml = await pkg.readTextPart('word/document.xml');
        let anchoredTo = 'last_paragraph';

        if (args.anchorText) {
          const escapedAnchor = escapeXml(args.anchorText);
          const idx = docXml.indexOf(escapedAnchor);
          if (idx !== -1) {
            const closeRunIdx = docXml.indexOf('</w:r>', idx);
            if (closeRunIdx !== -1) {
              docXml = docXml.slice(0, closeRunIdx + 6) + fnRefRun + docXml.slice(closeRunIdx + 6);
              anchoredTo = `after "${args.anchorText}"`;
            }
          }
        }

        if (anchoredTo === 'last_paragraph') {
          const lastPClose = docXml.lastIndexOf('</w:p>');
          if (lastPClose === -1) {
            throw new FileOperationError('Document has no paragraph to attach footnote to.');
          }
          docXml = docXml.slice(0, lastPClose) + fnRefRun + docXml.slice(lastPClose);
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
            { artifacts: [{ label: 'Updated DOCX', uri: toFileUri(resolved) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_add_footnote failed'));
      }
    }
  );
}
