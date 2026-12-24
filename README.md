<div align="center">

<img src="assets/ms-ar.png" alt="mcp-word-ar Logo" width="180" style="border-radius: 16px; margin-bottom: 14px;" />

# `mcp-word-ar` — خادم وميثاق هندسة مستندات وورد العربية الاحترافية

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.3.0-1B365D.svg)](package.json)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.18.0-brightgreen.svg)](https://nodejs.org/)
[![MCP SDK](https://img.shields.io/badge/MCP%20SDK-1.32.x-6B21A8.svg)](https://modelcontextprotocol.io)
[![Author](https://img.shields.io/badge/Author-MarwanDevSpace-orange.svg)](https://github.com/MarwanDevSpace)

**الجيل الجديد من خوادم MCP لإنشاء وتحرير وتصميم وتدقيق مستندات Microsoft Word (`.docx`) بالعربية والإنجليزية وثنائية اللغة — بمسار تسلسلي محكم من ٦ مراحل و١٧ أداة (تشمل استوديو Python للرسوم البيانية والمخططات)، و٦ معماريات أغلفة فريدة، وميثاق تشغيل مركزي [`Word.md`](Word.md)، و٤ مهارات متعمقة.**

</div>

---

## لماذا `mcp-word-ar` (`v2.3.0`)؟

بُني **`mcp-word-ar`** من الصفر كنسخة مطوّرة جذرياً ومستقلة تماماً عن الجيل السابق، ومعايَر ميدانياً في `v2.3.0` عبر تحليل **178 مرجع وورد حقيقي** (**116 ملف `.docx`/`.dotx`**، و**40 ثيماً رسمياً من Microsoft Office `.thmx`**، و**22 مرجع مهارات عربية مفتوحة المصدر**):

- **بنية Microsoft Office أصيلة (`theme1.xml` + `compatibilityMode="15"` + `TOC1–TOC3`)**: تسجيل حقيقي لـ `word/theme/theme1.xml` بألوان وخطوط الثيم، وتفعيل محرك Word 2013–365 الحديث، وأنماط فهرس `TOC1–TOC3` مخصصة بعلامات تبويب منقوطة.
- **١٠ ثيمات WCAG 2.1 + ٤ جماليات جداول + ترويسات ثنائية الأطراف**: تشمل `journal_springer_ar` و`consulting_mckinsey` و`heritage_manuscript`، مع `tableStyleVariant` (`academic_booktabs` بلا خطوط عمودية، `executive_filled`، `minimal_borderless`، `striped_grid`) و`headerSecondaryText` / `footerStyle: "dual_sided"`.

- **تعديل موضعي حقيقي بلا فقدان بيانات (True In-Place OOXML DOM)**: فتح وتعديل أي ملف `.docx` موجود على القرص مع الحفاظ التام على محتواه وأنماطه ووسائطه وحواشيه وعلاقاته.
- **تمنطق تصميمي وتباين رياضي `WCAG 2.1` + ١٢ اختصاصاً لغوياً (`word://linguistics/discipline-registers`)**: فحص وتحصين تلقائي لنسب التباين (`>= 7.0:1` للمتن، `>= 4.5:1` للعناوين واللافتات)، وكشف الخطوط المثبّتة، وقواعد بلاغية للعربية والإنجليزية والفرنسية والألمانية والإسبانية، وبروتوكول مراجعة منضبطة قبل وبعد البناء.
- **١٧ كتلة بصرية OOXML + ١٠ رسوم Python عالية الدقة (`word_generate_visual`)**: تشمل `timeline`، `pullQuote`، `statBar`، `checklist`، `codeBlock`، `multiColumnCards`، `kpiGrid`، `twoColumnComparison`، `keyValueMeta`، وإعادة ترقيم مستقلة لكل قائمة (`w:startOverride="1"`)، بالإضافة إلى `radar_chart`، `matrix_2x2`، `timeline_graphic`، `grouped_comparison`، و`process_flow`، و`architecture_diagram`.
- **امتثال صارم لمعيار ECMA-376 وBiDi**: حفظ ترتيب أبناء `<w:pPr>` و`<w:rPr>` وسمات Word (`paraId`/`rsidR`)، فرض خصائص الخط المعقّد (`w:cs`/`w:szCs`/`w:bCs`/`w:lang w:bidi="ar-SA"`)، وحل انحراف العناوين العربية والمختلطة بوضع `ecma_start`.
- **تصيير بصري حقيقي وكشف عيوب فعلي (`Stage 6 Gate`)**: تصدير عبر **Microsoft Word COM** (Windows) أو **LibreOffice** → PDF → **PyMuPDF / pypdfium2 / pdftoppm** إلى `Pages/page_XX.png` مع تحليل حقيقي لعيوب OOXML وكشف الصفحات الأخيرة شبه الفارغة.
- **ميثاق تشغيل موحّد للبيئات المكتبية ([`Word.md`](Word.md))**: جاهز للوضع المباشر في **Antigravity · Claude Desktop · Cursor · Windsurf · Codex · Cline · VS Code**، ومتاح أيضاً عبر المورد الحي `word://master/Word.md` وعبر الأمر `npx -y mcp-word-ar --print-charter > Word.md`.

---

## التسلسل المعماري للمراحل الست (17 Tools)

| المرحلة | الأدوات (`snake_case`) | الغرض الأساسي |
| :--- | :--- | :--- |
| **Stage 1: الاستكشاف والتخطيط** | `word_plan_document` · `word_inspect_document` · `word_extract_markdown` | تخطيط الهوية (`bespokeDesignDirector`) والثيم، فحص OOXML/BiDi والخطوط، واستخراج Markdown مع الجداول والحواشي |
| **Stage 2: التأسيس والتأليف** | `word_create_document` · `word_compose_document` ★ | إنشاء أساس `.docx` أو تأليف مستند كامل بـ 6 أغلفة فريدة وكتل `kpiGrid`/`twoColumnComparison`/`keyValueMeta` + حواشٍ + BiDi |
| **Stage 3: الإثراء والاستوديو البصري** | `word_append_content` · `word_add_table` · `word_add_image` · `word_configure_chrome` · `word_add_footnote` · `word_generate_visual` ★ | إضافات غير هدّامة لأي `.docx` موجود + استوديو Python لتوليد رسوم ومخططات عربية `220–300 DPI` داخل `assets/` |
| **Stage 4: اللغة والقوالب** | `word_repair_arabic_text` · `word_find_replace` · `word_fill_template` | ترقيم عربي أصيل وعزل BiDi وحماية الألف المقصورة، استبدال عابر لتقسيم Runs، وتعبئة قوالب JSON بأمان |
| **Stage 5: جراحة OpenXML** | `word_enforce_bidi` · `word_xml_surgery` | جراحة ECMA-376 BiDi شاملة، وفحص/تعديل أجزاء XML الداخلية مع تحقق Well-Formedness ومعاينة `dryRun` |
| **Stage 6: بوابة الجودة البصرية** | `word_audit_and_render` | تصيير PDF/PNG حقيقي في `Pages/` + تدقيق OOXML وبصري فعلي وتقدير جودة `0–100` |

---

## التثبيت وإعداد عملاء MCP (`mcp_config.json`)

```json
{
  "mcpServers": {
    "mcp-word-ar": {
      "command": "npx",
      "args": ["-y", "mcp-word-ar@latest"],
      "env": {
        "WORKSPACE_ROOT": "C:/path/to/your/workspace"
      }
    }
  }
}
```

### استخراج الميثاق المركزي `Word.md` لأي بيئة سطح مكتب

```bash
npx -y mcp-word-ar --print-charter > Word.md
```

أو اجعل الوكيل يقرأه مباشرة من الخادم عبر المورد القياسي: **`word://master/Word.md`**.

---

## المهارات المتعمقة الأربع (`.agents/skills/`)

| المهارة | التخصص | المراجع والسكربتات المرفقة |
| :--- | :--- | :--- |
| **`arabic-page-architect`** | تصميم الصفحات، الثيمات الستة، الأغلفة، الشبكات، ومخططات الأجناس الثمانية | `page-design-system.md` · `document-blueprints.md` |
| **`arabic-linguistic-craft`** | الرصانة البلاغية، الترقيم العربي، الأرقام، وعزل النصوص الإنجليزية وثنائية اللغة | `arabic-editorial-style.md` · `multilingual-bidi-text.md` |
| **`ooxml-bidi-engineering`** | معيار ECMA-376، ترتيب `<w:pPr>`/`<w:rPr>`، الحواشي اليمينية، والجراحة الآمنة | `ecma376-arabic-ooxml.md` · `scripts/validate_docx_ooxml.py` |
| **`visual-page-qa`** | بروتوكول المعاينة الصورية، تشخيص العيوب، ومعايير نظافة مساحة العمل | `visual-qa-rubric.md` |

---

## English Overview

**`mcp-word-ar` (`v2.3.0`)** is a corpus-calibrated, publication-grade Model Context Protocol (MCP) server for Arabic, English, and bilingual Microsoft Word (`.docx`) engineering. Built on `@modelcontextprotocol/sdk@1.32.x`, `zod@4`, `jszip`, and a dedicated ECMA-376 OOXML engine calibrated against **178 real-world reference assets**, it provides:
- **17 sequentially ordered tools** across 6 deterministic stages with strict `camelCase` parameters, runtime-validated `outputSchema`, and compliant `ToolAnnotations` (`*Hint`).
- **8 live MCP Resources** (including `word://master/Word.md`, `word://design/corpus-benchmarks`, `word://linguistics/discipline-registers`, design themes, archetypes, OOXML spec, skills catalog, and live workspace index) and **6 guided MCP Prompts**.
- **Native Office craft**: genuine `word/theme/theme1.xml`, `compatibilityMode="15"`, branded `TOC1–TOC3` styles, **10 WCAG-hardened themes**, **4 table aesthetics** (`executive_filled`, `academic_booktabs`, `minimal_borderless`, `striped_grid`), **dual-sided tab-stopped headers/footers**, **17 OOXML blocks**, and **10 Python Visual Studio generators**.

---

## التطوير والتحقق المحلي | Development

```bash
npm ci
npm run verify   # typecheck + eslint + clean build + vitest (unit + integration + contract)
```

- **Author**: [MarwanDevSpace](https://github.com/MarwanDevSpace)
- **License**: [MIT](LICENSE)
