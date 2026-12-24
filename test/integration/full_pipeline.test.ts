import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createWordArServer } from '../../src/server.js';

describe('Integration: Full 6-Stage Publication Pipeline & Non-Destructive In-Place Editing', () => {
  const tmpDir = path.join(process.cwd(), '.tmp-test-integration');
  const composedDocx = path.join(tmpDir, 'arabic_academic_showcase.docx');
  const templateDocx = path.join(tmpDir, 'khatab_template.docx');
  const filledDocx = path.join(tmpDir, 'khatab_filled.docx');

  let client: Client;

  beforeAll(async () => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.mkdirSync(tmpDir, { recursive: true });

    const server = createWordArServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);

    client = new Client({ name: 'mcp-word-ar-integration-test', version: '1.0.0' });
    await client.connect(clientTransport);
  });

  afterAll(async () => {
    await client?.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  async function callJson(name: string, args: Record<string, unknown>) {
    const res = await client.callTool({ name, arguments: args });
    return {
      isError: Boolean(res.isError),
      envelope: res.structuredContent as Record<string, unknown>,
    };
  }

  it('executes Stages 1–6 end-to-end with zero data loss and real visual rendering', async () => {
    // Stage 1: Plan
    const plan = await callJson('word_plan_document', {
      brief: 'بحث علمي أكاديمي محكم عن هندسة المستندات العربية والذكاء الاصطناعي',
    });
    expect(plan.isError).toBe(false);
    expect((plan.envelope.data as Record<string, Record<string, unknown>>).matchedArchetype.id).toBe('academic_research');

    // Stage 2: Atomic Compose (Cover + TOC + Headings + Paragraphs + Lists + Verse Callout + Table + English Abstract + Footnote + Signature)
    const composed = await callJson('word_compose_document', {
      filePath: composedDocx,
      theme: 'academic_islamic',
      pageSize: 'A4',
      title: 'هندسة المستندات العربية الاحترافية',
      author: 'مروان عبد الحافظ',
      coverPage: {
        institution: 'مركز أبحاث الذكاء الاصطناعي واللغة العربية',
        eyebrow: 'دراسة علمية محكّمة',
        title: 'هندسة المستندات العربية الاحترافية في بيئة OpenXML',
        subtitle: 'منهجية متكاملة لضبط BiDi والتيبوغرافيا والتدقيق البصري',
        author: 'مروان عبد الحافظ',
        date: '١٤٤٨ هـ / ٢٠٢٦ م',
        referenceNumber: 'AR-2026-01',
      },
      includeToc: true,
      headerFooter: {
        headerText: 'هندسة المستندات العربية الاحترافية',
        footerText: 'دراسة علمية محكّمة',
        pageNumberStyle: 'arabic_of_total',
        differentFirstPage: true,
      },
      footnotes: [
        { id: 1, text: 'معيار ECMA-376 الجزء الأول الخاص بـ WordprocessingML، الطبعة الخامسة.' },
      ],
      blocks: [
        { type: 'heading', level: 1, text: 'المستخلص (Abstract)', bottomRule: true },
        {
          type: 'paragraph',
          alignment: 'justify',
          runs: [
            { text: 'تتناول هذه الدراسة المنهجية القياسية لضبط مستندات Microsoft Word العربية وفق معيار ' },
            { text: 'ECMA-376', direction: 'ltr', bold: true },
            { text: ' مع ضمان سلامة اتجاه القراءة وحماية النصوص التراثية.', footnoteRefId: 1 },
          ],
        },
        {
          type: 'paragraph',
          direction: 'ltr',
          alignment: 'left',
          text: 'Abstract: This study establishes an ECMA-376 compliant engineering methodology for Arabic and bilingual Microsoft Word documents.',
        },
        { type: 'heading', level: 1, text: 'المبحث الأول: التأصيل المنهجي وضبط النصوص', bottomRule: true },
        {
          type: 'callout',
          variant: 'verse',
          text: '﴿ قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ ﴾',
          source: '[سورة الزمر: ٩]',
        },
        {
          type: 'list',
          style: 'arabic_indic',
          items: [
            { boldPrefix: 'توحيد الخطوط المعقدة: ', text: 'تعيين خصائص w:cs وw:szCs وw:lang لكل مقطع عربي.' },
            { boldPrefix: 'حماية العناوين والآيات: ', text: 'استخدام keepNext للعناوين وkeepLines للآيات والأحاديث.' },
            { boldPrefix: 'المعاينة البصرية الصارمة: ', text: 'التحقق من الصفحات المصيّرة داخل مجلد Pages/.' },
          ],
        },
        {
          type: 'table',
          caption: 'جدول (١): مقارنة معايير الجودة قبل التطوير وبعده',
          isRtl: true,
          columns: [
            { header: 'م', widthPercent: 10, alignment: 'center' },
            { header: 'المعيار الهندسي', widthPercent: 50 },
            { header: 'الإصدار الجديد', widthPercent: 40, alignment: 'center' },
          ],
          rows: [
            { cells: ['١', 'تعديل المستندات الموجودة بلا فقدان بيانات', 'مدعوم بالكامل'] },
            { cells: ['٢', 'الحواشي السفلية بفاصل يميني', 'مدعوم بالكامل'] },
          ],
        },
        {
          type: 'signatureBlock',
          parties: [
            { role: 'الباحث الرئيسي', name: 'مروان عبد الحافظ', title: 'مهندس أنظمة الذكاء الاصطناعي' },
            { role: 'المراجع العلمي', name: 'لجنة التحكيم الأكاديمي', title: 'قسم اللغة العربية والتقنية' },
          ],
        },
      ],
    });
    expect(composed.isError).toBe(false);
    expect(fs.existsSync(composedDocx)).toBe(true);

    // Stage 3: Non-Destructive In-Place Appending, Image Embedding & Extra Footnote!
    const appended = await callJson('word_append_content', {
      filePath: composedDocx,
      theme: 'academic_islamic',
      blocks: [
        { type: 'heading', level: 2, text: 'ملحق إضافي تم إلحاقه موضعياً دون المساس بالأصل' },
        { type: 'paragraph', text: 'تؤكد هذه الفقرة أن التعديل الموضعي يحفظ كامل المحتوى السابق.' },
      ],
    });
    expect(appended.isError).toBe(false);

    // Embed real logo image from assets/ms-ar.png
    const logoPath = path.join(process.cwd(), 'assets', 'ms-ar.png');
    if (fs.existsSync(logoPath)) {
      const imgRes = await callJson('word_add_image', {
        filePath: composedDocx,
        imagePath: logoPath,
        widthPx: 180,
        caption: 'شكل (١): شعار مشروع mcp-word-ar',
        theme: 'academic_islamic',
      });
      expect(imgRes.isError).toBe(false);
    }

    const fnRes = await callJson('word_add_footnote', {
      filePath: composedDocx,
      footnoteText: 'حاشية مضافة موضعياً في المرحلة الثالثة للتحقق من سلامة الترقيم.',
      anchorText: 'التعديل الموضعي',
      theme: 'academic_islamic',
    });
    expect(fnRes.isError).toBe(false);
    expect((fnRes.envelope.data as Record<string, unknown>).footnoteId).toBe(2);

    // Stage 4: Split-run-aware Find & Replace + Template Fill
    const frRes = await callJson('word_find_replace', {
      filePath: composedDocx,
      find: 'كامل المحتوى السابق',
      replace: 'كامل المحتوى والأصول السابقة بدقة ١٠٠٪',
    });
    expect(frRes.isError).toBe(false);
    expect((frRes.envelope.data as Record<string, unknown>).totalReplacements).toBe(1);

    // Stage 5: Validate all XML parts via word_xml_surgery + Enforce BiDi
    const xmlVal = await callJson('word_xml_surgery', {
      filePath: composedDocx,
      action: 'validate_ooxml',
    });
    expect(xmlVal.isError).toBe(false);
    expect((xmlVal.envelope.data as Record<string, unknown>).valid).toBe(true);

    // Verify independent Python ECMA-376 validator script passes with 0 errors!
    const validatorScript = path.join(
      process.cwd(),
      '.agents',
      'skills',
      'ooxml-bidi-engineering',
      'scripts',
      'validate_docx_ooxml.py'
    );
    const pyOut = execFileSync('python', [validatorScript, composedDocx], { encoding: 'utf8' });
    const pyReport = JSON.parse(pyOut) as { valid: boolean; stats: { pPrOrderViolations: number; brokenRelationships: number } };
    expect(pyReport.valid).toBe(true);
    expect(pyReport.stats.pPrOrderViolations).toBe(0);
    expect(pyReport.stats.brokenRelationships).toBe(0);

    // Stage 1.2 & 1.3: Verify Inspection & High-Fidelity Markdown confirm NOTHING was lost!
    const inspect = await callJson('word_inspect_document', { filePath: composedDocx });
    expect(inspect.isError).toBe(false);
    const inspData = inspect.envelope.data as Record<string, Record<string, unknown>>;
    expect(inspData.structuralSummary.headingCount).toBeGreaterThanOrEqual(3);
    expect(inspData.structuralSummary.footnoteCount).toBe(2);
    expect(inspData.structuralSummary.hasHeader).toBe(true);
    expect(inspData.structuralSummary.hasFooter).toBe(true);
    expect((inspData.detectedFonts.complexScript as string[])).toContain('Traditional Arabic');
    expect(inspData.ooxmlHealth.bidiRightConflicts).toBe(0);
    expect(inspData.ooxmlHealth.brokenRelationships).toEqual([]);

    const md = await callJson('word_extract_markdown', { filePath: composedDocx });
    expect(md.isError).toBe(false);
    const mdText = (md.envelope.data as Record<string, unknown>).markdown as string;
    expect(mdText).toContain('# المستخلص (Abstract)');
    expect(mdText).toContain('كامل المحتوى والأصول السابقة بدقة ١٠٠٪');
    expect(mdText).toContain('| م | المعيار الهندسي | الإصدار الجديد |');
    expect(mdText).toContain('[^1]:');
    expect(mdText).toContain('[^2]:');

    // Stage 6: Real Visual Page Rendering & Diagnostics Gate!
    const audit = await callJson('word_audit_and_render', {
      filePath: composedDocx,
      outputFolderName: 'Pages',
      dpi: 150,
    });
    expect(audit.isError).toBe(false);
    const auditData = audit.envelope.data as {
      renderBackend: string;
      renderedSuccessfully: boolean;
      pageCount: number;
      renderedPages: Array<{ imagePath: string; widthPx?: number }>;
      diagnostics: { layoutIntegrityScore: number; bidiRightConflicts: number; brokenRelationships: number };
    };
    expect(auditData.diagnostics.layoutIntegrityScore).toBeGreaterThanOrEqual(90);
    expect(auditData.diagnostics.bidiRightConflicts).toBe(0);
    expect(auditData.diagnostics.brokenRelationships).toBe(0);

    // On Windows with Word COM + PyMuPDF, verify real non-placeholder PNGs were generated via word_com+pymupdf!
    if (auditData.renderedSuccessfully) {
      expect(auditData.renderBackend).not.toBe('ooxml_only');
      expect(auditData.renderedPages.length).toBeGreaterThanOrEqual(2);
      const firstPngSize = fs.statSync(auditData.renderedPages[0].imagePath).size;
      expect(firstPngSize).toBeGreaterThan(5000); // Real rendered page, NOT a 67-byte 1x1 stub!
    }
  });

  it('generates Arabic-shaped Python Visual Studio graphics and builds v2.1.0 bespoke blocks (LTR isolated, TOCHeading, non-italic caption, keepNext header)', async () => {
    const malzamaDocx = path.join(tmpDir, 'malzama_v21.docx');
    const chartPng = path.join(tmpDir, 'assets', 'test_chart.png');
    const bannerPng = path.join(tmpDir, 'assets', 'test_banner.png');

    // Generate geometric cover banner + Arabic bar chart
    const bannerRes = await callJson('word_generate_visual', {
      outputImagePath: bannerPng,
      visualType: 'cover_banner',
      theme: 'malzama_modern',
      motif: 'academic_ribbon',
      widthPx: 1200,
      heightPx: 400,
    });
    expect(bannerRes.isError).toBe(false);
    expect(fs.statSync(bannerPng).size).toBeGreaterThan(5000);

    const composeRes = await callJson('word_compose_document', {
      filePath: malzamaDocx,
      theme: 'malzama_modern',
      coverPage: {
        layout: 'malzama_modern',
        badgeText: 'CS-402',
        institution: 'كلية علوم الحاسوب والذكاء الاصطناعي',
        title: 'ملزمة وكلاء الذكاء الاصطناعي المستقلين',
        subtitle: 'دليل المحاضرة الثالثة — معمارية التخطيط والأدوات',
        coverImagePath: bannerPng,
        highlights: ['فهم حلقة الإدراك والتخطيط والتنفيذ', 'مقارنة الوكلاء التفاعليين والتداوليّين'],
      },
      includeToc: true,
      headerFooter: {
        headerText: 'مسودة فنية | DRAFT',
        watermarkText: 'DRAFT مسودة',
        pageNumberStyle: 'arabic_of_total',
        differentFirstPage: true,
      },
      blocks: [
        { type: 'heading', level: 1, text: 'أولاً: بطاقة المحاضرة والأهداف', styleVariant: 'banner' },
        {
          type: 'keyValueMeta',
          columns: 4,
          items: [
            { label: 'المقرر', value: 'AI Agents' },
            { label: 'الأسبوع', value: 'الأسبوع 3' },
            { label: 'المدة', value: '90 دقيقة' },
            { label: 'المستوى', value: 'المرحلة الرابعة' },
          ],
        },
        {
          type: 'kpiGrid',
          items: [
            { value: '94%', label: 'دقة التخطيط', sublabel: 'مقارنة بنمط ReAct' },
            { value: '250 ms', label: 'زمن الاستجابة', sublabel: 'وسيط الاستدعاء' },
            { value: '6 Stages', label: 'مراحل التنفيذ', sublabel: 'بنية قياسية' },
          ],
        },
        {
          type: 'callout',
          variant: 'definition',
          title: 'تعريف الوكيل الذكي',
          text: 'كيان برمجي يدرك بيئته عبر المستشعرات ويؤثر فيها بالأدوات لتحقيق هدف محدد.',
        },
        {
          type: 'callout',
          variant: 'exam_tip',
          text: 'تأكد من التمييز بين Reactive Agent وDeliberative Agent في السؤال المقالي.',
        },
        {
          type: 'twoColumnComparison',
          rightColumn: { title: 'الوكيل التفاعلي', items: ['استجابة فورية', 'بلا نموذج داخلي معقد'] },
          leftColumn: { title: 'الوكيل التداولي', items: ['يخطط مسبقاً', 'يحتفظ بذاكرة وحالة'] },
        },
        { type: 'heading', level: 1, text: 'English Technical Notes', direction: 'ltr', styleVariant: 'accent_bar' },
        {
          type: 'list',
          style: 'bullet',
          direction: 'ltr',
          items: ['Explicit LTR bullet alignment', 'Zero RTL punctuation bleed'],
        },
        {
          type: 'table',
          isRtl: false,
          caption: 'Table 1: SLA Latency Targets',
          columns: [
            { header: 'Metric', widthPercent: 50 },
            { header: 'Target', widthPercent: 50, alignment: 'center' },
          ],
          rows: [{ cells: ['P95 Latency', '< 250 ms'] }],
        },
        {
          type: 'table',
          isRtl: true,
          caption: 'جدول (1): مقارنة الأداء العربي',
          columns: [
            { header: 'الأسلوب', widthPercent: 50 },
            { header: 'الدقة', widthPercent: 50, alignment: 'center' },
          ],
          rows: [{ cells: ['التخطيط الهرمي', '94%'] }],
        },
        {
          type: 'signatureBlock',
          parties: [
            { role: 'أستاذ المقرر', name: 'د. مروان', title: 'قسم الذكاء الاصطناعي', dateLabel: '2026/12/24' },
            { role: 'رئيس القسم', name: 'أ.د. خالد', title: 'كلية علوم الحاسوب', dateLabel: '2026/12/24' },
          ],
        },
      ],
    });
    expect(composeRes.isError).toBe(false);

    // Generate Arabic-shaped bar chart and embed straight into the docx!
    const chartRes = await callJson('word_generate_visual', {
      outputImagePath: chartPng,
      visualType: 'bar_chart',
      theme: 'malzama_modern',
      direction: 'rtl',
      title: 'مقارنة دقة أنماط الوكلاء الأذكياء',
      subtitle: 'نتائج التقييم الداخلي لعام 2026',
      chartData: {
        labels: ['تفاعلي', 'موجّه بالهدف', 'تداولي'],
        series: [{ name: 'الدقة %', values: [68, 82, 94] }],
        unit: '%',
      },
      embedIntoDocx: {
        filePath: malzamaDocx,
        widthPx: 470,
        caption: 'شكل (1): مقارنة دقة أنماط الوكلاء',
      },
    });
    expect(chartRes.isError).toBe(false);
    expect(fs.statSync(chartPng).size).toBeGreaterThan(8000);

    // Inspect raw XML invariants for all v2.1.0 fixes
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(fs.readFileSync(malzamaDocx));
    const docXml = await zip.file('word/document.xml')!.async('text');
    const stylesXml = await zip.file('word/styles.xml')!.async('text');
    const numXml = await zip.file('word/numbering.xml')!.async('text');

    expect(stylesXml).toContain('w:styleId="TOCHeading"');
    expect(docXml).toContain('w:pStyle w:val="TOCHeading"');
    expect(docXml).toContain('<w:bidi w:val="0"/>');
    expect(docXml).toContain('<w:numId w:val="5"/>');
    expect(numXml).toContain('w:numId="5"');
    expect(numXml).toContain('w:numId="6"');
    expect(docXml).toContain('<w:keepNext/>');
    // Caption style must NOT have italic <w:i/>
    const captionStyleMatch = /<w:style[^>]*w:styleId="Caption"[^>]*>[\s\S]*?<\/w:style>/.exec(stylesXml);
    expect(captionStyleMatch?.[0]).not.toContain('<w:i/>');

    // Run Stage 6 real render & verify word_com+pymupdf (NOT falling back to pdftoppm!) and watermark export succeeds
    const audit = await callJson('word_audit_and_render', {
      filePath: malzamaDocx,
      dpi: 150,
    });
    expect(audit.isError).toBe(false);
    const auditData = audit.envelope.data as {
      renderBackend: string;
      renderedSuccessfully: boolean;
      diagnostics: { layoutIntegrityScore: number; bidiRightConflicts: number; brokenRelationships: number };
    };
    expect(auditData.diagnostics.bidiRightConflicts).toBe(0);
    expect(auditData.diagnostics.brokenRelationships).toBe(0);
    expect(auditData.renderedSuccessfully).toBe(true);
    expect(auditData.renderBackend).toBe('word_com+pymupdf');
  });

  it('fills a DOCX template safely with Arabic repair and BiDi post-pass', async () => {
    // Create a clean template with {recipient} and {subject}
    const created = await callJson('word_compose_document', {
      filePath: templateDocx,
      theme: 'royal_diwani',
      blocks: [
        { type: 'heading', level: 1, text: 'بسم الله الرحمن الرحيم', alignment: 'center' },
        { type: 'paragraph', text: 'إلى: {recipient}' },
        { type: 'paragraph', text: 'الموضوع: {subject}' },
        { type: 'paragraph', text: 'ملاحظة: {optional_missing_tag}' },
      ],
    });
    expect(created.isError).toBe(false);

    const filled = await callJson('word_fill_template', {
      templatePath: templateDocx,
      outputPath: filledDocx,
      data: {
        recipient: 'سعادة المدير العام المحترم',
        subject: 'اعتماد نظام التوثيق العربي , لعام 2026 ?',
      },
      repairArabicValues: true,
      enforceBidiAfterFill: true,
    });
    expect(filled.isError).toBe(false);

    const md = await callJson('word_extract_markdown', { filePath: filledDocx });
    const text = (md.envelope.data as Record<string, unknown>).markdown as string;
    expect(text).toContain('سعادة المدير العام المحترم');
    expect(text).toContain('،');
    expect(text).toContain('؟');
    expect(text).not.toContain('undefined');
  });

  it('builds all 6 new v2.2.0 blocks, per-list startOverride restart, and 4 new Python visual types', async () => {
    const v22Docx = path.join(tmpDir, 'v22_rich_blocks.docx');
    const radarPng = path.join(tmpDir, 'assets', 'radar.png');
    const matrixPng = path.join(tmpDir, 'assets', 'matrix.png');
    const timelinePng = path.join(tmpDir, 'assets', 'timeline.png');
    const dumbbellPng = path.join(tmpDir, 'assets', 'dumbbell.png');

    // Generate all 4 new Python visual types
    const r1 = await callJson('word_generate_visual', {
      outputImagePath: radarPng,
      visualType: 'radar_chart',
      theme: 'modern_executive',
      title: 'تقييم القدرات الست',
      chartData: {
        labels: ['التصميم', 'البلاغة', 'التباين', 'السرعة', 'الاعتمادية', 'الأمان'],
        series: [
          { name: 'قبل', values: [55, 65, 50, 70, 60, 75] },
          { name: 'بعد v2.2', values: [96, 95, 98, 92, 97, 99] },
        ],
      },
    });
    expect(r1.isError).toBe(false);
    expect(fs.statSync(radarPng).size).toBeGreaterThan(8000);

    const r2 = await callJson('word_generate_visual', {
      outputImagePath: matrixPng,
      visualType: 'matrix_2x2',
      theme: 'modern_executive',
      title: 'مصفوفة الأولويات الاستراتيجية',
      matrixData: {
        xAxisLabel: 'الجهد والتنفيذ',
        yAxisLabel: 'الأثر الاستراتيجي',
        quadrants: ['أولوية قصوى', 'مبادرات كبرى', 'تحسينات سريعة', 'مؤجّلة'],
        points: [
          { label: 'أتمتة التقارير', x: 25, y: 82 },
          { label: 'منصة التوثيق', x: 76, y: 88 },
        ],
      },
    });
    expect(r2.isError).toBe(false);
    expect(fs.statSync(matrixPng).size).toBeGreaterThan(8000);

    const r3 = await callJson('word_generate_visual', {
      outputImagePath: timelinePng,
      visualType: 'timeline_graphic',
      theme: 'modern_executive',
      title: 'خارطة التنفيذ الربعية',
      steps: [
        { badge: 'Q1', title: 'التخطيط', description: 'اعتماد المعايير والهوية' },
        { badge: 'Q2', title: 'البناء', description: 'تطوير المكونات الأساسية' },
        { badge: 'Q3', title: 'التدقيق', description: 'اختبارات الأداء والبصريات' },
        { badge: 'Q4', title: 'الإطلاق', description: 'النشر والتدريب الشامل' },
      ],
    });
    expect(r3.isError).toBe(false);
    expect(fs.statSync(timelinePng).size).toBeGreaterThan(8000);

    const r4 = await callJson('word_generate_visual', {
      outputImagePath: dumbbellPng,
      visualType: 'grouped_comparison',
      theme: 'modern_executive',
      title: 'مقارنة الأداء قبل التطوير وبعده',
      comparisonData: {
        labels: ['سلامة الاتجاه', 'التباين اللوني', 'سرعة الإخراج'],
        beforeName: 'v2.0',
        afterName: 'v2.2',
        beforeValues: [61, 58, 52],
        afterValues: [98, 96, 91],
        unit: '%',
      },
    });
    expect(r4.isError).toBe(false);
    expect(fs.statSync(dumbbellPng).size).toBeGreaterThan(8000);

    // Compose with all 6 new OOXML blocks + 2 separate ordered lists to prove startOverride=1 restart!
    const composeRes = await callJson('word_compose_document', {
      filePath: v22Docx,
      theme: 'modern_executive',
      paletteOverride: { primary: '0F2C59', accent: '0F766E' },
      coverPage: { layout: 'executive_split', title: 'تقرير التحول الاستراتيجي v2.2', badgeText: 'STRAT-2026' },
      blocks: [
        { type: 'heading', level: 1, text: 'أولاً: الركائز الثلاث', styleVariant: 'banner' },
        {
          type: 'multiColumnCards',
          cards: [
            { badge: 'الركيزة 1', title: 'الجودة البصرية', body: 'تباين WCAG 2.1 ومعماريات أغلفة متفردة.' },
            { badge: 'الركيزة 2', title: 'البلاغة التخصصية', body: '12 سجلاً لغوياً دقيقاً عبر عدة لغات.' },
            { badge: 'الركيزة 3', title: 'التحقق الآلي', body: 'فحص Word COM وPyMuPDF قبل التسليم.' },
          ],
        },
        { type: 'pullQuote', text: 'الجودة الحقيقية ليست زخرفة زائدة، بل وضوحٌ يُقنع العين والعقل معاً.', attribution: 'فريق التصميم' },
        {
          type: 'statBar',
          items: [
            { label: 'اكتمال التحول التصميمي', valuePercent: 96 },
            { label: 'التغطية الاختبارية', valuePercent: 100 },
          ],
        },
        {
          type: 'timeline',
          items: [
            { dateOrPhase: 'المرحلة 1', title: 'تحليل التخصص والألوان', description: 'تطبيق قواعد التباين الرياضي.' },
            { dateOrPhase: 'المرحلة 2', title: 'الإثراء البصري', description: 'دمج الرسوم والمخططات العربية.' },
          ],
        },
        {
          type: 'checklist',
          items: [
            { text: 'تجاوز فحص WCAG AA', checked: true, statusBadge: 'مكتمل' },
            { text: 'إزالة المربعات الوهمية', checked: true, statusBadge: 'مكتمل' },
          ],
        },
        {
          type: 'codeBlock',
          title: 'Plan Invocation',
          language: 'json',
          themeVariant: 'dark',
          code: '{\n  "tool": "word_plan_document",\n  "brief": "Executive AI Strategy Report"\n}',
        },
        { type: 'list', style: 'arabic_indic', items: ['البند الأول في القائمة الأولى', 'البند الثاني في القائمة الأولى'] },
        { type: 'heading', level: 2, text: 'قائمة مستقلة يجب أن تعيد الترقيم من 1' },
        { type: 'list', style: 'arabic_indic', items: ['البند الأول في القائمة الثانية', 'البند الثاني في القائمة الثانية'] },
      ],
    });
    expect(composeRes.isError).toBe(false);

    // Assert per-list restart <w:startOverride w:val="1"/> exists in numbering.xml!
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(fs.readFileSync(v22Docx));
    const numXml = await zip.file('word/numbering.xml')!.async('text');
    const overrideCount = (numXml.match(/<w:startOverride w:val="1"\/>/g) || []).length;
    expect(overrideCount).toBeGreaterThanOrEqual(2);

    // Verify Word COM opens and renders cleanly without corruption!
    const audit = await callJson('word_audit_and_render', { filePath: v22Docx, dpi: 150 });
    expect(audit.isError).toBe(false);
    const auditData = audit.envelope.data as { renderedSuccessfully: boolean; renderBackend: string; diagnostics: { layoutIntegrityScore: number } };
    expect(auditData.renderedSuccessfully).toBe(true);
    expect(auditData.renderBackend).toBe('word_com+pymupdf');
    expect(auditData.diagnostics.layoutIntegrityScore).toBeGreaterThanOrEqual(90);
  });

  it('emits v2.3.0 native Office theme1.xml, compatibilityMode=15, TOC1-3 styles, academic_booktabs tables, and dual-sided tab-stopped chrome', async () => {
    const v23Docx = path.join(tmpDir, 'v23_corpus_calibrated.docx');
    const composeRes = await callJson('word_compose_document', {
      filePath: v23Docx,
      theme: 'journal_springer_ar',
      coverPage: {
        layout: 'academic_crest',
        institution: 'المجلة العربية المحكّمة لهندسة النظم',
        badgeText: 'PEER-REVIEWED',
        title: 'معايرة هندسة مستندات Word العربية بمرجعية 178 وثيقة حقيقية',
        subtitle: 'دراسة تطبيقية لأنماط الجداول الأكاديمية والترويسات ثنائية الأطراف',
        author: 'مروان عبد الحافظ',
        date: '2026',
      },
      includeToc: true,
      headerFooter: {
        headerText: 'المجلة العربية المحكّمة لهندسة النظم',
        headerSecondaryText: 'المجلد 12 · العدد 4',
        footerText: 'دراسة معايرة v2.3.0',
        footerStyle: 'dual_sided',
        pageNumberStyle: 'arabic_of_total',
        differentFirstPage: true,
      },
      blocks: [
        { type: 'heading', level: 1, text: 'أولاً: النتائج الإحصائية للمعايرة' },
        {
          type: 'table',
          caption: 'جدول (1): مؤشرات تبنّي معايير OOXML في 116 ملفاً حقيقياً',
          tableStyleVariant: 'academic_booktabs',
          columns: [
            { header: 'المعيار', widthPercent: 50 },
            { header: 'النسبة', widthPercent: 25, alignment: 'center' },
            { header: 'الحالة في v2.3.0', widthPercent: 25, alignment: 'center' },
          ],
          rows: [
            { cells: ['وجود word/theme/theme1.xml', '94.8%', 'مدعوم أصيلاً'] },
            { cells: ['محرك compatibilityMode="15"', '65.7%', 'مدعوم أصيلاً'] },
            { cells: ['أنماط TOC1–TOC3 المخصصة', '6.0%', 'مدعوم أصيلاً'] },
          ],
        },
        {
          type: 'table',
          caption: 'جدول (2): مصفوفة الامتثال بنمط striped_grid',
          tableStyleVariant: 'striped_grid',
          columns: [
            { header: 'البند', widthPercent: 60 },
            { header: 'التحقق', widthPercent: 40, alignment: 'center' },
          ],
          rows: [{ cells: ['عدم وجود خطوط عمودية في booktabs', 'متحقق'] }],
        },
      ],
    });
    expect(composeRes.isError).toBe(false);

    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(fs.readFileSync(v23Docx));

    // Native Office theme1.xml + relationships + Content_Types
    const themeXml = zip.file('word/theme/theme1.xml');
    expect(themeXml).toBeTruthy();
    const themeText = await themeXml!.async('text');
    expect(themeText).toContain('<a:theme');
    expect(themeText).toContain('majorFont');
    expect(themeText).toContain('Amiri');

    const contentTypes = await zip.file('[Content_Types].xml')!.async('text');
    expect(contentTypes).toContain('/word/theme/theme1.xml');
    const rels = await zip.file('word/_rels/document.xml.rels')!.async('text');
    expect(rels).toContain('relationships/theme');

    // Modern Word 2013-365 compatibilityMode=15
    const settingsXml = await zip.file('word/settings.xml')!.async('text');
    expect(settingsXml).toContain('compatibilityMode');
    expect(settingsXml).toContain('w:val="15"');

    // Custom TOC1-TOC3 styles
    const stylesXml = await zip.file('word/styles.xml')!.async('text');
    expect(stylesXml).toContain('w:styleId="TOC1"');
    expect(stylesXml).toContain('w:styleId="TOC2"');
    expect(stylesXml).toContain('w:styleId="TOC3"');

    // Dual-sided header & footer tab stops
    const headerFiles = Object.keys(zip.files).filter((k) => /^word\/header\d*\.xml$/.test(k));
    const footerFiles = Object.keys(zip.files).filter((k) => /^word\/footer\d*\.xml$/.test(k));
    expect(headerFiles.length).toBeGreaterThan(0);
    expect(footerFiles.length).toBeGreaterThan(0);
    const hdrText = await zip.file(headerFiles[0])!.async('text');
    const ftrText = await zip.file(footerFiles[0])!.async('text');
    expect(hdrText).toContain('<w:tab/>');
    expect(hdrText).toContain('المجلد 12');
    expect(ftrText).toContain('<w:tab/>');

    // Verify independent ECMA-376 validator + live Word COM render
    const validatorScript = path.join(
      process.cwd(),
      '.agents',
      'skills',
      'ooxml-bidi-engineering',
      'scripts',
      'validate_docx_ooxml.py'
    );
    const pyOut = execFileSync('python', [validatorScript, v23Docx], { encoding: 'utf8' });
    const pyReport = JSON.parse(pyOut) as { valid: boolean; stats: { pPrOrderViolations: number; brokenRelationships: number } };
    expect(pyReport.valid).toBe(true);
    expect(pyReport.stats.pPrOrderViolations).toBe(0);
    expect(pyReport.stats.brokenRelationships).toBe(0);

    const audit = await callJson('word_audit_and_render', { filePath: v23Docx, dpi: 150 });
    expect(audit.isError).toBe(false);
    const auditData = audit.envelope.data as {
      renderedSuccessfully: boolean;
      renderBackend: string;
      diagnostics: { layoutIntegrityScore: number; bidiRightConflicts: number; brokenRelationships: number };
    };
    expect(auditData.renderedSuccessfully).toBe(true);
    expect(auditData.renderBackend).toBe('word_com+pymupdf');
    expect(auditData.diagnostics.bidiRightConflicts).toBe(0);
    expect(auditData.diagnostics.brokenRelationships).toBe(0);
    expect(auditData.diagnostics.layoutIntegrityScore).toBeGreaterThanOrEqual(90);
  });
});
