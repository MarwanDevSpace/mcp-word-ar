# Changelog

All notable changes to **`mcp-word-ar`** are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-23

### Re-architected as `mcp-word-ar` (Clean Generation Break)
- **New Identity & 6-Stage Sequential Tool Taxonomy (16 Tools)**:
  - **Stage 1 (Plan & Inspect)**: `word_plan_document`, `word_inspect_document`, `word_extract_markdown`
  - **Stage 2 (Create & Compose)**: `word_create_document`, `word_compose_document`
  - **Stage 3 (Author In-Place — Non-Destructive)**: `word_append_content`, `word_add_table`, `word_add_image`, `word_configure_chrome`, `word_add_footnote`
  - **Stage 4 (Linguistics & Templates)**: `word_repair_arabic_text`, `word_find_replace`, `word_fill_template`
  - **Stage 5 (OpenXML & BiDi Surgery)**: `word_enforce_bidi`, `word_xml_surgery`
  - **Stage 6 (Visual QA Gate)**: `word_audit_and_render`
- **Canonical Master Charter (`Word.md`) & Desktop Portability**:
  - Replaced duplicated `WORD_MASTER_AGENT.md` / `AGENTS.md` with authoritative **`Word.md`** served live via `word://master/Word.md` and exportable via `npx mcp-word-ar --print-charter`.
  - Consolidated 7 thin overlapping skills into **4 deeply learned progressive-disclosure skills** (`arabic-page-architect`, `arabic-linguistic-craft`, `ooxml-bidi-engineering`, `visual-page-qa`) with 6 technical references and an executable Python ECMA-376 validator (`validate_docx_ooxml.py`).
- **Critical Engineering & Protocol Fixes**:
  - Fixed `tsconfig.json` `rootDir: "./src"` + clean build (`dist/index.js`) and strict `package.json` `"files"` allowlist.
  - Upgraded to `@modelcontextprotocol/sdk@^1.32.3` (`McpServer`), `zod@^4.6.7`, `fast-xml-parser@^5.12.1`, `vitest@^5.1.2`, `eslint@^10.17.0` with **0 npm audit vulnerabilities**.
  - Wired all **6 MCP Resources** and **6 MCP Prompts** to real handlers (eliminating all v1 stub responses), fixed `ToolAnnotations` (`*Hint`), enforced runtime `outputSchema` parity, and properly signaled `isError: true`.
  - Replaced destructive in-memory-only builder with **true non-destructive OOXML DOM manipulation** supporting any existing `.docx` on disk, real physical page dimensions (`A4`/`Letter`/`A3`/`B5`/`Royal`), 6 editorial design themes, Cover Pages (`differentFirstPage`), TOC fields, true Arabic-Indic & Abjad lists, RTL footnotes with right-aligned separator fix, split-run-aware find & replace, and ECMA-376 canonical `<w:pPr>`/`<w:rPr>` ordering.
  - Rebuilt visual page renderer (`Word COM / LibreOffice -> PDF -> PyMuPDF / pypdfium2 / pdftoppm`) with real OOXML + PIL ink-coverage defect detection and zero fake placeholder PNGs.

## [1.3.2] and earlier (Legacy `mcp-arabic-ms-word` ancestry)
- Preserved in git commit history and tags `v1.1.2`–`v1.3.2`.
