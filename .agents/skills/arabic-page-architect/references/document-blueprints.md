# Arabic & Bilingual Document Blueprints — مخططات الأجناس الثمانية

Use these structural blueprints when composing documents with `word_compose_document`.

## 1. Academic Research Paper / Thesis (`academic_research` · `academic_islamic`)
- **Geometry**: `A4`, right margin `3.0 cm` (RTL binding), left/top/bottom `2.5 cm`.
- **Chrome**: `differentFirstPage: true`, header = short paper title, footer = `dash_page` (`- X -`).
- **Structure**:
  1. `coverPage` (University, Faculty, Paper Title, Researcher, Supervisor, Year).
  2. `includeToc: true` (`فهرس المحتويات`).
  3. Arabic Abstract (`المستخلص`) + isolated English Abstract (`direction: "ltr"`).
  4. Introduction (`المقدمة وأهمية البحث ومنهجيته`) with `list` (`arabic_indic`).
  5. Chapters (`المبحث الأول`, `المبحث الثاني`) with `pageBreakBefore: true` on H1, `callout` (`verse`/`hadith`), comparative RTL `table`, `assets/` figure (`word_add_image`), and real `footnotes`.
  6. Conclusion & Recommendations (`الخاتمة والنتائج والتوصيات`).
  7. Bibliography (`قائمة المصادر والمراجع` — Arabic sources RTL, followed by isolated LTR foreign references).

## 2. Official Letter (`official_letter` · `royal_diwani`)
- **Geometry**: `A4`, `2.54 cm` margins, `pageBorderStyle: "institutional"`, NO cover page.
- **Target Length**: **Strictly 1 balanced page** (unless attachments/tables require 2 balanced pages).
- **Structure**:
  1. Centered Basmala (`بسم الله الرحمن الرحيم`).
  2. Metadata line (`التاريخ: ... | الرقم: ... | المرفقات: ...`) + thin `divider`.
  3. Recipient salutation (`معالي / سعادة ... المحترم`) + `السلام عليكم ورحمة الله وبركاته، وبعد:`.
  4. Concise subject line (`الموضوع: ...`) bold in primary color.
  5. Justified body paragraphs (`alignment: "justify"`), optional short bullet list of requests.
  6. Formal sign-off (`وتفضلوا بقبول فائق الاحترام والتقدير،،`).
  7. Right-aligned or 1-party `signatureBlock` (Name, Title, Signature line).

## 3. Executive Report (`executive_report` · `modern_executive`)
- **Geometry**: `A4`, `2.2 cm` margins, `differentFirstPage: true`, footer = `arabic_of_total`.
- **Structure**: `coverPage` → `includeToc: true` → `callout` (`summary`: Key Numbers) → KPI `table` with `caption` → Analysis H2 sections + `list` → Action Plan `table` (Initiative / Owner / Due Date / Status).

## 4. Legal Contract (`legal_contract` · `legal_formal`)
- **Geometry**: `A4`, `2.54 cm`, `pageBorderStyle: "single"`, `differentFirstPage: false`, footer = `arabic_of_total` on EVERY page (anti-tampering standard).
- **Structure**: Title H1 → Preamble & Parties definition → `التمهيد` → Numbered Articles (`المادة الأولى`..`المادة الثامنة`, each H2 with `keepNext`) with sub-clauses (`arabic_indic` / `arabic_abjad`) → Legal notice `callout` → Dual-party `signatureBlock` (`الطرف الأول` & `الطرف الثاني`).

## 5. Policy / SOP Manual (`policy_manual` · `modern_executive`)
- **Structure**: `coverPage` → Document Control `table` (Version, Owner, Approval Date, Review Cycle) → `includeToc: true` → Purpose & Scope → Definitions `table` → Mandatory Rules (`warning` callouts) → Step-by-step Workflow (`decimal` list) → RACI Matrix `table`.

## 6. Meeting Minutes (`meeting_minutes` · `editorial_classic`)
- **Structure**: Centered Title H1 → Session Metadata & Attendance `table` → Agenda & Deliberations (`arabic_indic` list) → Adopted Resolutions (`callout` summary) → Action Tracker `table` (Task / Assignee / Deadline / Priority) → Chair & Secretary `signatureBlock`.

## 7. Book / Monograph (`book_monograph` · `editorial_classic`)
- **Geometry**: `B5` or `Royal` (or `A4` draft), `gutterCm: 0.6`, `differentFirstPage: true`, footer = `dash_page`.
- **Structure**: `coverPage` → Dedication → Preface → `includeToc: true` → Chapters (each H1 has `pageBreakBefore: true`) with rich narrative, `callout` epigraphs, and `footnotes`.

## 8. Bilingual Technical Proposal (`bilingual_proposal` · `bilingual_tech`)
- **Geometry**: `A4`, `2.2 cm`, `differentFirstPage: true`, footer = `arabic_of_total`.
- **Structure**: Bilingual `coverPage` → Arabic & English Executive Summaries (English isolated `direction: "ltr"`) → Architecture & Scope (inline Latin terms isolated with LRI/PDI) → Deliverables & Pricing `table` → Timeline & Sign-off.
