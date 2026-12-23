import { z } from 'zod';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createErrorEnvelope, createSuccessEnvelope, toMcpToolResult } from '../core/envelope.js';
import { OoxmlError, ValidationError } from '../core/errors.js';
import { Logger } from '../core/logger.js';
import { BidiOpenXmlSurgeon } from '../ooxml/bidi_surgeon.js';
import { DocxPackage } from '../ooxml/package.js';
import { validateXmlWellFormed } from '../ooxml/xml_utils.js';
import { assertSafeRegex, resolveWorkspacePath, toFileUri } from '../security/workspace.js';
import { envelopeOutputSchema, pageNumberStyleSchema, themeIdSchema } from './schemas.js';

export function registerStage5Tools(server: McpServer): void {
  // 14. word_enforce_bidi
  server.registerTool(
    'word_enforce_bidi',
    {
      title: 'Stage 5.1 — ECMA-376 Arabic BiDi & Typography Surgery',
      description:
        '[STAGE 5: OPENXML SURGERY] Performs spec-compliant ECMA-376 OpenXML BiDi and typography repair on ANY existing `.docx` while preserving `<w:p>`/`<w:r>` attributes and strict `<w:pPr>`/`<w:rPr>` child element order. Fixes heading alignment (`ecma_start`: `<w:bidi/>` + `<w:jc w:val="start"/>` + `<w:keepNext/>` so numbered/bilingual headings stay physically right without reversing punctuation; or `physical_right_legacy`), justifies Arabic body paragraphs, protects Quranic verses & Hadiths with `<w:keepLines/>`, isolates English/Latin paragraphs LTR, enforces Complex Script `w:cs`/`w:szCs`/`w:rtl`/`w:lang w:bidi="ar-SA"`, repairs RTL tables (`w:bidiVisual` + `w:cantSplit`), fixes RTL footnote separator lines, and optionally wires valid dynamic page numbering.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to target .docx file.'),
        outputPath: z.string().optional().describe('Optional destination .docx path (modifies in-place if omitted).'),
        fixHeadings: z.boolean().optional().default(true),
        headingBidiMode: z
          .enum(['ecma_start', 'physical_right_legacy'])
          .optional()
          .default('ecma_start')
          .describe('Recommended "ecma_start" keeps <w:bidi/> + <w:jc w:val="start"/> (right-aligned AND safe for numbered/bilingual headings).'),
        justifyBodyParagraphs: z.boolean().optional().default(true),
        protectVersesAndHadiths: z.boolean().optional().default(true),
        isolateEnglishParagraphs: z.boolean().optional().default(true),
        enforceComplexScriptFonts: z.boolean().optional().default(true),
        arabicFontFamily: z.string().optional().describe('Complex Script font family to enforce on Arabic runs missing w:cs.'),
        fixTablesRtl: z.boolean().optional().default(true),
        fixFootnoteSeparators: z.boolean().optional().default(true),
        injectPageNumbers: z.boolean().optional().default(false),
        pageNumberStyle: pageNumberStyleSchema.optional().default('arabic_of_total'),
        theme: themeIdSchema.optional().default('editorial_classic'),
      },
      outputSchema: envelopeOutputSchema(
        z.object({
          documentPath: z.string(),
          headingBidiMode: z.string(),
          totalParagraphsProcessed: z.number(),
          headingsFixed: z.number(),
          bodyParagraphsJustified: z.number(),
          versesProtected: z.number(),
          englishParagraphsIsolated: z.number(),
          arabicRunsFixed: z.number(),
          tablesFixed: z.number(),
          footnoteSeparatorFixed: z.boolean(),
          pageNumbersInjected: z.boolean(),
        })
      ),
    },
    async (args) => {
      try {
        const resolvedIn = resolveWorkspacePath(args.filePath);
        const resolvedOut = args.outputPath ? resolveWorkspacePath(args.outputPath) : undefined;
        Logger.info(`Stage 5.1 word_enforce_bidi: ${resolvedIn} (mode=${args.headingBidiMode})`);

        const surgeon = new BidiOpenXmlSurgeon();
        const report = await surgeon.enforce(
          resolvedIn,
          {
            fixHeadings: args.fixHeadings,
            headingBidiMode: args.headingBidiMode,
            justifyBodyParagraphs: args.justifyBodyParagraphs,
            protectVersesAndHadiths: args.protectVersesAndHadiths,
            isolateEnglishParagraphs: args.isolateEnglishParagraphs,
            enforceComplexScriptFonts: args.enforceComplexScriptFonts,
            arabicFontFamily: args.arabicFontFamily,
            fixTablesRtl: args.fixTablesRtl,
            fixFootnoteSeparators: args.fixFootnoteSeparators,
            injectPageNumbers: args.injectPageNumbers,
            pageNumberStyle: args.pageNumberStyle,
            theme: args.theme,
          },
          resolvedOut
        );

        return toMcpToolResult(
          createSuccessEnvelope(
            `BiDi & OOXML surgery complete on '${args.filePath}': ${report.headingsFixed} headings, ${report.bodyParagraphsJustified} body paragraphs, ${report.versesProtected} verses, ${report.arabicRunsFixed} Arabic runs, ${report.tablesFixed} tables.`,
            report as unknown as Record<string, unknown>,
            {
              artifacts: [{ label: 'BiDi-Verified DOCX', uri: toFileUri(report.documentPath) }],
              nextActions: [`Run Stage 6 'word_audit_and_render' on '${args.outputPath || args.filePath}' for final visual QA.`],
            }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_enforce_bidi failed'));
      }
    }
  );

  // 15. word_xml_surgery
  server.registerTool(
    'word_xml_surgery',
    {
      title: 'Stage 5.2 — Safe Low-Level OOXML Archive Inspection, Validation & Surgery',
      description:
        '[STAGE 5: OPENXML SURGERY] Unified low-level OOXML archive toolkit supporting 5 actions on any `.docx`: `list_parts` (list inner archive files), `read_part` (read raw XML such as `word/styles.xml`, `word/numbering.xml`, `word/settings.xml`), `validate_ooxml` (check well-formedness of every XML/.rels part in the archive), `replace_text` (exact string replacement), and `replace_regex` (ReDoS-guarded regex replacement). Every mutation automatically validates XML well-formedness BEFORE writing — refusing to corrupt the `.docx` archive. Supports `dryRun: true` preview.',
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false,
      },
      inputSchema: {
        filePath: z.string().min(1).describe('Path to target .docx archive.'),
        action: z.enum(['list_parts', 'read_part', 'validate_ooxml', 'replace_text', 'replace_regex']),
        partPath: z.string().optional().default('word/document.xml').describe('Inner archive XML path (e.g., word/document.xml, word/styles.xml, word/numbering.xml, word/settings.xml).'),
        search: z.string().optional().describe('Search string or regex pattern (required for replace_text / replace_regex).'),
        replacement: z.string().optional().describe('Replacement string or valid XML snippet (required for replace_text / replace_regex).'),
        outputPath: z.string().optional().describe('Optional output .docx path (modifies in-place if omitted).'),
        dryRun: z.boolean().optional().default(false).describe('If true, validate and count matches without saving changes to disk.'),
      },
      outputSchema: envelopeOutputSchema(z.record(z.string(), z.unknown())),
    },
    async (args) => {
      try {
        const resolvedIn = resolveWorkspacePath(args.filePath);
        const pkg = await DocxPackage.open(resolvedIn);
        Logger.info(`Stage 5.2 word_xml_surgery: action=${args.action} on ${resolvedIn}`);

        if (args.action === 'list_parts') {
          const parts = pkg.listParts();
          return toMcpToolResult(
            createSuccessEnvelope(`Archive '${args.filePath}' contains ${parts.length} parts.`, {
              filePath: resolvedIn,
              partCount: parts.length,
              parts,
            })
          );
        }

        if (args.action === 'read_part') {
          const content = await pkg.readTextPart(args.partPath);
          return toMcpToolResult(
            createSuccessEnvelope(`Read '${args.partPath}' (${content.length} chars).`, {
              filePath: resolvedIn,
              partPath: args.partPath,
              length: content.length,
              content,
            })
          );
        }

        if (args.action === 'validate_ooxml') {
          const xmlParts = pkg.listParts().filter((p) => p.endsWith('.xml') || p.endsWith('.rels'));
          const errors: Array<{ part: string; error: string }> = [];
          for (const part of xmlParts) {
            try {
              const xml = await pkg.readTextPart(part);
              validateXmlWellFormed(xml, part);
            } catch (e) {
              errors.push({ part, error: e instanceof Error ? e.message : String(e) });
            }
          }
          const valid = errors.length === 0;
          return toMcpToolResult(
            createSuccessEnvelope(
              valid
                ? `All ${xmlParts.length} XML/.rels parts in '${args.filePath}' are well-formed.`
                : `Found ${errors.length} malformed XML part(s) out of ${xmlParts.length}.`,
              { filePath: resolvedIn, valid, xmlPartsChecked: xmlParts.length, errors },
              { status: valid ? 'success' : 'partial' }
            )
          );
        }

        // Mutation modes: replace_text | replace_regex
        if (!args.search || args.replacement === undefined) {
          throw new ValidationError("Both 'search' and 'replacement' are required for replace_text / replace_regex.");
        }

        const originalXml = await pkg.readTextPart(args.partPath);
        let updatedXml: string;
        let matchCount = 0;

        if (args.action === 'replace_text') {
          const parts = originalXml.split(args.search);
          matchCount = parts.length - 1;
          if (matchCount === 0) {
            throw new OoxmlError(`Text '${args.search}' not found in '${args.partPath}'.`);
          }
          updatedXml = parts.join(args.replacement);
        } else {
          const regex = assertSafeRegex(args.search);
          const matches = originalXml.match(regex);
          matchCount = matches ? matches.length : 0;
          if (matchCount === 0) {
            throw new OoxmlError(`Pattern '${args.search}' matched 0 occurrences in '${args.partPath}'.`);
          }
          updatedXml = originalXml.replace(regex, args.replacement);
        }

        // Strict well-formedness safety gate BEFORE writing!
        validateXmlWellFormed(updatedXml, args.partPath);

        if (args.dryRun) {
          return toMcpToolResult(
            createSuccessEnvelope(
              `Dry-run passed: ${matchCount} match(es) in '${args.partPath}' produced valid well-formed XML (no file written).`,
              {
                filePath: resolvedIn,
                partPath: args.partPath,
                matchCount,
                dryRun: true,
                xmlValid: true,
              }
            )
          );
        }

        const resolvedOut = args.outputPath ? resolveWorkspacePath(args.outputPath) : resolvedIn;
        pkg.writeTextPart(args.partPath, updatedXml);
        await pkg.save(resolvedOut);

        return toMcpToolResult(
          createSuccessEnvelope(
            `Safely applied ${matchCount} validated XML replacement(s) in '${args.partPath}'.`,
            {
              filePath: resolvedIn,
              outputPath: resolvedOut,
              partPath: args.partPath,
              matchCount,
              dryRun: false,
              xmlValid: true,
            },
            { artifacts: [{ label: 'Surgically Modified DOCX', uri: toFileUri(resolvedOut) }] }
          )
        );
      } catch (err) {
        return toMcpToolResult(createErrorEnvelope(err, 'word_xml_surgery failed'));
      }
    }
  );
}
