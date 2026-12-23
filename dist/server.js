import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllWordPrompts } from './prompts/index.js';
import { registerAllWordResources } from './resources/index.js';
import { registerAllWordTools } from './tools/index.js';
export const SERVER_NAME = 'mcp-word-ar';
export const SERVER_VERSION = '2.0.0';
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
        instructions: 'mcp-word-ar v2.0.0 — Publication-grade Arabic & bilingual Microsoft Word (.docx) MCP server organized into a strict 6-stage pipeline (Plan/Inspect -> Create/Compose -> Author In-Place -> Linguistics/Templates -> OpenXML/BiDi Surgery -> Visual QA Gate). Read resource word://master/Word.md for the complete operating charter.',
    });
    registerAllWordTools(server);
    registerAllWordResources(server);
    registerAllWordPrompts(server);
    return server;
}
//# sourceMappingURL=server.js.map