---
name: arabic-page-architect
description: Publication-grade Arabic and bilingual Microsoft Word page architecture skill. Use when designing document layouts, selecting themes, palettes, Arabic-Latin font pairings, cover pages, margins, visual rhythm, tables, callouts, and structural blueprints with mcp-word-ar (Stages 1–3). Do not use for low-level XML surgery (use ooxml-bidi-engineering) or pure text punctuation cleanup (use arabic-linguistic-craft).
---

# Arabic Page Architect — هندسة وتصميم صفحات وورد الاحترافية

## Purpose & Scope
Guides the visual design, page geometry, typographic hierarchy, and structural composition of publication-grade Arabic and bilingual `.docx` documents via `mcp-word-ar` (`word_plan_document` → `word_compose_document` / `word_create_document` → Stage 3 enrichment).

## Decision Workflow (Stages 1–3)
1. **Ground the Archetype, Discipline, WCAG Contrast, Corpus Benchmarks & Alignment (Stage 1)**: Call `word_plan_document` to get one of **9 archetypes**, **10 WCAG-hardened themes** (`hardenThemePaletteContrast`, incl. `journal_springer_ar`, `consulting_mckinsey`, `heritage_manuscript`), **12 discipline registers**, `contrastAudit`, `typographyReasoning`, `fontAvailability`, `bespokeDesignDirector` (incl. `recommendedTableStyle`), and `userAlignmentBrief`. Consult `word://design/corpus-benchmarks` for empirical norms from 178 real-world templates.
2. **Synthesize Rich Multi-Element Layouts (17 OOXML Blocks + 4 Table Styles + Dual-Sided Chrome + 10 Python Visuals)**:
   - Choose `tableStyleVariant` intentionally: `academic_booktabs` (zero vertical lines) for scholarly journals & monographs, `executive_filled` for reports/Malzamas, `minimal_borderless` for editorial schedules, `striped_grid` for legal/compliance tables.
   - Use dual-sided tab-stopped headers (`headerSecondaryText`) and `footerStyle: "dual_sided"` for polished reports and peer-reviewed journals.
   - Generated `.docx` archives automatically embed native `word/theme/theme1.xml`, `compatibilityMode="15"`, and branded `TOC1–TOC3` styles.
   - Mix complementary primitives whenever the subject benefits: `kpiGrid`, `statBar`, `timeline`, `pullQuote`, `checklist`, `codeBlock`, `multiColumnCards`, `twoColumnComparison`, `keyValueMeta`, and 8 `callout` variants.
   - Use **Python Visual Studio (`word_generate_visual`)** for crisp Arabic-shaped `bar_chart`, `line_chart`, `donut_chart`, `radar_chart`, `matrix_2x2`, `timeline_graphic`, `grouped_comparison`, `process_flow`, `architecture_diagram`, and geometric `cover_banner`.
   - Every theme/override is checked against **WCAG 2.1 contrast** (`>= 7.0:1` body ink on white, `>= 4.5:1` headings & white-on-primary headers).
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
