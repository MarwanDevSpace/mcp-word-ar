import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { Logger } from '../core/logger.js';
import { planDocumentFromBrief } from '../design/archetypes.js';
import { extractDocxToMarkdown, inspectDocxFile } from '../ooxml/inspector.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import { envelopeOutputSchema, themeIdSchema } from './schemas.js';

export function registerStage1Tools(server: McpServer): void {
  // 1. word_plan_document
  server.registerTool(
    'word_plan_document',
    {
      title: 'Stage 1.1 — Plan Arabic/Bilingual Document Architecture & Design System',
      description:
        '[STAGE 1: PLAN] Read-only architectural planner. Analyzes a natural-language Arabic or bilingual document brief and returns the matched document archetype (from 9 blueprints including study_malzama), a full editorial Page Design System (7 themes + topic-specific paletteOverride), bespokeDesignDirector (coverLayout, headingVariant, Python visual recipes, and Nano Banana editorial art direction), section blueprint, OOXML BiDi compliance rules, and exact Stage 2–6 tool workflow. WHEN TO USE: Call first before composing any new publication-grade Word document to lock in unique, topic-tailored visual craft and eliminate repetitive generic layouts.',
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        brief: z.string().min(3).describe('Natural-language description of the document to design (Arabic, English, or bilingual).'),
        theme: themeIdSchema.optional(),
        archetypeId: z
          .enum([
            'academic_research',
            'study_malzama',
            'official_letter',
            'executive_report',
            'legal_contract',
            'policy_manual',
            'meeting_minutes',
            'book_monograph',
            'bilingual_proposal',
          ])
          .optional()
          .describe('Optional explicit archetype override.'),
      },
      outputSchema: envelopeOutputSchema(z.record(z.string(), z.unknown())),
    },
    async (args) => {
      try {
        Logger.info(`Stage 1.1 word_plan_document: "${args.brief.slice(0, 60)}"`);
        const plan = planDocumentFromBrief(args.brief, args.theme, args.archetypeId);
        return toMcpToolResult(
          createSuccessEnvelope(
            `Planned '${plan.matchedArchetype.nameAr}' (${plan.matchedArchetype.id}, confidence ${plan.matchedArchetype.confidenceScore}) using theme '${plan.designSystem.id}'.`,
            plan as unknown as Record<string, unknown>,
            {
              nextActions: [
                `Call 'word_compose_document' with theme '${plan.designSystem.id}' and structured coverPage/blocks to generate the complete .docx.`,
                `Follow with 'word_enforce_bidi' and 'word_audit_and_render' to visually inspect Pages/.`,
              ],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_plan_document failed'));
      }
    }
  );

  // 2. word_inspect_document
  server.registerTool(
    'word_inspect_document',
    {
      title: 'Stage 1.2 — Deep OOXML & Typography Inspection',
      description:
        '[STAGE 1: INSPECT] Read-only deep OOXML forensics for any existing .docx file. Extracts core/app metadata, exact page geometry (mm size, orientation, margins, differentFirstPage, borders), real font inventory (Complex Script w:cs, Latin w:ascii/w:hAnsi, fontTable), heading outline, table RTL/repeat/cantSplit properties, footnote & image counts, and OOXML/BiDi health diagnostics (bidi+right conflicts, headings missing keepNext, unprotected verses, broken relationships). WHEN TO USE: Always run before editing, auditing, or repairing an existing .docx. WHEN NOT TO USE: Use `word_extract_markdown` if you only need readable Markdown text.',
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file (relative to workspace or absolute inside workspace).'),
      },
      outputSchema: envelopeOutputSchema(z.record(z.string(), z.unknown())),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        Logger.info(`Stage 1.2 word_inspect_document: ${resolved}`);
        const report = await inspectDocxFile(resolved);
        const nextActions: string[] = [];
        if (
          report.ooxmlHealth.bidiRightConflicts > 0 ||
          report.ooxmlHealth.headingsMissingKeepNext > 0 ||
          report.ooxmlHealth.versesMissingKeepLines > 0
        ) {
          nextActions.push(`Run 'word_enforce_bidi' on '${args.filePath}' to repair detected BiDi/typography issues.`);
        }
        nextActions.push(`Run 'word_audit_and_render' to render pages into Pages/ and inspect layout visually.`);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Inspected '${args.filePath}': ${report.structuralSummary.nonEmptyParagraphCount} paragraphs, ${report.structuralSummary.headingCount} headings, ${report.structuralSummary.tableCount} tables, ${report.structuralSummary.footnoteCount} footnotes.`,
            report as unknown as Record<string, unknown>,
            {
              artifacts: [{ label: 'Inspected DOCX', uri: toFileUri(resolved) }],
              nextActions,
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_inspect_document failed'));
      }
    }
  );

  // 3. word_extract_markdown
  server.registerTool(
    'word_extract_markdown',
    {
      title: 'Stage 1.3 — Extract High-Fidelity Markdown from DOCX',
      description:
        '[STAGE 1: INSPECT] Read-only high-fidelity extractor converting any .docx file into clean Markdown in memory. Preserves H1–H6 headings, renders tables as GFM Markdown tables, preserves bullet/ordered lists and footnotes ([^1]), and decodes all XML entities. Zero filesystem side effects. WHEN TO USE: When reading, summarizing, proofreading, or editing the prose of an existing Word document. WHEN NOT TO USE: Use `word_inspect_document` for OOXML structure, fonts, margins, and BiDi health.',
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to existing .docx file to extract.'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          filePath: z.string(),
          markdown: z.string(),
          wordCount: z.number(),
          characterCount: z.number(),
          headingCount: z.number(),
          tableCount: z.number(),
          footnoteCount: z.number(),
        })
      ),
    },
    async (args) => {
      try {
        const resolved = resolveWorkspacePath(args.filePath);
        Logger.info(`Stage 1.3 word_extract_markdown: ${resolved}`);
        const extracted = await extractDocxToMarkdown(resolved);
        return toMcpToolResult(
          createSuccessEnvelope(
            `Extracted ${extracted.wordCount} words (${extracted.headingCount} headings, ${extracted.tableCount} tables, ${extracted.footnoteCount} footnotes) from '${args.filePath}'.`,
            { filePath: resolved, ...extracted },
            { artifacts: [{ label: 'Source DOCX', uri: toFileUri(resolved) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_extract_markdown failed'));
      }
    }
  );
}
