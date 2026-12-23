/**
 * Validates and canonicalizes a path, enforcing strict confinement inside WORKSPACE_ROOT
 * including symlink-escape protection via realpath resolution of the nearest existing ancestor.
 */
export declare function resolveWorkspacePath(inputPath: string): string;
/**
 * Validates a subfolder name (e.g. 'Pages', 'assets') to prevent directory traversal.
 */
export declare function resolveSafeSubfolder(parentDir: string, folderName: string): string;
/**
 * Guards against catastrophic backtracking (ReDoS) in user-supplied regex patterns.
 */
export declare function assertSafeRegex(pattern: string): RegExp;
export declare function toFileUri(absPath: string): string;
//# sourceMappingURL=workspace.d.ts.map