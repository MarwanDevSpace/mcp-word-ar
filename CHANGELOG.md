# Changelog

All notable changes to **`mcp-word-ar`** are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-24

### Bespoke Topic-Adaptive Visual Architecture & Python Visual Studio
- **Built-in Python Visual Studio (`python/visual_studio.py` + Stage 3.6 `word_generate_visual` — now 17 tools)**:
  - Generates high-DPI, Arabic-shaped (`arabic_reshaper` + `python-bidi`) PNG visuals directly into `assets/` with zero temp files: `bar_chart`, `line_chart`, `donut_chart`, `process_flow`, `architecture_diagram`, and geometric `cover_banner` (`islamic_geometric`, `tech_grid`, `executive_waves`, `academic_ribbon`, `minimal_architectural`).
  - Supports direct one-call embedding into any `.docx` via `embedIntoDocx`.
- **Anti-AI-Slop Bespoke Cover & Content Primitives**:
  - **6 distinct cover architectures** (`academic_crest`, `editorial_hero`, `malzama_modern`, `tech_blueprint`, `executive_split`, `minimal_typographic`) with `badgeText`, `highlights`, and optional `coverImagePath` (Python `cover_banner` or Nano Banana editorial artwork).
  - **7th theme (`malzama_modern`) & 9th archetype (`study_malzama`)** tailored for university lecture handouts.
  - **Topic Domain Detector (`bespokeDesignDirector`)** in `word_plan_document` recommending domain-specific `paletteOverride`, `coverLayout`, `headingVariant` (`classic` | `accent_bar` | `banner`), Python visual recipes, and Nano Banana art direction even for brief user prompts.
  - **3 new rich visual blocks**: `kpiGrid`, `twoColumnComparison`, `keyValueMeta`, plus specialized `exam_tip` (amber banner card), `definition` (top-accent term card), and ornate double-framed `verse` callouts.

### 14 Visual & OOXML Bug Fixes (Proven via 5-Case `Bench/` Audit)
- Added shared `findWorkingPython()` runtime probing actual imports to bypass the Windows Store `python3.exe` exit-9009 stub (enabling `word_com+pymupdf` in `word_audit_and_render`).
- Raised trailing stub-page detection threshold to `< 3.5%` ink coverage.
- Fixed Word COM crash on diagonal VML watermarks (`o:spt="136"`, `<v:formulas>`, universal `Arial`, `textpath on="t" fitshape="t"`).
- Fixed RTL bleed into LTR English sections, lists, and tables: removed `<w:rtl/>` from `Normal`, emitted explicit `<w:bidi w:val="0"/>` & `<w:rtl w:val="0"/>`, added LTR numbering (`numId="5"` bullet, `numId="6"` decimal), tightened RTL list hanging indent (`540/320`).
- Eliminated missing-font tofu boxes (`□□□□`) by replacing uninstalled `IBM Plex Sans Arabic` in `bilingual_tech` with installed-safe `Cairo` + `Dubai` + `Segoe UI` and removing italics from Arabic `Caption` styles.
- Added `<w:keepNext/>` inside all `tblHeader` row paragraphs to prevent orphaned table headers.
- Added automatic 6pt micro-spacers between adjacent table-backed blocks (`callout`, `table`, `kpiGrid`, `twoColumnComparison`, `keyValueMeta`, `signatureBlock`) and exact `contentWidthDxa` + `w:tblInd="0"`.
- Added dedicated `TOCHeading` style (no `outlineLvl`) so Table of Contents never lists itself.
- Tuned `royal_diwani` rhythm/margins so single-page official letters fit cleanly on 1 page.
- Upgraded `signatureBlock` to aligned multi-row grid so multi-party signatures stay horizontally level.
- Upgraded `word_add_footnote` with split-run-aware anchoring, warning on missed anchor, and non-caption prose fallback.
- Fixed `word_repair_arabic_text` spacing around `\u2066`/`\u2069` BiDi isolates inside parentheses.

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
