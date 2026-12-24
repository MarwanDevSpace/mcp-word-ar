import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllWordPrompts } from './prompts/index.js';
import { registerAllWordResources } from './resources/index.js';
import { registerAllWordTools } from './tools/index.js';
export const SERVER_NAME = 'mcp-word-ar';
export const SERVER_VERSION = '2.1.0';
export function createWordArServer() {
    const server = new McpServer({
        name: SERVER_NAME,
        version: SERVER_VERSION,
    }, {
        capabilities: {
            tools: {},
            resources: {},
            prompts: {},
        },
        instructions: 'mcp-word-ar v2.1.0 — Bespoke, topic-adaptive Arabic & bilingual Microsoft Word (.docx) MCP server organized into a strict 6-stage pipeline (17 tools: Plan/Inspect -> Create/Compose with 6 distinct cover architectures -> Author In-Place + built-in Python Visual Studio -> Linguistics/Templates -> OpenXML/BiDi Surgery -> Visual QA Gate). Read resource word://master/Word.md for the complete operating charter.',
    });
    registerAllWordTools(server);
    registerAllWordResources(server);
    registerAllWordPrompts(server);
    return server;
}
//# sourceMappingURL=server.js.map