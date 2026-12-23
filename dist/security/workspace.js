import fs from 'node:fs';
import path from 'node:path';
import { getConfig } from '../config/index.js';
import { SecurityError, ValidationError } from '../core/errors.js';
function normalizeForComparison(p) {
    const normalized = path.resolve(p);
    return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
}
function resolveRealAncestor(targetPath) {
    const resolved = path.resolve(targetPath);
    const missingSegments = [];
    let cursor = resolved;
    while (!fs.existsSync(cursor)) {
        const parent = path.dirname(cursor);
        if (parent === cursor)
            break;
        missingSegments.unshift(path.basename(cursor));
        cursor = parent;
    }
    const realBase = fs.existsSync(cursor) ? fs.realpathSync(cursor) : cursor;
    return missingSegments.length > 0 ? path.join(realBase, ...missingSegments) : realBase;
}
/**
 * Validates and canonicalizes a path, enforcing strict confinement inside WORKSPACE_ROOT
 * including symlink-escape protection via realpath resolution of the nearest existing ancestor.
 */
export function resolveWorkspacePath(inputPath) {
    if (!inputPath || !inputPath.trim()) {
        throw new ValidationError('File path must be a non-empty string.');
    }
    const config = getConfig();
    const realWorkspace = fs.existsSync(config.workspaceRoot)
        ? fs.realpathSync(config.workspaceRoot)
        : path.resolve(config.workspaceRoot);
    const candidate = path.isAbsolute(inputPath)
        ? path.resolve(inputPath)
        : path.resolve(realWorkspace, inputPath);
    const realCandidate = resolveRealAncestor(candidate);
    const cmpWorkspace = normalizeForComparison(realWorkspace);
    const cmpCandidate = normalizeForComparison(realCandidate);
    const relative = path.relative(cmpWorkspace, cmpCandidate);
    const isOutside = relative.startsWith('..') || path.isAbsolute(relative);
    if (isOutside) {
        throw new SecurityError(`Access denied: path '${inputPath}' resolves outside workspace boundary '${realWorkspace}'.`);
    }
    return realCandidate;
}
/**
 * Validates a subfolder name (e.g. 'Pages', 'assets') to prevent directory traversal.
 */
export function resolveSafeSubfolder(parentDir, folderName) {
    if (!folderName || !folderName.trim()) {
        throw new ValidationError('Folder name must be a non-empty string.');
    }
    const trimmed = folderName.trim();
    if (trimmed.includes('..') ||
        trimmed.includes('/') ||
        trimmed.includes('\\') ||
        path.isAbsolute(trimmed) ||
        /[<>:"|?*]/.test(trimmed)) {
        throw new SecurityError(`Invalid subfolder name '${folderName}': must be a single clean directory name without path separators.`);
    }
    const target = path.join(parentDir, trimmed);
    return resolveWorkspacePath(target);
}
/**
 * Guards against catastrophic backtracking (ReDoS) in user-supplied regex patterns.
 */
export function assertSafeRegex(pattern) {
    if (!pattern || pattern.length === 0) {
        throw new ValidationError('Search regex pattern must not be empty.');
    }
    if (pattern.length > 500) {
        throw new SecurityError('Search regex pattern exceeds maximum allowed length (500 characters).');
    }
    // Reject classic nested quantifier patterns such as (a+)+, (.*)*, ([a-z]+){2,}
    const nestedQuantifier = /\([^)]*[+*][^)]*\)[+*?]|\([^)]*[+*][^)]*\)\{\d+,/;
    if (nestedQuantifier.test(pattern)) {
        throw new SecurityError(`Potentially unsafe regex pattern rejected (nested quantifiers detected): '${pattern}'.`);
    }
    try {
        return new RegExp(pattern, 'g');
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new ValidationError(`Invalid regular expression '${pattern}': ${msg}`);
    }
}
export function toFileUri(absPath) {
    const normalized = path.resolve(absPath).replace(/\\/g, '/');
    return normalized.startsWith('/') ? `file://${normalized}` : `file:///${normalized}`;
}
//# sourceMappingURL=workspace.js.map