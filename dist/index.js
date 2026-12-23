#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { getPackageRoot } from './config/index.js';
import { Logger } from './core/logger.js';
import { createWordArServer, SERVER_NAME, SERVER_VERSION } from './server.js';
async function main() {
    const args = process.argv.slice(2);
    if (args.includes('--version') || args.includes('-v')) {
        process.stdout.write(`${SERVER_NAME} v${SERVER_VERSION}\n`);
        return;
    }
    if (args.includes('--print-charter')) {
        const charterPath = path.join(getPackageRoot(), 'Word.md');
        if (fs.existsSync(charterPath)) {
            process.stdout.write(fs.readFileSync(charterPath, 'utf8'));
            return;
        }
        process.stderr.write('Word.md charter file not found.\n');
        process.exit(1);
    }
    try {
        Logger.info(`Starting ${SERVER_NAME} v${SERVER_VERSION} on stdio...`);
        const server = createWordArServer();
        const transport = new StdioServerTransport();
        await server.connect(transport);
        Logger.info(`${SERVER_NAME} v${SERVER_VERSION} connected and ready (16 tools, 6 resources, 6 prompts).`);
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        Logger.error(`Fatal startup error: ${msg}`);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map