export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type PageSizeKey = 'A4' | 'Letter' | 'A3' | 'B5' | 'Royal';
export interface ServerConfig {
    workspaceRoot: string;
    defaultFont: string;
    defaultLatinFont: string;
    defaultTheme: string;
    defaultDirection: 'rtl' | 'ltr';
    defaultPageSize: PageSizeKey;
    defaultMarginCm: number;
    logLevel: LogLevel;
    maxArchiveBytes: number;
    maxArchiveEntries: number;
}
export declare function getPackageRoot(): string;
export declare function getConfig(): ServerConfig;
//# sourceMappingURL=index.d.ts.map