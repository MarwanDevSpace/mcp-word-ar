---
name: ooxml-bidi-engineering
description: Deep ECMA-376 OpenXML and Arabic BiDi engineering skill for Microsoft Word (.docx) archives. Use when repairing BiDi alignment drift, enforcing Complex Script fonts (w:cs/w:szCs/w:lang), fixing RTL footnote separators, validating OOXML child element order, or performing low-level XML surgery via word_enforce_bidi and word_xml_surgery (Stage 5). Do not use for initial page design (use arabic-page-architect) or prose editing (use arabic-linguistic-craft).
---

# OOXML & Arabic BiDi Engineering — هندسة OpenXML وضبط BiDi

## Purpose & Scope
Provides spec-accurate ECMA-376 OpenXML engineering rules and safe surgical workflows for Microsoft Word (`.docx`) archives via `word_inspect_document`, `word_enforce_bidi`, and `word_xml_surgery`.

## Mandatory Engineering Workflow (Stage 5)
1. **Inspect First**: Run `word_inspect_document` to capture baseline `ooxmlHealth` metrics (`bidiRightConflicts`, `headingsMissingKeepNext`, `versesMissingKeepLines`, `arabicRunsMissingRtl`, `arabicRunsMissingCsFont`, `brokenRelationships`).
2. **Apply Automated ECMA-376 BiDi Surgery**: Call `word_enforce_bidi` with:
   - `headingBidiMode: "ecma_start"` (default — keeps `<w:bidi/>` + `<w:jc w:val="start"/>` + `<w:keepNext/>` so numbered and bilingual headings align physically right WITHOUT reversing punctuation or numbers).
   - `protectVersesAndHadiths: true`, `isolateEnglishParagraphs: true`, `enforceComplexScriptFonts: true`, `fixTablesRtl: true`, `fixFootnoteSeparators: true`.
3. **Low-Level Archive Surgery (Only When Needed)**:
   - List parts: `word_xml_surgery` with `action: "list_parts"`.
   - Read target XML: `word_xml_surgery` with `action: "read_part"`, `partPath: "word/styles.xml"` (or `numbering.xml`, `settings.xml`, `footnotes.xml`).
   - Preview mutation safely: `action: "replace_text"` or `"replace_regex"` with **`dryRun: true`** first.
   - Apply mutation and verify all XML parts: `action: "validate_ooxml"`.
4. **Optional Deterministic CLI Verification**: Run `python .agents/skills/ooxml-bidi-engineering/scripts/validate_docx_ooxml.py <file.docx>` to independently verify ECMA-376 `<w:pPr>` element ordering and relationship integrity.

## Critical Anti-Patterns to Never Repeat
- **NEVER** pair `<w:bidi/>` with `<w:jc w:val="right"/>` in the same `<w:pPr>` (Word flips physical alignment to the left margin).
- **NEVER** append child tags arbitrarily before `</w:pPr>` — ECMA-376 enforces strict XSD child sequence.
- **NEVER** write `word/footer1.xml` or `word/footnotes.xml` into a ZIP without updating `[Content_Types].xml`, `word/_rels/document.xml.rels`, and `<w:sectPr>`.
- **NEVER** omit `w:rFonts/@w:cs`, `w:szCs`, or `w:lang/@w:bidi="ar-SA"` on Arabic runs.

## Deep References & Verification Script
- Read [`references/ecma376-arabic-ooxml.md`](references/ecma376-arabic-ooxml.md) for canonical `<w:pPr>`/`<w:rPr>` XSD child sequences, BiDi alignment truth tables, footnote separator XML, and numbering XML.
- Run [`scripts/validate_docx_ooxml.py`](scripts/validate_docx_ooxml.py) for independent deterministic OOXML validation.
