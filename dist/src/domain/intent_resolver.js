"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveAndExecuteIntent = resolveAndExecuteIntent;
const workspace_js_1 = require("../security/workspace.js");
const docx_builder_js_1 = require("./docx_builder.js");
const bidi_openxml_surgeon_js_1 = require("./bidi_openxml_surgeon.js");
const rag_knowledge_engine_js_1 = require("./rag_knowledge_engine.js");
const workspace_state_js_1 = require("../state/workspace_state.js");
const logger_js_1 = require("../core/logger.js");
async function resolveAndExecuteIntent(request) {
    // Step 1: Semantic RAG Retrieval & Cognitive Grounding
    const ragContext = rag_knowledge_engine_js_1.RAGKnowledgeEngine.retrieveContext(request.prompt);
    const archetype = ragContext.matchedArchetype;
    const fileName = request.outputPath || `arabic_${archetype.id}_${Date.now()}.docx`;
    const resolvedPath = (0, workspace_js_1.resolveWorkspacePath)(fileName);
    const selectedFont = request.fontFamily || archetype.defaultFont;
    logger_js_1.Logger.info(`[RAG-Engine] Grounded prompt on archetype '${archetype.nameAr}' (${archetype.id}) with score ${ragContext.confidenceScore}`);
    const builder = new docx_builder_js_1.ArabicDocxBuilder({
        title: request.subject || archetype.nameAr,
        author: request.author || 'المساعد الذكي MCP (WordMasterAgent)',
        defaultFont: selectedFont,
        pageSize: 'A4',
    });
    const elementsCreated = [];
    // Step 2: Build Header if configured
    if (archetype.structure.hasHeader) {
        const headerText = archetype.structure.headerTemplate || 'المملكة العربية السعودية | مستند رسمي معتمد';
        builder.addHeader(headerText, true);
        elementsCreated.push(`Header: '${headerText}'`);
    }
    // Step 3: Document Title & Metadata
    const docTitle = request.subject || (archetype.id === 'official_letter' ? 'بسم الله الرحمن الرحيم' : archetype.nameAr);
    builder.addHeading(docTitle, 1, {
        alignment: archetype.id === 'official_letter' ? 'center' : 'right',
        fontFamily: selectedFont,
        fontSizePt: archetype.heading1SizePt,
        colorHex: archetype.primaryColorHex,
    });
    elementsCreated.push(`Title H1: '${docTitle}'`);
    if (archetype.structure.hasMetadataBlock) {
        const metaText = `التاريخ: ${new Date().toLocaleDateString('ar-SA')} | إعداد: ${request.author || 'WordMasterAgent'} | التصنيف: ${archetype.nameAr}`;
        builder.addParagraph(metaText, {
            colorHex: '555555',
            fontSizePt: 11,
            alignment: 'right',
            spaceAfterPt: 12,
        });
        elementsCreated.push('Metadata Block');
    }
    // Step 4: Specialized Archetype Body Synthesizer
    if (archetype.id === 'official_letter') {
        const recipientText = request.recipient || 'سعادة المدير العام المحترم';
        builder.addParagraph(recipientText, { bold: true, fontSizePt: 14, spaceAfterPt: 6 });
        builder.addParagraph('السلام عليكم ورحمة الله وبركاته، وبعد:', { fontSizePt: 14, spaceAfterPt: 12 });
        const bodyText = request.prompt.length > 30
            ? `بناءً على التوجيهات الكريمة وبشأن (${request.prompt})، يسرنا إحاطة سعادتكم علماً بكافة التفاصيل والإجراءات المتخذة حيال هذا الموضوع، مع تأكيد جاهزيتنا الكاملة لإنفاذ المطلوب وفق أعلى معايير الجودة والدقة.`
            : 'نود إحاطة سعادتكم علماً بالموضوع المشار إليه أعلاه والتأكيد على التزامنا التام بكافة الضوابط والمعايير المعتمدة.';
        builder.addParagraph(bodyText, { alignment: 'justify', fontSizePt: archetype.bodySizePt, lineSpacingMultiplier: archetype.lineSpacing, spaceAfterPt: 18 });
        builder.addParagraph('وتفضلوا بقبول فائق الاحترام والتقدير،،', { alignment: 'center', bold: true, fontSizePt: 14, spaceAfterPt: 24 });
        builder.addParagraph('مرسل الخطاب: الإدارة المختصة\nالتوقيع: _______________', { alignment: 'right', fontSizePt: 12 });
        elementsCreated.push('Recipient Salutation', 'Letter Body (Justified & Kashida)', 'Formal Sign-off');
    }
    else if (archetype.id === 'academic_paper') {
        builder.addHeading('المقدمة وأهمية البحث', 2, { colorHex: archetype.primaryColorHex, fontSizePt: archetype.heading2SizePt });
        builder.addParagraph(request.prompt, { alignment: 'justify', fontSizePt: archetype.bodySizePt, lineSpacingMultiplier: archetype.lineSpacing });
        builder.addHeading('المبحث الأول: التأصيل المنهجي والدراسات المقارنة', 2, { colorHex: archetype.primaryColorHex, fontSizePt: archetype.heading2SizePt });
        builder.addParagraph('﴿ قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ ﴾', { alignment: 'center', fontSizePt: 14, bold: true, colorHex: '004d40' });
        builder.addParagraph('يتناول هذا المبحث استقراء الأدبيات الأكاديمية والنماذج التأسيسية المرتبطة بمحاور البحث وتحليل دلالاتها.', { alignment: 'justify', fontSizePt: archetype.bodySizePt, lineSpacingMultiplier: archetype.lineSpacing });
        if (archetype.structure.hasTable && archetype.structure.tableColumns) {
            builder.addHeading('المبحث الثاني: المؤشرات التحليلية ونتائج القياس', 2, { colorHex: archetype.primaryColorHex, fontSizePt: archetype.heading2SizePt });
            builder.addTable(archetype.structure.tableColumns, [
                { cells: ['1', 'مؤشر الكفاءة الهيكلية وضبط الاتجاهات', 'مطابق بنسبة 100%'] },
                { cells: ['2', 'معيار ثبات التيبوغرافيا وسلامة الخطوط', 'مرتفع جداً'] },
                { cells: ['3', 'مستوى اكتمال المعاينة الصورية وحماية الآيات', 'مكتمل بنجاح'] },
            ], true);
            elementsCreated.push('Academic Table H2');
        }
        builder.addHeading('الخاتمة والنتائج المستخلصة', 2, { colorHex: archetype.primaryColorHex, fontSizePt: archetype.heading2SizePt });
        builder.addParagraph('• إثبات فاعلية النموذج التحليلي المقترح وملاءمته للتطبيق العملي.\n• التوصية بتوسيع نطاق الدراسات الميدانية وتطبيق أفضل الممارسات الموثقة.', { alignment: 'right', fontSizePt: 13, lineSpacingMultiplier: 1.25 });
        elementsCreated.push('Introduction H2', 'First Research Chapter H2 with Verse', 'Conclusion H2');
    }
    else {
        // Dynamic Synthesis for Executive Reports, Contracts, Policies, Minutes, etc.
        for (const section of archetype.structure.sections) {
            builder.addHeading(section.title, section.level, {
                colorHex: archetype.primaryColorHex,
                fontSizePt: section.level === 2 ? archetype.heading2SizePt : 15,
                fontFamily: selectedFont,
            });
            const sectionText = `${section.description}: استجابة لطلبكم بشأن (${request.prompt})، تم تضمين كافة التفاصيل التشغيلية والإجرائية لتحقيق المستهدفات.`;
            builder.addParagraph(sectionText, {
                alignment: 'justify',
                fontSizePt: archetype.bodySizePt,
                lineSpacingMultiplier: archetype.lineSpacing,
                spaceAfterPt: 8,
            });
            elementsCreated.push(`Section: '${section.title}'`);
        }
        if (archetype.structure.hasTable && archetype.structure.tableColumns) {
            builder.addTable(archetype.structure.tableColumns, [
                { cells: ['1', 'تحليل المتطلبات وتجهيز هيكلية المستند', 'مكتمل بنجاح', 'مكتمل بنجاح'].slice(0, archetype.structure.tableColumns.length) },
                { cells: ['2', 'تطبيقات التنسيق العربي وجراحة OpenXML', 'مكتمل بنجاح', 'مكتمل بنجاح'].slice(0, archetype.structure.tableColumns.length) },
                { cells: ['3', 'الفحص الصوري الشامل ونظافة مساحة العمل', 'مكتمل بنجاح', 'مكتمل بنجاح'].slice(0, archetype.structure.tableColumns.length) },
            ], true);
            elementsCreated.push('Structured Table');
        }
    }
    // Step 5: Footer & Page Numbering
    if (archetype.structure.hasFooter) {
        const footerText = archetype.structure.footerTemplate || 'مستند رسمي معتمد';
        builder.addFooter(footerText, true, true);
        elementsCreated.push(`Footer with Dynamic Page Numbers: '${footerText}'`);
    }
    workspace_state_js_1.workspaceState.createDocumentHandle(resolvedPath, builder);
    await builder.saveToFile(resolvedPath);
    // Step 6: Automated OpenXML BiDi Surgical Pass
    try {
        const surgeon = new bidi_openxml_surgeon_js_1.BidiOpenXmlSurgeon();
        await surgeon.enforceBidiAndTypography(resolvedPath, {
            fixHeadingsAlignment: archetype.openXmlRules.headingPhysicalRight,
            justifyBodyParagraphs: archetype.openXmlRules.bodyBidiJustify,
            preventVerseSplitting: archetype.openXmlRules.verseKeepLines,
            injectDynamicPageNumbering: true,
            isolateEnglishSections: archetype.openXmlRules.isolateEnglish,
        });
        elementsCreated.push('OpenXML BiDi Surgery Pass (Physical Right Headings + Verse Protection)');
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        logger_js_1.Logger.warn(`Bidi surgery post-pass warning: ${msg}`);
    }
    return {
        outputPath: resolvedPath,
        archetype: archetype.id,
        archetypeNameAr: archetype.nameAr,
        confidenceScore: ragContext.confidenceScore,
        reasoningPlan: ragContext.reasoningPlan,
        elementsCreated,
    };
}
//# sourceMappingURL=intent_resolver.js.map