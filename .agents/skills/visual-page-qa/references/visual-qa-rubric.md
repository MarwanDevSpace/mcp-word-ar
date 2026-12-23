# Visual QA Rubric & Remediation Guide — معيار الفحص البصري للصفحات

## 1. The 6-Point Visual Page Inspection Checklist
When viewing rendered `Pages/page_01.png` ... `Pages/page_NN.png`, check EVERY page against these 6 criteria:

1. **Cover Page Purity (Page 1)**:
   - No running header, no "صفحة 1 من N", no clipped borders.
   - Title, subtitle, and metadata card are balanced vertically with generous whitespace.
2. **Heading Alignment & Orphan Prevention**:
   - Every Arabic heading aligns strictly to the **right margin** (unless intentionally centered).
   - Numbered or bilingual headings (e.g., `1. المقدمة: معيار ECMA-376`) read cleanly right-to-left with zero flipped punctuation.
   - No heading sits stranded alone at the bottom of a page without its following body paragraph.
3. **Typography & Diacritic Integrity**:
   - Consistent Arabic typeface (`Amiri`, `Traditional Arabic`, `Cairo`, `Sakkal Majalla`, `IBM Plex Sans Arabic`) — no accidental fallback to Arial on random paragraphs.
   - No clipped diacritics (Tashkeel) or cramped line collisions.
4. **Tables, Callouts & Figures**:
   - Arabic tables read right-to-left (Column 1 on the far right), header row repeats cleanly on multi-page tables, and no row splits mid-sentence.
   - Images are crisp, undistorted (proper aspect ratio), centered, and never detached from their `شكل (١)` caption.
   - Quranic verses and Hadiths never split across two pages.
5. **Footnotes & Chrome**:
   - Footnote separator line sits on the **right margin** for Arabic documents.
   - Header/footer divider rules are subtle and uniform; page numbers render actual digits (not broken field codes).
6. **Final Page Balance (Anti-Stub Page Check)**:
   - Final page has meaningful content (`inkCoveragePercent >= 2%`) — never a single signature line or 2 stray lines spilled onto an otherwise empty final page!

## 2. Defect-to-Fix Remediation Matrix
| Observed Defect | Root Cause | Exact Remediation |
| :--- | :--- | :--- |
| Heading drifted to left margin | `<w:bidi/>` + `<w:jc w:val="right"/>` | Call `word_enforce_bidi` (`headingBidiMode: "ecma_start"`). |
| Cover page shows header / "صفحة 1" | Missing `<w:titlePg/>` | Call `word_configure_chrome` with `differentFirstPage: true`. |
| Footnote divider line on left | Default Word LTR separator | Call `word_enforce_bidi` (`fixFootnoteSeparators: true`). |
| Trailing 1–2 lines on final page | Slightly tall margins/spacing | Reduce `spaceAfterPt` (e.g. `6 → 4`) or margins (`2.54 → 2.2 cm`) and re-render. |
| Brackets/acronyms reversed in Arabic | Unisolated Latin in RTL run | Call `word_repair_arabic_text` (`injectBidiIsolates: true`). |
| Missing PNGs (`ooxml_only`) | No Word COM or LibreOffice | Report `status: "partial"` honestly; install Word or LibreOffice + `pymupdf` for PNG rasterization. |
