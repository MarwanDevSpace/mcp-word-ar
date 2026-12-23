---
name: arabic-page-architect
description: Publication-grade Arabic and bilingual Microsoft Word page architecture skill. Use when designing document layouts, selecting themes, palettes, Arabic-Latin font pairings, cover pages, margins, visual rhythm, tables, callouts, and structural blueprints with mcp-word-ar (Stages 1–3). Do not use for low-level XML surgery (use ooxml-bidi-engineering) or pure text punctuation cleanup (use arabic-linguistic-craft).
---

# Arabic Page Architect — هندسة وتصميم صفحات وورد الاحترافية

## Purpose & Scope
Guides the visual design, page geometry, typographic hierarchy, and structural composition of publication-grade Arabic and bilingual `.docx` documents via `mcp-word-ar` (`word_plan_document` → `word_compose_document` / `word_create_document` → Stage 3 enrichment).

## Decision Workflow (Stages 1–3)
1. **Ground the Archetype (Stage 1)**: Call `word_plan_document` with the user's brief to select one of the 8 archetypes and 6 editorial themes.
2. **Lock Page Geometry & Chrome**:
   - Books & academic theses: `A4` or `B5`, right binding margin `2.8–3.0 cm`, `differentFirstPage: true` on covers.
   - Official letters: `A4`, `2.54 cm` margins, `royal_diwani` theme with `institutional` border, designed to balance cleanly on 1 full page (never spill signature onto page 2).
   - Executive reports & bilingual technical specs: `A4`, `2.2 cm` margins for generous table breathing room, `modern_executive` or `bilingual_tech`.
3. **Compose Atomically (Stage 2)**: Prefer `word_compose_document` for new documents so cover page, TOC, headers/footers, styled blocks, tables, callouts, and footnotes share one cohesive theme and pass BiDi validation automatically.
4. **Enrich Non-Destructively (Stage 3)**: When extending an existing `.docx`, ALWAYS start with `word_inspect_document` and use `word_append_content`, `word_add_table`, `word_add_image`, `word_configure_chrome`, and `word_add_footnote` (never overwrite with Stage 2).
5. **Enforce Visual Rhythm**:
   - Break every 10–12 lines of body text with a purposeful visual anchor (H2/H3, `list`, `callout`, `table`, or `assets/` figure).
   - Never use empty paragraphs as vertical spacers; control rhythm via `spaceBeforePt`, `spaceAfterPt`, and `pageBreakBefore`.
   - Always supply `caption` on tables (`جدول (١): ...`) and images (`شكل (١): ...`) so captions stay locked to their element via `keepNext`.

## Handoffs
- Before finalizing Arabic/bilingual prose → apply **`arabic-linguistic-craft`**.
- For existing messy `.docx` files or raw XML → hand off to **`ooxml-bidi-engineering`**.
- Mandatory before delivery → run **`visual-page-qa`** (`word_audit_and_render`).

## Deep References
- Read [`references/page-design-system.md`](references/page-design-system.md) for the complete 60-30-10 color rules, Arabic-Latin font optical scaling, cover composition formulas, and table layout anatomy.
- Read [`references/document-blueprints.md`](references/document-blueprints.md) for exact section-by-section recipes across all 8 Arabic and bilingual document genres.
