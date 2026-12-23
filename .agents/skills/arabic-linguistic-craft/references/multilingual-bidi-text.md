# Multilingual & Mixed BiDi Text Reference — معالجة النصوص غير العربية وثنائية اللغة

## 1. Why Mixed Arabic + English Breaks in Word
Microsoft Word applies the **Unicode Bidirectional Algorithm (UAX #9)** per paragraph. When an Arabic RTL paragraph contains an English phrase followed by punctuation or a version number—e.g.:
`يعتمد النظام على معيار ECMA-376 (2026) في بناء ملفات DOCX.`
Without isolation, neutral characters (`-`, `(`, `)`, `:`, `/`) inherit the wrong embedding level and visually jump to the opposite side of the Latin token.

## 2. Two Guaranteed Solutions in `mcp-word-ar`
1. **Inline Unicode BiDi Isolates (`word_repair_arabic_text` with `injectBidiIsolates: true`)**:
   - Wraps embedded Latin sequences with **LRI (`\u2066`)** and **PDI (`\u2069`)**.
   - Guarantees that `(ECMA-376)` or `v2.0.0` renders in exact left-to-right order inside an RTL Arabic sentence without distorting adjacent Arabic punctuation.
2. **Explicit Multi-Run Paragraphs (`blocks[].runs[]`)**:
   - For high-craft bilingual sentences, emit separate runs where Arabic runs carry `direction: "rtl"` and embedded English/code runs carry `direction: "ltr"` with `latinFontFamily`.

## 3. Standalone English / Foreign Sections
When an Arabic document includes an English Abstract, English Title, Technical Appendix, or Foreign Bibliography:
- Set `direction: "ltr"` and `alignment: "left"` (or `"justify"`) on those paragraphs.
- Ensure `<w:bidi/>` is ABSENT from `<w:pPr>` and `<w:rtl/>` is ABSENT from `<w:rPr>`.
- `word_enforce_bidi` (`isolateEnglishParagraphs: true`) automatically detects Latin-dominant paragraphs and strips stray `<w:bidi/>` / `<w:rtl/>` tags.

## 4. Bilingual Terminology Formatting Pattern
On first occurrence of a technical term in Arabic executive/technical documents:
- Write the authoritative Arabic term followed by its parenthesized English equivalent: `بروتوكول سياق النماذج (Model Context Protocol)`.
- Keep acronyms uppercase and untranslated where industry-standard (`API`, `KPI`, `SLA`, `OOXML`, `PDF`).
- Never mix British and American spelling within the English sections of the same document.
