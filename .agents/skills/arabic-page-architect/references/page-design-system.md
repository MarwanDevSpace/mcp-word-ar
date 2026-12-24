# Page Design System Reference — نظام تصميم الصفحات العربي المطبعي

## 1. The 60 / 30 / 10 Editorial Restraint Law
Publication-grade Word documents feel authoritative because of **whitespace restraint**, not decorative clutter:
- **60%+ Whitespace**: Generous margins (`2.2–3.0 cm`), clear top/bottom heading breathing room (`12–18 pt` before, `5–6 pt` after), and spacious table cell padding (`110 dxa` vertical, `150 dxa` horizontal).
- **30% Calm Body Ink**: Use deep charcoal (`#1F2937`, `#1E293B`, `#1A1A1A`) rather than harsh neon or low-contrast grays.
- **10% Identity Accent**: Reserve the theme's `primary` color strictly for H1/H2 headings, table header fills, and cover title; reserve `accent` strictly for H3, callout sidebars, and hairline divider rules.

## 2. Arabic + Latin Optical Font Pairing Matrix
Arabic Naskh/Editorial fonts have smaller optical x-height than Latin Sans fonts at identical point sizes. Always pair harmonized typefaces and adjust body pt size accordingly:

| Theme | Arabic Font | Recommended Body Pt | Latin Pairing | Line Spacing | Visual Character |
| :--- | :--- | :---: | :--- | :---: | :--- |
| `editorial_classic` | `Amiri` | `13.5 pt` | `Georgia` | `1.35×` | Literary warmth, classical Naskh authority |
| `academic_islamic` | `Traditional Arabic` | `15.0 pt` | `Times New Roman` | `1.30×` | Peer-reviewed university thesis & Sharia standard |
| `modern_executive` | `Cairo` | `11.5 pt` | `Segoe UI` | `1.30×` | Crisp geometric corporate scannability |
| `royal_diwani` | `Sakkal Majalla` | `14.5 pt` | `Calibri` | `1.25×` | Dignified ministerial & official khatab |
| `legal_formal` | `Simplified Arabic` | `13.5 pt` | `Times New Roman` | `1.25×` | High-contrast courtroom & contract clarity |
| `bilingual_tech` | `Cairo` + `Dubai` | `11.0 pt` | `Segoe UI` | `1.35×` | Matched optical weight (installed-safe, zero tofu) |
| `malzama_modern` | `Cairo` + `Dubai` | `11.5 pt` | `Segoe UI` | `1.30×` | University lecture handouts & exam prep |
| `journal_springer_ar` | `Amiri` | `11.5 pt` | `Georgia` | `1.30×` | Scholarly journal with `academic_booktabs` tables |
| `consulting_mckinsey` | `Cairo` | `11.0 pt` | `Segoe UI` | `1.28×` | Strategy consulting report (`Slice`-inspired `#052F61`) |
| `heritage_manuscript` | `Amiri` | `13.5 pt` | `Georgia` | `1.40×` | Classical monographs, literary & heritage editions |

> **Diacritic Clearance Rule**: Arabic Tashkeel (fatha, damma, kasra, shadda) and stacked ligatures clip if line spacing drops below `1.20×` (`288 twips`). Always keep body line spacing between `1.25×` and `1.45×`.

### Empirical Corpus Defaults (178 Real-World Reference Assets)
- Always emit genuine `word/theme/theme1.xml` (94.8% adoption), `compatibilityMode="15"` (Word 2013–365), and custom `TOC1–TOC3` dot-leader styles.
- Median margins: `2.54 cm` all around for Arabic/bilingual; `2.5 cm` top/bottom & `3.0 cm` left/right for English academic docs.
- Table aesthetic grammar (`tableStyleVariant`): `academic_booktabs` (scholarly, zero vertical lines), `executive_filled` (consulting/KPI), `minimal_borderless` (editorial), `striped_grid` (legal/compliance).

## 3. Cover Page Anatomy (When `coverPage` Is Used)
A high-craft cover page follows a strict vertical rhythm:
1. **Top Accent Bar** (3 pt primary color divider).
2. **Institution / Ministry Header** (centered, muted bold, H3 scale).
3. **Category Eyebrow** (accent color, e.g., `تقرير تنفيذي ربع سنوي` or `بحث علمي محكّم`).
4. **Display Title** (`24–28 pt` bold primary color, `1.25×` line spacing).
5. **Thin Accent Rule** (`1.5 pt` accent color).
6. **Subtitle** (`14–18 pt` muted tone, generous spacing after).
7. **Framed Metadata Card** (80% width centered single-cell box with top/bottom accent borders and light surface tint containing Author, Organization, Date, Reference Number).
8. **Clean Page Break** + **`differentFirstPage: true`** so no header or page number appears on Page 1.

## 4. Table Craft Checklist
- Set `isRtl: true` (`<w:bidiVisual/>`) on every Arabic table so Column 1 renders on the **far right**.
- Keep columns <= 5–6 on A4 portrait; if a comparison matrix needs 7+ columns, use `orientation: "landscape"`.
- Allocate explicit `widthPercent` summing to `100` (e.g., `[10, 45, 25, 20]` for Index / Item / Metric / Status).
- Always provide `caption` above the table (`جدول (١): ...`).
- Keep cells concise — never dump 150-word paragraphs inside narrow table cells.

## 5. Callout Box Taxonomy (`callout` Block)
| Variant | Visual Purpose | Best Paired With |
| :--- | :--- | :--- |
| `verse` | Centered bold Amiri Quranic verse `﴿...﴾` + Surah citation | Academic/Islamic papers, speeches, books |
| `hadith` | Centered noble Hadith + authentic source (`رواه البخاري...`) | Sharia/academic research, educational guides |
| `summary` | Right-accented executive takeaway box | Executive reports, proposals, long studies |
| `info` | Calm explanatory note or methodology box | Manuals, technical specifications |
| `warning` | Crimson-accented risk/prohibition callout | SOP manuals, security policies |
| `legal_notice` | High-contrast monochrome binding stipulation | Legal contracts, agreements |
