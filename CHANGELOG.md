# Changelog

All notable changes to **`mcp-word-ar`** are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0] - 2026-12-24

### Empirical 178-Asset Reference Corpus Calibration & Native Office Craft
- **Analyzed 178 Real-World Reference Assets** (`Bench/reference_corpus/`, untracked in git):
  - **116** unique SHA-256-deduplicated, ZIP/XML-validated `.docx`/`.dotx` templates across academic, business report, Arabic, bilingual, and resume libraries.
  - **40** official local Microsoft Office `.thmx`/`.dotx` themes (`Office Theme`, `Slice`, `Gallery`, `Ion Boardroom`, `Facet`, `Wisp`).
  - **22** markdown design & RTL engineering notes from 6 top open-source Arabic Word skill repos.
- **Genuine `word/theme/theme1.xml` (`src/ooxml/package.ts`)**: Generates full ECMA-376 color & font scheme (`majorFont`/`minorFont` with `<a:latin>` & `<a:cs>`), registered in `[Content_Types].xml` and `word/_rels/document.xml.rels` (`rId5`) — matching `94.8%` of real-world Word documents.
- **Modern Word Engine (`compatibilityMode="15"`)**: Emitted in `word/settings.xml` matching Word 2013–365 layout behavior (`67/102` modern corpus docs).
- **Branded `TOC1`, `TOC2`, and `TOC3` Styles**: Custom dot-leader paragraph styles matching theme typography & hierarchy.
- **3 New Corpus-Inspired WCAG-Hardened Themes (`7` → `10`)**: `journal_springer_ar`, `consulting_mckinsey`, and `heritage_manuscript`.
- **4 Explicit Table Aesthetics (`tableStyleVariant`)**: `executive_filled`, `academic_booktabs` (thick top/bottom + mid-rule, ZERO vertical lines), `minimal_borderless`, and `striped_grid`, recommended automatically by `bespokeDesignDirector.recommendedTableStyle`.
- **Dual-Sided Tab-Stopped Running Chrome**: Added `headerSecondaryText` on `buildHeaderXml` and `footerStyle: "classic" | "dual_sided"` on `buildFooterXml`, wired across `word_compose_document` and `word_configure_chrome`.
- **8th MCP Resource `word://design/corpus-benchmarks`** (`src/design/corpus_benchmarks.ts`): Exposes distilled empirical benchmarks directly to AI agents.

## [2.2.0] - 2026-12-24

### Design Intelligence, 12-Discipline Eloquence & Rich Multi-Element Synthesis
- **WCAG 2.1 Color Contrast & Font Intelligence (`src/design/design_intelligence.ts`)**:
  - Mathematical sRGB luminance & contrast audit (`getContrastRatio`, `ensureContrast`, `auditThemeContrast`, `hardenThemePaletteContrast`) auto-protecting every theme and custom `paletteOverride` (`>= 7.0:1` body ink, `>= 4.5:1` headings & white-on-primary headers).
  - Host OS installed font detection (`checkFontAvailability`) & optical typography/whitespace reasoning (`computeTypographyReasoning`).
- **12-Discipline Multilingual Eloquence Engine (`src/design/discipline_registers.ts` + Resource `word://linguistics/discipline-registers`)**:
  - Covers Islamic/Sharia, Academic Humanities, CS/AI, Medicine/Clinical, Law/Judiciary, Finance/Economics, Engineering/Energy, Education/Malzama, Executive Governance, Natural Sciences (STEM), Journalism/Editorial, and Multilingual Localization (Arabic, English, French NBSP/guillemets, German compounds, Spanish punctuation) with forbidden AI clichés and numeral rules.
- **6 New Rich Composable OOXML Blocks (`17` total)**:
  - `timeline`, `pullQuote`, `statBar` (native horizontal progress bars!), `checklist` (status badges), `codeBlock` (LTR light/dark monospace), and `multiColumnCards` (floating 2–3 pillar cards).
- **Per-List Numbering Restart Fix (`w:startOverride w:val="1"`)**:
  - Added `DocxPackage.allocateRestartingListNumId()` + `buildBlockSequenceWithPackage()` so separate ordered lists ALWAYS restart cleanly at 1 instead of continuing earlier counters (`٤- ٥- ٦-` fixed!).
- **4 New Python Visual Studio Generators (`10` total)**:
  - `radar_chart`, `matrix_2x2` (strategic quadrant matrix), `timeline_graphic` (alternating horizontal roadmap), and `grouped_comparison` (Before-vs-After dumbbell delta chart with delta pills).
- **Disciplined User Review Protocol (`userAlignmentBrief` + `Word.md` Law #8)**:
  - Pre-build alignment summary card + post-build review scorecard built into `word_plan_document` and canonical `Word.md`.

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
