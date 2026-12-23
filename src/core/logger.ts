import { getConfig, type LogLevel } from '../config/index.js';

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 1,
  info: 2,
  warn: 3,
  error: 4,
};

export class Logger {
  private static shouldLog(level: LogLevel): boolean {
    const currentLevel = getConfig().logLevel;
    return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[currentLevel];
  }

  private static emit(level: LogLevel, message: string, meta?: unknown): void {
    if (!this.shouldLog(level)) return;
    const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
    process.stderr.write(`[${level.toUpperCase()}] ${new Date().toISOString()} [mcp-word-ar] ${message}${suffix}\n`);
  }

  public static debug(message: string, meta?: unknown): void {
    this.emit('debug', message, meta);
  }

  public static info(message: string, meta?: unknown): void {
    this.emit('info', message, meta);
  }

  public static warn(message: string, meta?: unknown): void {
    this.emit('warn', message, meta);
  }

  public static error(message: string, meta?: unknown): void {
    this.emit('error', message, meta);
  }
}
