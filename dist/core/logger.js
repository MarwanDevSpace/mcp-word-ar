import { getConfig } from '../config/index.js';
const LEVEL_PRIORITY = {
    debug: 1,
    info: 2,
    warn: 3,
    error: 4,
};
export class Logger {
    static shouldLog(level) {
        const currentLevel = getConfig().logLevel;
        return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[currentLevel];
    }
    static emit(level, message, meta) {
        if (!this.shouldLog(level))
            return;
        const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
        process.stderr.write(`[${level.toUpperCase()}] ${new Date().toISOString()} [mcp-word-ar] ${message}${suffix}\n`);
    }
    static debug(message, meta) {
        this.emit('debug', message, meta);
    }
    static info(message, meta) {
        this.emit('info', message, meta);
    }
    static warn(message, meta) {
        this.emit('warn', message, meta);
    }
    static error(message, meta) {
        this.emit('error', message, meta);
    }
}
//# sourceMappingURL=logger.js.map