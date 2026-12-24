<div align="center">

<img src="assets/ms-ar.png" alt="mcp-word-ar Logo" width="180" style="border-radius: 16px; margin-bottom: 14px;" />

# `mcp-word-ar` — خادم وميثاق هندسة مستندات وورد العربية الاحترافية

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.2.0-1B365D.svg)](package.json)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.18.0-brightgreen.svg)](https://nodejs.org/)
[![MCP SDK](https://img.shields.io/badge/MCP%20SDK-1.32.x-6B21A8.svg)](https://modelcontextprotocol.io)
[![Author](https://img.shields.io/badge/Author-MarwanDevSpace-orange.svg)](https://github.com/MarwanDevSpace)

**الجيل الجديد من خوادم MCP لإنشاء وتحرير وتصميم وتدقيق مستندات Microsoft Word (`.docx`) بالعربية والإنجليزية وثنائية اللغة — بمسار تسلسلي محكم من ٦ مراحل و١٧ أداة (تشمل استوديو Python للرسوم البيانية والمخططات)، و٦ معماريات أغلفة فريدة، وميثاق تشغيل مركزي [`Word.md`](Word.md)، و٤ مهارات متعمقة.**

</div>

---

## لماذا `mcp-word-ar` (`v2.2.0`)؟

بُني **`mcp-word-ar`** من الصفر كنسخة مطوّرة جذرياً ومستقلة تماماً عن الجيل السابق لتجاوز كل قيود التحرير السطحي والوصول إلى مستوى **دور النشر والمؤسسات الرسمية**:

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

**`mcp-word-ar` (`v2.0.0`)** is a publication-grade Model Context Protocol (MCP) server for Arabic, English, and bilingual Microsoft Word (`.docx`) engineering. Built on `@modelcontextprotocol/sdk@1.32.x`, `zod@4`, `jszip`, and a dedicated ECMA-376 OOXML engine, it provides:
- **16 sequentially ordered tools** across 6 deterministic stages with strict `camelCase` parameters, runtime-validated `outputSchema`, and compliant `ToolAnnotations` (`*Hint`).
- **6 live MCP Resources** (including `word://master/Word.md`, design themes, archetypes, OOXML spec, skills catalog, and live workspace index) and **6 guided MCP Prompts**.
- **True non-destructive in-place editing** of any existing `.docx` archive, **split-run-aware find & replace**, **real OOXML footnotes with RTL separator**, **Arabic-Indic & Abjad lists**, and **real multi-backend visual rendering** (Microsoft Word COM / LibreOffice → PDF → PyMuPDF / pypdfium2 / pdftoppm).

---

## التطوير والتحقق المحلي | Development

```bash
npm ci
npm run verify   # typecheck + eslint + clean build + vitest (unit + integration + contract)
```

- **Author**: [MarwanDevSpace](https://github.com/MarwanDevSpace)
- **License**: [MIT](LICENSE)
