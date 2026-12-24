---
name: arabic-page-architect
description: Publication-grade Arabic and bilingual Microsoft Word page architecture skill. Use when designing document layouts, selecting themes, palettes, Arabic-Latin font pairings, cover pages, margins, visual rhythm, tables, callouts, and structural blueprints with mcp-word-ar (Stages 1–3). Do not use for low-level XML surgery (use ooxml-bidi-engineering) or pure text punctuation cleanup (use arabic-linguistic-craft).
---

# Arabic Page Architect — هندسة وتصميم صفحات وورد الاحترافية

## Purpose & Scope
Guides the visual design, page geometry, typographic hierarchy, and structural composition of publication-grade Arabic and bilingual `.docx` documents via `mcp-word-ar` (`word_plan_document` → `word_compose_document` / `word_create_document` → Stage 3 enrichment).

## Decision Workflow (Stages 1–3)
1. **Ground the Archetype & Bespoke Identity (Stage 1)**: Call `word_plan_document` with the user's brief to select from **9 archetypes** (including `study_malzama`) and **7 themes** (including `malzama_modern`) plus `bespokeDesignDirector` (`coverLayout`, domain `paletteOverride`, `headingVariant`, Python visual recipes, and Nano Banana editorial art direction).
2. **Avoid Generic "AI-Slop" Sameness**:
   - Choose the matching **cover layout** (`academic_crest`, `editorial_hero`, `malzama_modern`, `tech_blueprint`, `executive_split`, `minimal_typographic`) — never reuse one layout across genres.
   - Apply topic-specific `paletteOverride` even when the user prompt is brief/underspecified.
   - Use **Python Visual Studio (`word_generate_visual`)** to produce crisp Arabic-shaped `bar_chart`, `line_chart`, `donut_chart`, `process_flow`, `architecture_diagram`, or geometric `cover_banner` PNGs directly in `assets/`.
   - Use **Nano Banana (`image-generator`)** selectively for editorial covers/conceptual art (NO baked-in text, exact theme hex colors, `16:9` aspect ratio); avoid decorative artwork on legal contracts, official letters, and meeting minutes.
3. **Lock Page Geometry & Chrome**:
   - Books & academic theses: `A4` or `B5`, right binding margin `2.8–3.0 cm`, `differentFirstPage: true` on covers.
   - Study guides (`study_malzama`): `A4`, `2.0 cm` margins, `malzama_modern` theme (`Cairo` + `Dubai` + `Segoe UI`), `keyValueMeta` lecture card, `definition`/`exam_tip` callouts, `twoColumnComparison`, and a `process_flow` diagram.
   - Official letters: `A4`, `2.0/2.2 cm` margins, `royal_diwani` theme with `institutional` border, designed to balance cleanly on 1 full page (never spill signature onto page 2).
   - Executive reports & bilingual technical specs: `A4`, `2.2 cm` margins, `modern_executive` or `bilingual_tech` (`Cairo` + `Dubai` + `Segoe UI` — installed-safe, zero tofu!).
4. **Compose Atomically (Stage 2)**: Prefer `word_compose_document` for new documents so cover page (`coverImagePath`, `badgeText`, `highlights`), `TOCHeading`, headers/footers, styled blocks (`kpiGrid`, `twoColumnComparison`, `keyValueMeta`, `callout` variants), tables, and footnotes share one cohesive theme and pass BiDi validation automatically.
5. **Enrich Non-Destructively (Stage 3)**: When extending an existing `.docx`, ALWAYS start with `word_inspect_document` and use `word_append_content`, `word_add_table`, `word_add_image`, `word_configure_chrome`, `word_add_footnote`, and `word_generate_visual` (never overwrite with Stage 2).
6. **Enforce Visual Rhythm**:
   - Break every 10–12 lines of body text with a purposeful visual anchor (H2/H3 `accent_bar`/`banner`, `kpiGrid`, `twoColumnComparison`, `list`, `callout`, `table`, or `assets/` figure).
   - Never use empty paragraphs as vertical spacers; control rhythm via `spaceBeforePt`, `spaceAfterPt`, and `pageBreakBefore` (table/callout micro-spacers are inserted automatically).
   - Never italicize Arabic captions (`bold: true`, `italic: false`). Always supply `caption` on tables and images so captions stay locked via `keepNext`.

## Handoffs
- Before finalizing Arabic/bilingual prose → apply **`arabic-linguistic-craft`**.
- For existing messy `.docx` files or raw XML → hand off to **`ooxml-bidi-engineering`**.
- Mandatory before delivery → run **`visual-page-qa`** (`word_audit_and_render`).

## Deep References
- Read [`references/page-design-system.md`](references/page-design-system.md) for the complete 60-30-10 color rules, Arabic-Latin font optical scaling, cover composition formulas, and table layout anatomy.
- Read [`references/document-blueprints.md`](references/document-blueprints.md) for exact section-by-section recipes across all 8 Arabic and bilingual document genres.
