import { z } from 'zod';
export function registerAllWordPrompts(server) {
    server.registerPrompt('design_arabic_research_paper', {
        title: 'Design Peer-Reviewed Arabic Research Paper / Thesis',
        description: 'End-to-end 6-stage workflow for authoring a peer-reviewed Arabic academic or Islamic research paper with Cover Page, TOC, Quranic/Hadith callouts, RTL footnotes, isolated English abstract, and Pages/ visual audit.',
        argsSchema: {
            title: z.string().describe('Research paper title (عنوان البحث)'),
            author: z.string().describe('Researcher / author name'),
            institution: z.string().optional().describe('University / college / center name'),
            outputPath: z.string().describe('Target .docx path inside workspace'),
        },
    }, async ({ title, author, institution, outputPath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `اتبع تسلسل المراحل الست في ميثاق Word.md لبناء بحث علمي عربي محكّم عالي الرصانة:
- العنوان: ${title}
- الباحث: ${author}
- الجهة الأكاديمية: ${institution || 'قسم الدراسات العليا والبحث العلمي'}
- المسار المستهدف: ${outputPath}

التسلسل الإلزامي:
1. [Stage 1] استدعِ \`word_plan_document\` بالملخص الأكاديمي وثيم \`academic_islamic\`.
2. [Stage 2] استدعِ \`word_compose_document\` بهيكل كامل: غلاف أكاديمي رسمي (\`coverPage\`) + \`differentFirstPage: true\` + فهرس محتويات (\`includeToc: true\`) + مستخلص عربي ومستخلص إنجليزي معزول (\`direction: "ltr"\`) + مقدمة + مبحثين بمطالب + صناديق آيات/أحاديث (\`callout\` variant \`verse\`/\`hadith\`) + جدول مقارن RTL + خاتمة وتوصيات بقائمة عربية هندية (\`arabic_indic\`) + مصادر ومراجع + حواشٍ سفلية موثّقة (\`footnotes\`).
3. [Stage 4] راجع الصياغة بـ \`word_repair_arabic_text\` لتأكيد علامات الترقيم العربية (\`، ؛ ؟\`) وتوحيد الأرقام الشرقية.
4. [Stage 5] تأكد من \`word_enforce_bidi\` (\`headingBidiMode: "ecma_start"\`, \`fixFootnoteSeparators: true\`).
5. [Stage 6] نفّذ \`word_audit_and_render\` وافحص صور \`Pages/\` بصرياً قبل التسليم النهائي.`,
                },
            },
        ],
    }));
    server.registerPrompt('draft_official_arabic_letter', {
        title: 'Draft Official Arabic Ministerial / Executive Letter (خطاب رسمي)',
        description: 'Produces a dignified, single-page-balanced official Arabic letter (خطاب رسمي) using Royal Diwani theme, Basmala, recipient hierarchy, eloquent prose, and borderless RTL signature block.',
        argsSchema: {
            recipient: z.string().describe('Official recipient title & name'),
            subject: z.string().describe('Letter subject (الموضوع)'),
            sender: z.string().describe('Sender name and official title'),
            outputPath: z.string().describe('Target .docx file path'),
        },
    }, async ({ recipient, subject, sender, outputPath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `أنشئ خطاباً عربياً رسمياً رصيناً متقن التصميم عبر أدوات mcp-word-ar:
- المخاطَب: ${recipient}
- الموضوع: ${subject}
- المرسل: ${sender}
- الملف: ${outputPath}

التعليمات الدقيقة:
1. استدعِ \`word_compose_document\` بثيم \`royal_diwani\` وإطار \`institutional\` وترقيم \`arabic_of_total\`.
2. رتّب الصفحة بعناية: البسملة متمركزة، سطر التاريخ والرقم، خطاب المخاطَب والتحية الافتتاحية، متن بليغ محاذٍ (\`justify\`) خالٍ من الحشو، عبارة الختام، وشبكة توقيع نظيفة (\`signatureBlock\`).
3. نفّذ \`word_audit_and_render\` وتأكد أن الخطاب متوازن على صفحة واحدة (أو صفحتين متزنتين دون تسرب التوقيع منفرداً إلى صفحة فارغة).`,
                },
            },
        ],
    }));
    server.registerPrompt('build_executive_arabic_report', {
        title: 'Build Executive Arabic Report & KPI Dashboard Document',
        description: 'Builds a sleek modern executive report using modern_executive (Cairo + Segoe UI), cover page, executive summary callout, repeating-header KPI tables, and action roadmap.',
        argsSchema: {
            reportTitle: z.string().describe('Executive report title'),
            author: z.string().describe('Preparing team or executive author'),
            outputPath: z.string().describe('Target .docx file path'),
        },
    }, async ({ reportTitle, author, outputPath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `ابنِ تقريراً تنفيذياً عربياً بمستوى النشر الاحترافي عبر \`mcp-word-ar\`:
- عنوان التقرير: ${reportTitle}
- الجهة المُعِدّة: ${author}
- الملف: ${outputPath}

التسلسل:
1. خطّط بـ \`word_plan_document\` مع ثيم \`modern_executive\`.
2. ألّف المستند بـ \`word_compose_document\` شاملاً غلافاً تنفيذياً، فهرس محتويات، صندوق «الملخص التنفيذي» (\`callout\` variant \`summary\`)، جدول مؤشرات الأداء KPIs (\`table\` مع \`caption\`)، قائمة التحديات والمعالجات، وخارطة القرارات والتوصيات.
3. شغّل \`word_audit_and_render\` وتحقق من خلو الصفحات من العناوين اليتيمة والصفحات شبه الفارغة.`,
                },
            },
        ],
    }));
    server.registerPrompt('draft_arabic_legal_contract', {
        title: 'Draft Binding Arabic Legal Contract / Agreement',
        description: 'Drafts a formal, high-contrast Arabic legal contract with numbered clauses, defined parties, legal notices, dual-party RTL signature grid, and mandatory "صفحة X من Y" pagination.',
        argsSchema: {
            contractTitle: z.string().describe('Contract / agreement title'),
            firstParty: z.string().describe('First party legal name'),
            secondParty: z.string().describe('Second party legal name'),
            outputPath: z.string().describe('Target .docx path'),
        },
    }, async ({ contractTitle, firstParty, secondParty, outputPath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `صُغ عقداً قانونياً عربياً محكماً عبر \`mcp-word-ar\`:
- العنوان: ${contractTitle}
- الطرف الأول: ${firstParty}
- الطرف الثاني: ${secondParty}
- المسار: ${outputPath}

استخدم ثيم \`legal_formal\` مع ترقيم إلزامي \`arabic_of_total\` في كل صفحة (دون \`differentFirstPage\`)، وديباجة قانونية دقيقة، وتمهيد، ومواد مرقّمة بعناوين H2 مرتبطة بفقراتها بـ \`keepNext\`، وجدول توقيع ثنائي متناظر (\`signatureBlock\`) في الختام، ثم افحصه بـ \`word_audit_and_render\`.`,
                },
            },
        ],
    }));
    server.registerPrompt('audit_and_repair_arabic_docx', {
        title: 'Deep Forensic Audit & Repair of an Existing Arabic DOCX',
        description: 'Inspects an existing .docx non-destructively, repairs Arabic punctuation, enforces ECMA-376 BiDi & Complex-Script fonts, validates XML well-formedness, and renders Pages/ for visual verification.',
        argsSchema: {
            filePath: z.string().describe('Path to existing .docx file to audit and repair'),
        },
    }, async ({ filePath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `نفّذ فحصاً جنائياً وإصلاحاً شاملاً غير هدّام للمستند الموجود: \`${filePath}\`:
1. [Stage 1] استدعِ \`word_inspect_document\` لقراءة البنية والخطوط وحالة BiDi والعلاقات.
2. [Stage 4] عند الحاجة لإصلاح علامات الترقيم أو المسافات استدعِ \`word_repair_arabic_text\` بوضع \`filePath\`.
3. [Stage 5] استدعِ \`word_enforce_bidi\` (\`headingBidiMode: "ecma_start"\`, \`fixTablesRtl: true\`, \`fixFootnoteSeparators: true\`) ثم \`word_xml_surgery\` بوضع \`validate_ooxml\`.
4. [Stage 6] استدعِ \`word_audit_and_render\` لتوليد صور \`Pages/\` وتقديم تقرير قبل/بعد واضح.`,
                },
            },
        ],
    }));
    server.registerPrompt('bilingual_arabic_english_document', {
        title: 'Compose Harmonized Bilingual Arabic-English Specification / Proposal',
        description: 'Builds a clean bilingual Arabic + English document using bilingual_tech theme (IBM Plex Sans Arabic + Segoe UI), isolated LTR English blocks, Unicode BiDi isolates around inline terms, and visual QA.',
        argsSchema: {
            titleAr: z.string().describe('Arabic document title'),
            titleEn: z.string().describe('English document title'),
            outputPath: z.string().describe('Target .docx path'),
        },
    }, async ({ titleAr, titleEn, outputPath }) => ({
        messages: [
            {
                role: 'user',
                content: {
                    type: 'text',
                    text: `أنشئ وثيقة ثنائية اللغة (عربي / إنجليزي) متناغمة بصرياً عبر \`mcp-word-ar\`:
- العنوان العربي: ${titleAr}
- English Title: ${titleEn}
- الملف: ${outputPath}

استخدم ثيم \`bilingual_tech\` مع عزل المقاطع الإنجليزية بـ \`direction: "ltr"\`، وعزل المصطلحات الإنجليزية المضمّنة داخل الجمل العربية باستخدام \`word_repair_arabic_text\` (\`injectBidiIsolates: true\`)، ثم تحقق عبر \`word_enforce_bidi\` و\`word_audit_and_render\`.`,
                },
            },
        ],
    }));
}
//# sourceMappingURL=index.js.map