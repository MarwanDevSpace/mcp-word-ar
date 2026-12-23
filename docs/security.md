# Security Posture — `mcp-word-ar` (`v2.0.0`)

| Threat Surface | Control Implemented |
| :--- | :--- |
| **Path Traversal & Symlink Escape** | `resolveWorkspacePath()` canonicalizes paths via `fs.realpathSync` of the nearest existing ancestor and rejects anything outside `WORKSPACE_ROOT` with `SECURITY_VIOLATION`. |
| **Subfolder Traversal (`Pages/`)** | `resolveSafeSubfolder()` rejects `..`, path separators, absolute paths, and illegal filesystem characters before resolving inside workspace. |
| **Zip Bomb / Archive Exhaustion** | `DocxPackage.open()` enforces `MAX_ARCHIVE_BYTES` (default 50 MB) and `MAX_ARCHIVE_ENTRIES` (default 1000) prior to unpacking. |
| **ReDoS (Catastrophic Regex)** | `assertSafeRegex()` bounds regex length (<= 500 chars) and blocks nested quantifier patterns in `word_find_replace` and `word_xml_surgery`. |
| **Malformed XML Corruption** | Every modified `.xml` / `.rels` part passes `XMLValidator.validate()` (`fast-xml-parser` v5) BEFORE writing to disk; invalid edits are rejected cleanly without mutating the file. |
| **Command Injection** | External renderer invocations use `execFileSync` (no shell interpolation) and Base64-encoded `-EncodedCommand` for Windows Word COM. |
| **Stdio Protocol Pollution** | `Logger` writes exclusively to `process.stderr` (`no-console: error` enforced by ESLint). |
| **Supply Chain / CVEs** | Audited cleanly with **0 vulnerabilities** (`npm audit`), strict `package.json` `"files"` allowlist, and OIDC `--provenance` publishing workflow. |
