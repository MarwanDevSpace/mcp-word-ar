import path from 'node:path';
import { fileURLToPath } from 'node:url';
const VALID_PAGE_SIZES = new Set(['A4', 'Letter', 'A3', 'B5', 'Royal']);
const VALID_LOG_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
export function getPackageRoot() {
    const currentFile = fileURLToPath(import.meta.url);
    // Works from both src/config/index.ts and dist/config/index.js
    return path.resolve(path.dirname(currentFile), '..', '..');
}
export function getConfig() {
    const workspaceRoot = process.env.WORKSPACE_ROOT
        ? path.resolve(process.env.WORKSPACE_ROOT)
        : process.cwd();
    const rawPageSize = (process.env.DEFAULT_PAGE_SIZE || 'A4');
    const defaultPageSize = VALID_PAGE_SIZES.has(rawPageSize) ? rawPageSize : 'A4';
    const rawLogLevel = (process.env.LOG_LEVEL || 'info');
    const logLevel = VALID_LOG_LEVELS.has(rawLogLevel) ? rawLogLevel : 'info';
    const parsedMargin = process.env.DEFAULT_MARGIN_CM
        ? Number.parseFloat(process.env.DEFAULT_MARGIN_CM)
        : 2.54;
    const parsedMaxBytes = process.env.MAX_ARCHIVE_BYTES
        ? Number.parseInt(process.env.MAX_ARCHIVE_BYTES, 10)
        : 50 * 1024 * 1024;
    const parsedMaxEntries = process.env.MAX_ARCHIVE_ENTRIES
        ? Number.parseInt(process.env.MAX_ARCHIVE_ENTRIES, 10)
        : 1000;
    return {
        workspaceRoot,
        defaultFont: process.env.DEFAULT_FONT || 'Amiri',
        defaultLatinFont: process.env.DEFAULT_LATIN_FONT || 'Georgia',
        defaultTheme: process.env.DEFAULT_THEME || 'editorial_classic',
        defaultDirection: process.env.DEFAULT_DIRECTION === 'ltr' ? 'ltr' : 'rtl',
        defaultPageSize,
        defaultMarginCm: Number.isFinite(parsedMargin) && parsedMargin > 0 ? parsedMargin : 2.54,
        logLevel,
        maxArchiveBytes: Number.isFinite(parsedMaxBytes) && parsedMaxBytes > 0 ? parsedMaxBytes : 50 * 1024 * 1024,
        maxArchiveEntries: Number.isFinite(parsedMaxEntries) && parsedMaxEntries > 0 ? parsedMaxEntries : 1000,
    };
}
//# sourceMappingURL=index.js.map