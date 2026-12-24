import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createWordArServer, SERVER_NAME, SERVER_VERSION } from '../../src/server.js';

const EXPECTED_TOOL_ORDER = [
  // Stage 1: Plan & Inspect
  'word_plan_document',
  'word_inspect_document',
  'word_extract_markdown',
  // Stage 2: Create & Compose
  'word_create_document',
  'word_compose_document',
  // Stage 3: Author In-Place & Python Visual Studio
  'word_append_content',
  'word_add_table',
  'word_add_image',
  'word_configure_chrome',
  'word_add_footnote',
  'word_generate_visual',
  // Stage 4: Linguistics & Templates
  'word_repair_arabic_text',
  'word_find_replace',
  'word_fill_template',
  // Stage 5: OpenXML & BiDi Surgery
  'word_enforce_bidi',
  'word_xml_surgery',
  // Stage 6: Visual QA Gate
  'word_audit_and_render',
];

describe('Contract: MCP Protocol Compliance, Resources, Prompts & dist/ Binary Smoke Test', () => {
  let client: Client;

  beforeAll(async () => {
    const server = createWordArServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);

    client = new Client({ name: 'mcp-word-ar-contract-test', version: '1.0.0' });
    await client.connect(clientTransport);
  });

  afterAll(async () => {
    await client?.close();
  });

  it('exposes exactly 17 tools in strict 6-stage order with valid MCP ToolAnnotations (*Hint) & schemas', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual(EXPECTED_TOOL_ORDER);

    for (const tool of tools) {
      expect(tool.title, `${tool.name} missing title`).toBeTruthy();
      expect(tool.description, `${tool.name} missing description`).toBeTruthy();
      expect(tool.inputSchema, `${tool.name} missing inputSchema`).toBeDefined();
      expect(tool.outputSchema, `${tool.name} missing outputSchema`).toBeDefined();
      expect(tool.annotations, `${tool.name} missing annotations`).toBeDefined();
      expect(typeof tool.annotations?.readOnlyHint).toBe('boolean');
      expect(typeof tool.annotations?.destructiveHint).toBe('boolean');
      expect(typeof tool.annotations?.idempotentHint).toBe('boolean');
      expect(typeof tool.annotations?.openWorldHint).toBe('boolean');
    }
  });

  it('returns real content (ZERO stubs) for all 8 registered MCP Resources', async () => {
    const { resources } = await client.listResources();
    expect(resources.length).toBe(8);

    const uris = resources.map((r) => r.uri);
    expect(uris).toContain('word://master/Word.md');
    expect(uris).toContain('word://workspace/documents');
    expect(uris).toContain('word://design/themes-and-palettes');
    expect(uris).toContain('word://design/archetypes');
    expect(uris).toContain('word://ooxml/arabic-bidi-spec');
    expect(uris).toContain('word://skills/catalog');
    expect(uris).toContain('word://linguistics/discipline-registers');
    expect(uris).toContain('word://design/corpus-benchmarks');

    for (const r of resources) {
      const readRes = await client.readResource({ uri: r.uri });
      const text = (readRes.contents[0] as { text?: string }).text ?? '';
      expect(text.length, `Resource ${r.uri} returned empty text`).toBeGreaterThan(50);
      expect(text).not.toContain('Sample content for');
    }

    const charterRes = await client.readResource({ uri: 'word://master/Word.md' });
    const charterText = (charterRes.contents[0] as { text?: string }).text ?? '';
    expect(charterText).toContain('word_compose_document');
    expect(charterText).toContain('word_audit_and_render');
  });

  it('returns real guided prompt messages (ZERO stubs) for all 6 registered MCP Prompts', async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.length).toBe(6);

    const pRes = await client.getPrompt({
      name: 'design_arabic_research_paper',
      arguments: {
        title: 'أثر الذكاء الاصطناعي على هندسة اللغة العربية',
        author: 'مروان عبد الحافظ',
        outputPath: 'research.docx',
      },
    });
    const promptText = (pRes.messages[0].content as { text: string }).text;
    expect(promptText).toContain('word_compose_document');
    expect(promptText).not.toContain('Execute template prompt:');
  });

  it('signals isError: true properly on security violations', async () => {
    const res = await client.callTool({
      name: 'word_inspect_document',
      arguments: { filePath: '../../../etc/passwd.docx' },
    });
    expect(res.isError).toBe(true);
    const env = res.structuredContent as { status: string; errorCode?: string };
    expect(env.status).toBe('failed');
    expect(env.errorCode).toBe('SECURITY_VIOLATION');
  });

  it('verifies compiled dist/index.js entrypoint exists and responds to --version and --print-charter', () => {
    const distEntry = path.join(process.cwd(), 'dist', 'index.js');
    expect(fs.existsSync(distEntry)).toBe(true);

    const versionOut = execFileSync(process.execPath, [distEntry, '--version'], { encoding: 'utf8' }).trim();
    expect(versionOut).toBe(`${SERVER_NAME} v${SERVER_VERSION}`);

    const charterOut = execFileSync(process.execPath, [distEntry, '--print-charter'], { encoding: 'utf8' });
    expect(charterOut).toContain('Word.md');
    expect(charterOut).toContain('word_plan_document');
  });
});
