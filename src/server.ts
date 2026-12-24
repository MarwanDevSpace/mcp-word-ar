import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllWordPrompts } from './prompts/index.js';
import { registerAllWordResources } from './resources/index.js';
import { registerAllWordTools } from './tools/index.js';

export const SERVER_NAME = 'mcp-word-ar';
export const SERVER_VERSION = '2.3.0';

export function createWordArServer(): McpServer {
  const server = new McpServer(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
      instructions:
        'mcp-word-ar v2.3.0 — Corpus-calibrated, design-intelligent Arabic & multilingual Microsoft Word (.docx) MCP server (17 tools, 8 resources incl. word://design/corpus-benchmarks & word://linguistics/discipline-registers, 10 WCAG-hardened themes, genuine word/theme/theme1.xml, compatibilityMode="15", custom TOC1-3 styles, 4 tableStyleVariant aesthetics, dual-sided tab-stopped headers/footers, 6 cover layouts, 17 OOXML blocks, and 10 Python Visual Studio generators). Read word://master/Word.md first.',
    }
  );

  registerAllWordTools(server);
  registerAllWordResources(server);
  registerAllWordPrompts(server);

  return server;
}
