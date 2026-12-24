---
name: visual-page-qa
description: Mandatory Stage 6 visual page rendering, pixel/layout forensics, remediation loop, and clean workspace hygiene skill for mcp-word-ar. Use before delivering any generated or edited .docx document via word_audit_and_render. Do not use for drafting text (use arabic-linguistic-craft) or raw XML editing (use ooxml-bidi-engineering).
---

# Visual Page QA & Clean Workspace Gate — التدقيق البصري ونظافة المجلد

## Purpose & Scope
Executes the mandatory Stage 6 verification gate (`word_audit_and_render`), evaluates both OOXML structural health and actual rendered `Pages/page_XX.png` images, drives concrete fixes when defects appear, and enforces clean workspace delivery.

## Mandatory QA Loop (Stage 6)
1. **Render & Audit**: Call `word_audit_and_render` on the target `.docx` (`outputFolderName: "Pages"`, `dpi: 150` for fast QA or `300` for final print).
2. **Evaluate Quantitative Gate**:
   - Target `layoutIntegrityScore >= 90` (`Grade A` or `A+`).
   - Require `0` `bidiRightConflicts`, `0` `orphanProneHeadings`, `0` `unprotectedVerses`, `0` `brokenRelationships`, and `0` `nearBlankTrailingPages`.
   - If `status === "partial"` (`renderBackend: "ooxml_only"`), report transparently to the user that no Word/LibreOffice renderer was installed and do NOT invent visual confirmation.
3. **Visually Inspect Every `Pages/page_XX.png`**:
   - Open rendered page PNGs with your image-reading capability when available.
   - Check specifically for: missing-font tofu boxes (`□□□□`), reversed LTR English lists/tables/bullets, orphaned `tblHeader` rows at page bottom, fused adjacent callouts, TOC self-inclusion, misaligned multi-party signatures, repetitive generic covers, and lonely trailing signature/stub pages (`ink < 3.5%`).
   - Verify the 6 visual criteria in [`references/visual-qa-rubric.md`](references/visual-qa-rubric.md).
4. **Remediate & Re-Verify**:
   - BiDi/heading/verse issues → run `word_enforce_bidi` → re-run `word_audit_and_render`.
   - Lonely 2-line trailing page (`nearBlankTrailingPages > 0`) → tighten paragraph spacing or margins slightly → re-compose/re-configure → re-run `word_audit_and_render`.
5. **Enforce Clean Workspace**:
   - Zero loose `.py`, `.ps1`, `.bat`, or temp files in the user's root directory.
   - Deliver clickable `file:///...` links to `<doc>.docx`, `<doc>.pdf` (if exported), `assets/`, and `Pages/page_XX.png`.

## Deep Reference
- Read [`references/visual-qa-rubric.md`](references/visual-qa-rubric.md) for the full 6-point visual inspection rubric and concrete remediation recipes.
