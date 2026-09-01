"use strict";
/**
 * RAG Knowledge & Reasoning Engine for Arabic Microsoft Word (mcp-arabic-ms-word)
 *
 * Provides structured semantic retrieval, archetype knowledge, OpenXML BiDi rules,
 * typography constraints, and cognitive execution plans for autonomous document generation.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAGKnowledgeEngine = void 0;
class RAGKnowledgeEngine {
    static archetypes = [
        {
            id: 'official_letter',
            nameAr: 'خطاب رسمي حكومي / تجاري',
            nameEn: 'Official Letter & Administrative Memo',
            keywords: ['خطاب', 'كتاب', 'رسالة', 'مخاطبة', 'مذكرة', 'letter', 'memo', 'إفادة', 'استدعاء'],
            defaultFont: 'Amiri',
            primaryColorHex: '003366',
            heading1SizePt: 16,
            heading2SizePt: 14,
            bodySizePt: 14,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'المملكة العربية السعودية | خطاب رسمي معتمد',
                hasBasmala: true,
                hasMetadataBlock: true,
                hasPreamble: false,
                sections: [
                    { title: 'بسم الله الرحمن الرحيم', level: 1, description: 'البسملة متمركزة في أعلى الخطاب' },
                    { title: 'بيانات المرسل إليه والتحية', level: 2, description: 'سعادة المدير العام المحترم / السلام عليكم ورحمة الله وبركاته' },
                    { title: 'موضوع الخطاب والمتن الرئيسي', level: 2, description: 'شرح الغرض والطلب بدقة وبكشيدة متطابقة' },
                    { title: 'الخاتمة والتحية الختامية', level: 2, description: 'وتفضلوا بقبول فائق الاحترام والتقدير' },
                ],
                hasTable: false,
                hasSignoff: true,
                hasFooter: true,
                footerTemplate: 'خطاب رسمي معتمد',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
        {
            id: 'academic_paper',
            nameAr: 'بحث علمي محكم / ورقة أكاديمية',
            nameEn: 'Academic Research Paper & Thesis',
            keywords: ['بحث', 'ورقة', 'دراسة', 'أكاديمي', 'رسالة', 'ماجستير', 'دكتوراه', 'فصل', 'مبحث', 'مطلب', 'paper', 'research', 'thesis'],
            defaultFont: 'Traditional Arabic',
            primaryColorHex: '003366',
            heading1SizePt: 22,
            heading2SizePt: 16,
            bodySizePt: 14,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'بحث علمي محكم | قسم الدراسات والبحوث',
                hasBasmala: false,
                hasMetadataBlock: true,
                hasPreamble: true,
                sections: [
                    { title: 'عنوان البحث الرئيسي', level: 1, description: 'عنوان البحث بالخط العريض 22pt مع keepNext' },
                    { title: 'المقدمة وأهمية البحث', level: 2, description: 'تأصيل المشكلة والأهداف والدراسات السابقة' },
                    { title: 'المبحث الأول: الإطار النظري والمفاهيمي', level: 2, description: 'التحليل مع الاستشهاد بالآيات المحمية بـ keepLines' },
                    { title: 'المبحث الثاني: الجانب التطبيقي والمناقشة', level: 2, description: 'عرض النتائج والبيانات المجدولة' },
                    { title: 'الخاتمة وأهم التوصيات', level: 2, description: 'النتائج المستخلصة والتوصيات الإجرائية' },
                    { title: 'قائمة المصادر والمراجع', level: 2, description: 'فهرسة المراجع العربية والإنجليزية المعزولة' },
                ],
                hasTable: true,
                tableColumns: [
                    { header: 'م', widthPercent: 10 },
                    { header: 'المتغير / المؤشر', widthPercent: 55 },
                    { header: 'القيمة / الملاحظة', widthPercent: 35 },
                ],
                hasSignoff: false,
                hasFooter: true,
                footerTemplate: 'بحث أكاديمي محكم',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
        {
            id: 'executive_report',
            nameAr: 'تقرير إداري وتنفيذي شامل',
            nameEn: 'Executive & Operational Report',
            keywords: ['تقرير', 'تقرير إداري', 'تقرير أداء', 'تقرير دوري', 'report', 'executive', 'إحصائيات', 'مؤشرات'],
            defaultFont: 'Cairo',
            primaryColorHex: '1F4E78',
            heading1SizePt: 22,
            heading2SizePt: 16,
            bodySizePt: 13,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'التقرير التنفيذي الدوري | الإدارة العامة',
                hasBasmala: false,
                hasMetadataBlock: true,
                hasPreamble: true,
                sections: [
                    { title: '1. الملخص التنفيذي', level: 2, description: 'نظرة عامة على الإنجازات والقرارات' },
                    { title: '2. مؤشرات الأداء الرئيسية (KPIs)', level: 2, description: 'جدول مقارنة الأهداف بالمتحقق' },
                    { title: '3. التحديات وخطط المعالجة', level: 2, description: 'النقاط الحرجة والتدابير التصحيحية' },
                    { title: '4. التوصيات والخطوات المستقبلية', level: 2, description: 'القرارات الاستراتيجية القادمة' },
                ],
                hasTable: true,
                tableColumns: [
                    { header: 'م', widthPercent: 10 },
                    { header: 'مؤشر الأداء', widthPercent: 50 },
                    { header: 'المستهدف', widthPercent: 20 },
                    { header: 'المتحقق', widthPercent: 20 },
                ],
                hasSignoff: true,
                hasFooter: true,
                footerTemplate: 'وثيقة تقرير تنفيذي معتمد',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
        {
            id: 'legal_contract',
            nameAr: 'عقد اتفاقية وشراكة قانونية',
            nameEn: 'Legal Contract & Agreement',
            keywords: ['عقد', 'اتفاقية', 'شراكة', 'شروط', 'contract', 'agreement', 'تعهد', 'التزام'],
            defaultFont: 'Amiri',
            primaryColorHex: '1F4E78',
            heading1SizePt: 20,
            heading2SizePt: 16,
            bodySizePt: 13,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'وثيقة عقد اتفاقية رسمية',
                hasBasmala: false,
                hasMetadataBlock: true,
                hasPreamble: true,
                sections: [
                    { title: 'التمهيد العام', level: 2, description: 'توصيف الطرفين ومحل التعاقد' },
                    { title: 'البند الأول: موضوع العقد ونطاق العمل', level: 3, description: 'الالتزامات الأساسية بدقة قانونية' },
                    { title: 'البند الثاني: المقابل المالي وآلية الدفع', level: 3, description: 'المستحقات وجداول السداد' },
                    { title: 'البند الثالث: مدة العقد وإنهاؤه', level: 3, description: 'سريان الاتفاقية وحالات الفسخ' },
                    { title: 'البند الرابع: السرية وحماية البيانات', level: 3, description: 'التزامات عدم الإفشاء' },
                    { title: 'البند الخامس: القانون الواجب التطبيق وتسوية النزاعات', level: 3, description: 'الاختصاص القضائي والتحكيم' },
                ],
                hasTable: false,
                hasSignoff: true,
                hasFooter: true,
                footerTemplate: 'عقد اتفاقية ملزم للطرفين',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
        {
            id: 'policy_manual',
            nameAr: 'دليل سياسات وإجراءات تشغيلية',
            nameEn: 'Standard Operating Procedures & Policy Manual',
            keywords: ['دليل', 'سياسة', 'إجراءات', 'manual', 'policy', 'sop', 'لائحة', 'تنظيم'],
            defaultFont: 'Cairo',
            primaryColorHex: '1F4E78',
            heading1SizePt: 22,
            heading2SizePt: 16,
            bodySizePt: 13,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'دليل السياسات والإجراءات المعتمدة',
                hasBasmala: false,
                hasMetadataBlock: true,
                hasPreamble: true,
                sections: [
                    { title: '1. الهدف ونطاق التطبيق', level: 2, description: 'الغايات التشغيلية والفئات المستهدفة' },
                    { title: '2. التعريفات والمصطلحات', level: 2, description: 'شرح المفاهيم الفنية والتنظيمية' },
                    { title: '3. مصفوفة الصلاحيات والمسؤوليات', level: 2, description: 'جدول الأدوار والمسؤولين' },
                    { title: '4. خطوات سير العمل (Workflow)', level: 2, description: 'التسلسل الإجرائي المعتمد' },
                ],
                hasTable: true,
                tableColumns: [
                    { header: 'الخطوة', widthPercent: 15 },
                    { header: 'الإجراء', widthPercent: 55 },
                    { header: 'المسؤول', widthPercent: 30 },
                ],
                hasSignoff: false,
                hasFooter: true,
                footerTemplate: 'دليل سياسات وإجراءات داخلي معتمد',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
        {
            id: 'meeting_minutes',
            nameAr: 'محضر اجتماع وقرارات مجلس',
            nameEn: 'Meeting Minutes & Board Resolutions',
            keywords: ['محضر', 'اجتماع', 'جلسة', 'minutes', 'مجلس', 'لجنة', 'وقائع'],
            defaultFont: 'Amiri',
            primaryColorHex: '1F4E78',
            heading1SizePt: 20,
            heading2SizePt: 15,
            bodySizePt: 13,
            lineSpacing: 1.25,
            structure: {
                hasHeader: true,
                headerTemplate: 'محضر اجتماع رسمي | إدارة الجلسات',
                hasBasmala: true,
                hasMetadataBlock: true,
                hasPreamble: false,
                sections: [
                    { title: 'بيانات الاجتماع والحضور', level: 2, description: 'التاريخ، المكان، أسماء الحاضرين والمعتذرين' },
                    { title: 'جدول الأعمال (Agenda)', level: 2, description: 'الموضوعات المطروحة للنقاش' },
                    { title: 'المداولات والقرارات المتخذة', level: 2, description: 'القرارات المصوت عليها' },
                    { title: 'المهام والتكليفات', level: 2, description: 'جدول المهام والمسؤولين ومواعيد التسليم' },
                ],
                hasTable: true,
                tableColumns: [
                    { header: 'م', widthPercent: 10 },
                    { header: 'المهمة المكلف بها', widthPercent: 50 },
                    { header: 'المسؤول', widthPercent: 20 },
                    { header: 'تاريخ الإنجاز', widthPercent: 20 },
                ],
                hasSignoff: true,
                hasFooter: true,
                footerTemplate: 'محضر اجتماع معتمد',
            },
            openXmlRules: {
                headingKeepNext: true,
                headingPhysicalRight: true,
                bodyBidiJustify: true,
                verseKeepLines: true,
                isolateEnglish: true,
            },
        },
    ];
    /**
     * Retrieves semantic archetype knowledge and constructs a step-by-step reasoning plan
     */
    static retrieveContext(query) {
        const queryLower = query.toLowerCase();
        let bestMatch = this.archetypes[0];
        let maxMatches = 0;
        for (const archetype of this.archetypes) {
            let matches = 0;
            for (const kw of archetype.keywords) {
                if (queryLower.includes(kw.toLowerCase())) {
                    matches += 2;
                }
            }
            if (matches > maxMatches) {
                maxMatches = matches;
                bestMatch = archetype;
            }
        }
        const confidenceScore = maxMatches > 0 ? Math.min(0.98, 0.6 + maxMatches * 0.1) : 0.75;
        const reasoningPlan = [
            `1. Intent Grounding: Identified target document archetype as '${bestMatch.nameAr}' (${bestMatch.nameEn}).`,
            `2. Typography Selection: Applying font '${bestMatch.defaultFont}', 1.25x line spacing, RTL bidi flow, and primary color '#${bestMatch.primaryColorHex}'.`,
            `3. Structural Layout: Constructing header (${bestMatch.structure.hasHeader ? 'Enabled' : 'Disabled'}), ${bestMatch.structure.sections.length} structured sections, table data (${bestMatch.structure.hasTable ? 'Present' : 'None'}), and footer page numbers.`,
            `4. OpenXML BiDi Surgery: Enforcing <w:jc w:val="right"/> + <w:keepNext/> on headings (NO <w:bidi/> in pPr), <w:bidi/> + <w:jc w:val="both"/> on body, <w:keepLines/> on Quranic verses/Hadiths, and strict LTR for English sections.`,
            `5. Quality Verification: Running 'audit_and_render_document_pages' to generate high-res PNG images in 'Pages/' folder and calculate layout integrity score.`,
        ];
        const recommendedToolChain = [
            {
                tool: 'resolve_and_execute_document_intent',
                action: 'Autonomous Document Synthesis',
                parametersSummary: `prompt: "${query.substring(0, 50)}...", archetype: "${bestMatch.id}", defaultFont: "${bestMatch.defaultFont}"`,
            },
            {
                tool: 'enforce_arabic_bidi_and_typography',
                action: 'OpenXML BiDi Surgery Pass',
                parametersSummary: 'fix_headings_alignment: true, justify_body_paragraphs: true, prevent_verse_splitting: true',
            },
            {
                tool: 'audit_and_render_document_pages',
                action: 'Visual Layout Audit & Page Preview',
                parametersSummary: 'output_folder_name: "Pages", dpi: 150, detect_layout_defects: true',
            },
        ];
        return {
            query,
            matchedArchetype: bestMatch,
            confidenceScore,
            reasoningPlan,
            recommendedToolChain,
            typographyRules: {
                fontFamily: bestMatch.defaultFont,
                lineSpacing: bestMatch.lineSpacing,
                direction: 'rtl',
                justification: 'both',
            },
        };
    }
    static getAllArchetypes() {
        return this.archetypes;
    }
}
exports.RAGKnowledgeEngine = RAGKnowledgeEngine;
//# sourceMappingURL=rag_knowledge_engine.js.map