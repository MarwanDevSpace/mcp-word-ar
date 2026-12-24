---
name: arabic-linguistic-craft
description: High-precision Arabic eloquence, editorial register, punctuation, numeral consistency, and multilingual/bilingual BiDi text craft skill. Use when drafting, proofreading, or repairing Arabic, English, or mixed Arabic-English prose for Word documents via word_repair_arabic_text and word_find_replace (Stage 4). Do not use for page geometry or cover design (use arabic-page-architect) or raw OpenXML tag manipulation (use ooxml-bidi-engineering).
---

# Arabic & Multilingual Linguistic Craft — ميثاق الرصانة اللغوية والتحرير

## Purpose & Scope
Guarantees publication-grade Arabic eloquence, genre-accurate editorial register, impeccable Arabic punctuation, safe orthography, and corruption-free mixed Arabic/English text using `word_repair_arabic_text` and `word_find_replace`.

## Core Editorial Protocol
1. **Load the Discipline Register (`word://linguistics/discipline-registers`)**: Match register, terminology, and numeral conventions to one of the **12 specialized disciplines** (Islamic/Sharia, Academic Humanities, CS/AI, Medicine/Clinical, Law/Judiciary, Finance/Economics, Engineering/Energy, Education/Malzama, Executive Governance, STEM, Editorial/Literary, Multilingual Localization).
2. **Eliminate AI Clichés & Literal Calques**: Avoid filler intros, redundant synonyms, and robotic translations in EVERY language (Arabic, English, French, German, Spanish). Draft native-quality prose for each language.
3. **Enforce Language-Authentic Punctuation**:
   - **Arabic**: **`،`**, **`؛`**, **`؟`**, **`«...»`**, **`﴿...﴾`**, **`…`** (zero space before, one space after, no space after `و`).
   - **French**: narrow non-breaking space before `: ; ? !` and inside `« … »`.
   - **German**: capitalize all nouns and respect clean compound morphology.
   - **Spanish**: preserve paired `¿…?` and `¡…!`.
3. **Maintain Strict Numeral Consistency**:
   - Academic papers, official letters, contracts, books → **Eastern Arabic (`٠-٩`)** consistently.
   - Executive reports, financial tables, bilingual technical specs → **Western Arabic (`0-9`)** consistently.
4. **Protect Sacred & Formal Orthography**:
   - NEVER enable `normalizeAlef: true` or `forceAllYeh: true` on Quranic verses, Hadiths, legal contracts, or formal publications.
   - Preserve Alef Maqsura (`على، إلى، حتى، مستشفى، كبرى، مدى`) and distinguish `ة` (Taa Marbuta) from `ه` (Haa).
5. **Isolate Non-Arabic & Bilingual Segments**:
   - Standalone English/Latin paragraphs → set `direction: "ltr"`.
   - Inline Latin acronyms, version strings, or standards inside Arabic sentences → call `word_repair_arabic_text` with `injectBidiIsolates: true` OR emit explicit `runs[]` with `direction: "ltr"`.
6. **Use Split-Run-Aware Replacement**: When editing existing `.docx` prose, always use `word_find_replace` (which reconstructs fragmented Word `<w:t>` runs) rather than raw XML search.

## Deep References
- Read [`references/arabic-editorial-style.md`](references/arabic-editorial-style.md) for Arabic register conventions, punctuation rules, anti-AI-cliché rules, and orthography pitfalls.
- Read [`references/multilingual-bidi-text.md`](references/multilingual-bidi-text.md) for Unicode BiDi Isolates (`LRI/RLI/PDI`), mixed numeral/bracket traps, and bilingual terminology discipline.
