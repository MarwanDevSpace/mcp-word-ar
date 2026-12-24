import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllWordPrompts } from './prompts/index.js';
import { registerAllWordResources } from './resources/index.js';
import { registerAllWordTools } from './tools/index.js';

export const SERVER_NAME = 'mcp-word-ar';
export const SERVER_VERSION = '2.2.0';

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
        'mcp-word-ar v2.2.0 — Design-intelligent, discipline-aware Arabic & multilingual Microsoft Word (.docx) MCP server (17 tools, 7 resources including word://linguistics/discipline-registers, 6 cover layouts, 7 WCAG 2.1 contrast-hardened themes, 17 composable OOXML blocks, 10 Python Visual Studio chart/diagram generators, per-list startOverride restart, and disciplined Pre/Post user review protocol). Read word://master/Word.md first.',
    }
  );

  registerAllWordTools(server);
  registerAllWordResources(server);
  registerAllWordPrompts(server);

  return server;
}
