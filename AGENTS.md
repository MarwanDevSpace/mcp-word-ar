# AGENTS.md — Universal Workspace Adapter for `mcp-word-ar`

> **Canonical Charter**: All Microsoft Word (`.docx`) design, Arabic & multilingual writing, OpenXML BiDi engineering, and visual QA rules are governed strictly by **[`Word.md`](Word.md)** (also served live over MCP at `word://master/Word.md`).

## Quick Operating Rules for Any Desktop / IDE Agent

1. **Load the Master Charter**: Read [`Word.md`](Word.md) (or read MCP resource `word://master/Word.md`) before designing, creating, or modifying any Word document.
2. **Follow the 6-Stage Sequential Pipeline** (`mcp-word-ar` v2.0.0 — 16 tools):
   - **Stage 1 (Plan & Inspect)**: `word_plan_document` · `word_inspect_document` · `word_extract_markdown`
   - **Stage 2 (Create & Compose)**: `word_create_document` · `word_compose_document`
   - **Stage 3 (Author In-Place — Non-Destructive)**: `word_append_content` · `word_add_table` · `word_add_image` · `word_configure_chrome` · `word_add_footnote`
   - **Stage 4 (Linguistics & Templates)**: `word_repair_arabic_text` · `word_find_replace` · `word_fill_template`
   - **Stage 5 (OpenXML & BiDi Surgery)**: `word_enforce_bidi` · `word_xml_surgery`
   - **Stage 6 (Visual QA Gate)**: `word_audit_and_render`
3. **Zero Data Loss**: Never call `word_create_document` or `word_compose_document` on an existing `.docx` unless explicitly instructed to overwrite; use Stage 3–5 tools for in-place edits.
4. **Mandatory Visual QA & Clean Workspace**: Always finish with `word_audit_and_render`, inspect `Pages/page_XX.png`, keep images strictly in `assets/`, and never leave temporary scripts in the workspace root.
5. **Deeply Learned Skills**: Load the relevant skill in `.agents/skills/` (`arabic-page-architect`, `arabic-linguistic-craft`, `ooxml-bidi-engineering`, `visual-page-qa`) for specialized deep guidance and references.
