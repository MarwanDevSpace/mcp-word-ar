import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { Logger } from '../core/logger.js';
import { DocumentPageAuditor } from '../domain/page_renderer.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import { envelopeOutputSchema } from './schemas.js';

export function registerStage6Tools(server: McpServer): void {
  // 16. word_audit_and_render
  server.registerTool(
    'word_audit_and_render',
    {
      title: 'Stage 6 — Visual Page Rendering (Pages/) & Real Layout Forensics Gate',
      description:
        '[STAGE 6: VISUAL QA GATE] Mandatory final verification gate before delivering any Arabic or bilingual Word document. Exports the `.docx` to PDF via Microsoft Word COM (Windows) or LibreOffice (cross-platform), rasterizes every page into high-resolution PNG images inside a clean `Pages/` subfolder (`Pages/page_01.png`, ...) via PyMuPDF / pypdfium2 / pdftoppm, analyzes actual rendered pixel ink coverage to flag near-blank trailing overflow pages, and runs a genuine OOXML structural defect audit (orphan-prone headings missing keepNext, unprotected Quranic verses/Hadiths, bidi+right conflicts, missing Complex-Script fonts/rtl, consecutive empty spacers, broken relationships). Never fabricates fake placeholder PNGs — reports `status: "partial"` honestly if no renderer is available.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to target .docx file to audit and visually render.'),
        outputFolderName: z
          .string()
          .optional()
          .default('Pages')
          .describe('Clean subfolder name beside the document to store rendered page_XX.png images (default: "Pages").'),
        dpi: z
          .number()
          .int()
          .min(72)
          .max(300)
          .optional()
          .default(150)
          .describe('PNG rendering resolution in DPI (150 for fast visual audit, 300 for print QA).'),
        renderPages: z.boolean().optional().default(true).describe('If false, runs only the fast OOXML structural audit without launching Word/LibreOffice.'),
        detectLayoutDefects: z.boolean().optional().default(true),
      },
      outputSchema: envelopeOutputSchema(z.record(z.string(), z.unknown())),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        Logger.info(`Stage 6 word_audit_and_render: ${resolved} (dpi=${args.dpi}, render=${args.renderPages})`);

        const auditor = new DocumentPageAuditor();
        const result = await auditor.auditAndRender(resolved, {
          outputFolderName: args.outputFolderName,
          dpi: args.dpi,
          renderPages: args.renderPages,
          detectLayoutDefects: args.detectLayoutDefects,
        });

        const artifacts: Array<{ label: string; uri: string; mimeType?: string }> = [];
        if (result.pdfPath) {
          artifacts.push({ label: 'Exported PDF', uri: toFileUri(result.pdfPath), mimeType: 'application/pdf' });
        }
        for (const p of result.renderedPages) {
          artifacts.push({ label: `Page ${p.pageNumber}`, uri: p.uri, mimeType: 'image/png' });
        }

        const status = args.renderPages && !result.renderedSuccessfully ? 'partial' : 'success';

        return toMcpToolResult(
          createSuccessEnvelope(
            `Audit complete (${result.renderBackend}): ${result.pageCount} page(s), Layout Integrity Score ${result.diagnostics.layoutIntegrityScore}/100 (Grade ${result.diagnostics.grade}), ${result.diagnostics.issues.length} issue(s).`,
            result as unknown as Record<string, unknown>,
            {
              status,
              warnings: result.warnings,
              artifacts,
              nextActions: result.diagnostics.recommendations,
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_audit_and_render failed'));
      }
    }
  );
}
