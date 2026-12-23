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

    // On Windows with Word COM + PyMuPDF, verify real non-placeholder PNGs were generated!
    if (auditData.renderedSuccessfully) {
      expect(auditData.renderBackend).not.toBe('ooxml_only');
      expect(auditData.renderedPages.length).toBeGreaterThanOrEqual(2);
      const firstPngSize = fs.statSync(auditData.renderedPages[0].imagePath).size;
      expect(firstPngSize).toBeGreaterThan(5000); // Real rendered page, NOT a 67-byte 1x1 stub!
    }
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
});
