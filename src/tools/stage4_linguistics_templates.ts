import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { ValidationError } from '../core/errors.js';
import { Logger } from '../core/logger.js';
import { ArabicTemplateEngine } from '../domain/template_engine.js';
import { ArabicTextRepairEngine } from '../domain/text_repair.js';
import { findAndReplaceInDocx } from '../ooxml/find_replace.js';
import { resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import { envelopeOutputSchema } from './schemas.js';

export function registerStage4Tools(server: McpServer): void {
  // 11. word_repair_arabic_text
  server.registerTool(
    'word_repair_arabic_text',
    {
      title: 'Stage 4.1 — Precision Arabic & Bilingual Text Linguistics Repair',
      description:
        '[STAGE 4: LINGUISTICS] Repairs Arabic and mixed Arabic/English text either in-memory (`text`) OR directly across all runs inside an existing `.docx` (`filePath`). Localizes Arabic punctuation (`,` → `،`, `;` → `؛`, `?` → `؟`, `...` → `…`) while protecting URLs, emails, decimals, and code; fixes bracket/punctuation spacing; optionally converts quotes to Arabic guillemets (`«...»`); optionally injects Unicode BiDi isolates (LRI/PDI) around embedded Latin phrases; standardizes Eastern (`٠-٩`) or Western (`0-9`) numerals; strips tatweel; and safely normalizes Yeh while protecting common Alef Maqsura words (`على`, `إلى`, `مستشفى`, etc.).',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        text: z.string().optional().describe('Raw text string to repair in-memory (mutually exclusive with filePath).'),
        filePath: z.string().optional().describe('Optional .docx file path to repair text runs across document.xml.'),
        outputPath: z.string().optional().describe('Optional output .docx path when filePath is provided (defaults to in-place).'),
        fixArabicPunctuation: z.boolean().optional().default(true).describe('Localize Latin , ; ? to Arabic ، ؛ ؟ in Arabic context.'),
        fixPunctuationSpacing: z.boolean().optional().default(true).describe('Remove stray spaces before punctuation and fix bracket spacing.'),
        convertQuotesToGuillemets: z.boolean().optional().default(false).describe('Convert "..." around Arabic text to «...».'),
        injectBidiIsolates: z.boolean().optional().default(false).describe('Wrap inline Latin phrases inside Arabic sentences with Unicode LRI/PDI isolates.'),
        standardizeDigits: z.enum(['eastern', 'western', 'none']).optional().default('none'),
        trimExtraSpaces: z.boolean().optional().default(true),
        removeKashida: z.boolean().optional().default(false),
        normalizeAlef: z.boolean().optional().default(false).describe('Caution: normalizes أ/إ/آ -> ا (avoid on formal/Quranic prose).'),
        normalizeYeh: z.boolean().optional().default(false).describe('Normalizes ى -> ي while protecting common Alef Maqsura words.'),
        forceAllYeh: z.boolean().optional().default(false).describe('Bypass Alef Maqsura protection when normalizeYeh is true.'),
      },
      outputSchema: envelopeOutputSchema(z.record(z.string(), z.unknown())),
    },
    async (args) => {
      try {
        if (!args.text && !args.filePath) {
          throw new ValidationError("Either 'text' (in-memory) or 'filePath' (.docx mode) must be provided.");
        }

        const repairOpts = {
          fixArabicPunctuation: args.fixArabicPunctuation,
          fixPunctuationSpacing: args.fixPunctuationSpacing,
          convertQuotesToGuillemets: args.convertQuotesToGuillemets,
          injectBidiIsolates: args.injectBidiIsolates,
          standardizeDigits: args.standardizeDigits,
          trimExtraSpaces: args.trimExtraSpaces,
          removeKashida: args.removeKashida,
          normalizeAlef: args.normalizeAlef,
          normalizeYeh: args.normalizeYeh,
          forceAllYeh: args.forceAllYeh,
        };

        if (args.filePath) {
          const resolvedIn = resolveWorkspacePath(args.filePath);
          const resolvedOut = args.outputPath ? resolveWorkspacePath(args.outputPath) : resolvedIn;
          Logger.info(`Stage 4.1 word_repair_arabic_text (DOCX mode): ${resolvedIn}`);
          const res = await ArabicTextRepairEngine.repairDocxFile(resolvedIn, repairOpts, resolvedOut);
          return toMcpToolResult(
            createSuccessEnvelope(
              `Repaired ${res.runsModified}/${res.runsProcessed} text runs in '${args.filePath}'.`,
              res as unknown as Record<string, unknown>,
              {
                warnings: res.warnings,
                artifacts: [{ label: 'Repaired DOCX', uri: toFileUri(res.outputPath) }],
              }
            )
          );
        }

        Logger.info(`Stage 4.1 word_repair_arabic_text (in-memory, len=${args.text!.length})`);
        const res = ArabicTextRepairEngine.repair(args.text!, repairOpts);
        return toMcpToolResult(
          createSuccessEnvelope(
            `Arabic text repair complete (${res.transformationsApplied.length} transformation(s) applied).`,
            res as unknown as Record<string, unknown>,
            { warnings: res.warnings }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_repair_arabic_text failed'));
      }
    }
  );

  // 12. word_find_replace
  server.registerTool(
    'word_find_replace',
    {
      title: 'Stage 4.2 — Split-Run-Aware Find & Replace Across DOCX',
      description:
        '[STAGE 4: LINGUISTICS & EDITING] Performs split-run-aware text replacement across `word/document.xml` (and optionally headers, footers, and footnotes) in ANY .docx file. Solves Word\'s fragmented `<w:t>` runs (`<w:t>مر</w:t><w:t>حباً</w:t>`) by reconstructing paragraph text before matching and preserving original run formatting (`<w:rPr>`), with automatic XML validation. WHEN TO USE: Updating names, dates, clauses, terminology, or typos in existing Word documents without breaking formatting.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to target .docx file.'),
        find: z.string().min(1).describe('Exact text string or regex pattern to locate.'),
        replace: z.string().describe('Replacement text.'),
        useRegex: z.boolean().optional().default(false).describe('Interpret `find` as a ReDoS-checked regular expression.'),
        caseSensitive: z.boolean().optional().default(true),
        includeHeadersFooters: z.boolean().optional().default(true),
        includeFootnotes: z.boolean().optional().default(true),
        outputPath: z.string().optional().describe('Optional destination .docx path (modifies in-place if omitted).'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          inputPath: z.string(),
          outputPath: z.string(),
          totalReplacements: z.number(),
          partsModified: z.array(z.object({ part: z.string(), replacements: z.number() })),
        })
      ),
    },
    async (args) => {
      try {
        const resolvedIn = resolveWorkspacePath(args.filePath);
        const resolvedOut = args.outputPath ? resolveWorkspacePath(args.outputPath) : undefined;
        Logger.info(`Stage 4.2 word_find_replace: "${args.find}" -> "${args.replace}" in ${resolvedIn}`);
        const res = await findAndReplaceInDocx(resolvedIn, {
          find: args.find,
          replace: args.replace,
          useRegex: args.useRegex,
          caseSensitive: args.caseSensitive,
          includeHeadersFooters: args.includeHeadersFooters,
          includeFootnotes: args.includeFootnotes,
          outputPath: resolvedOut,
        });

        return toMcpToolResult(
          createSuccessEnvelope(
            `Applied ${res.totalReplacements} replacement(s) across ${res.partsModified.length} XML part(s).`,
            res as unknown as Record<string, unknown>,
            {
              artifacts: [{ label: 'Updated DOCX', uri: toFileUri(res.outputPath) }],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_find_replace failed'));
      }
    }
  );

  // 13. word_fill_template
  server.registerTool(
    'word_fill_template',
    {
      title: 'Stage 4.3 — Populate DOCX Template with Structured Data',
      description:
        '[STAGE 4: TEMPLATES] Populates a pre-designed `.docx` template containing `{tag}`, `{#items}...{/items}`, or `{#condition}...{/condition}` placeholders using JSON data, writing cleanly to `outputPath` without mutating `templatePath`. Features safe null handling (never prints "undefined"), automatic parent directory creation, optional Arabic punctuation/numeral repair on injected values, and optional post-fill BiDi enforcement.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        templatePath: z.string().min(1).describe('Path to source .docx template file.'),
        data: z.record(z.string(), z.unknown()).describe('JSON object mapping template placeholders to values/arrays.'),
        outputPath: z.string().min(1).describe('Output .docx path (created/overwritten cleanly).'),
        repairArabicValues: z.boolean().optional().default(true).describe('Run Arabic punctuation/spacing repair on string values before injection.'),
        enforceBidiAfterFill: z.boolean().optional().default(false).describe('Run ECMA-376 BiDi pass on the filled output document.'),
        nullFallback: z.string().optional().default('').describe('Fallback string for undefined template tags (default empty string).'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          templatePath: z.string(),
          outputPath: z.string(),
          injectedKeys: z.array(z.string()),
          repairedArabicValues: z.boolean(),
          bidiEnforced: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolvedTpl = resolveWorkspacePath(args.templatePath);
        const resolvedOut = resolveWorkspacePath(args.outputPath);
        Logger.info(`Stage 4.3 word_fill_template: ${resolvedTpl} -> ${resolvedOut}`);

        const res = await ArabicTemplateEngine.fillTemplate(resolvedTpl, args.data, resolvedOut, {
          repairArabicValues: args.repairArabicValues,
          enforceBidiAfterFill: args.enforceBidiAfterFill,
          nullFallback: args.nullFallback,
        });

        return toMcpToolResult(
          createSuccessEnvelope(
            `Filled template '${args.templatePath}' with ${res.injectedKeys.length} key(s) into '${args.outputPath}'.`,
            res as unknown as Record<string, unknown>,
            {
              artifacts: [{ label: 'Filled DOCX', uri: toFileUri(res.outputPath) }],
              nextActions: [`Run 'word_audit_and_render' on '${args.outputPath}' to visually verify the filled output.`],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_fill_template failed'));
      }
    }
  );
}
