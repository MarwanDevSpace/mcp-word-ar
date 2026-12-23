import { DESIGN_THEMES, type PageDesignTheme, type ThemeId } from './themes.js';

export interface ArchetypeSectionBlueprint {
  title: string;
  level: 1 | 2 | 3;
  purpose: string;
  recommendedBlocks: string[];
}

export interface DocumentArchetype {
  id: string;
  nameAr: string;
  nameEn: string;
  recommendedTheme: ThemeId;
  keywords: Array<{ term: string; weight: number }>;
  requiresCoverPage: boolean;
  requiresToc: boolean;
  differentFirstPage: boolean;
  numeralSystem: 'eastern' | 'western';
  pageNumberStyle: 'arabic_of_total' | 'dash_page' | 'english_of_total';
  writingRegisterAr: string;
  writingRegisterEn: string;
  sections: ArchetypeSectionBlueprint[];
  designNotes: string[];
}

export const DOCUMENT_ARCHETYPES: DocumentArchetype[] = [
  {
    id: 'academic_research',
    nameAr: 'بحث علمي محكّم / رسالة أكاديمية',
    nameEn: 'Peer-Reviewed Academic Research & Thesis',
    recommendedTheme: 'academic_islamic',
    keywords: [
      { term: 'بحث', weight: 3 },
      { term: 'ورقة علمية', weight: 4 },
      { term: 'دراسة', weight: 2 },
      { term: 'أكاديمي', weight: 3 },
      { term: 'ماجستير', weight: 4 },
      { term: 'دكتوراه', weight: 4 },
      { term: 'مبحث', weight: 4 },
      { term: 'مطلب', weight: 3 },
      { term: 'فقه', weight: 3 },
      { term: 'حاشية', weight: 2 },
      { term: 'thesis', weight: 4 },
      { term: 'research', weight: 3 },
      { term: 'academic', weight: 3 },
      { term: 'paper', weight: 2 },
    ],
    requiresCoverPage: true,
    requiresToc: true,
    differentFirstPage: true,
    numeralSystem: 'eastern',
    pageNumberStyle: 'dash_page',
    writingRegisterAr: 'أكاديمية علمية رصينة بضمير الغائب، موثّقة بالحواشي السفلية والآيات والأحاديث المحمية بـ keepLines، مع عزل الملخص الإنجليزي LTR.',
    writingRegisterEn: 'Formal peer-reviewed academic prose with structured chapters, footnotes, isolated LTR abstract, and rigorous bibliography.',
    sections: [
      { title: 'المستخلص (Abstract)', level: 1, purpose: 'ملخص علمي مركز بالعربية يليه ملخص إنجليزي معزول LTR', recommendedBlocks: ['paragraph', 'callout'] },
      { title: 'المقدمة ومنهجية البحث', level: 1, purpose: 'إشكالية البحث، أهميته، أهدافه، وحدوده المنهجية', recommendedBlocks: ['paragraph', 'list'] },
      { title: 'المبحث الأول: الإطار النظري والتأصيل المفاهيمي', level: 1, purpose: 'تأصيل المصطلحات والشواهد والنصوص', recommendedBlocks: ['heading', 'paragraph', 'callout', 'footnote'] },
      { title: 'المبحث الثاني: الدراسة التحليلية والتطبيقية', level: 1, purpose: 'عرض البيانات المقارنة والنتائج المجدولة', recommendedBlocks: ['heading', 'paragraph', 'table', 'image'] },
      { title: 'الخاتمة والنتائج والتوصيات', level: 1, purpose: 'خلاصة النتائج العلمية المرقّمة والتوصيات العملية', recommendedBlocks: ['list'] },
      { title: 'قائمة المصادر والمراجع', level: 1, purpose: 'فهرسة أبجدية دقيقة للمراجع العربية ثم الأجنبية المعزولة', recommendedBlocks: ['list'] },
    ],
    designNotes: [
      'Use 3.0 cm right binding margin for RTL print/thesis binding.',
      'Enable differentFirstPage so Cover Page displays no header or page number.',
      'Wrap Quranic verses ﴿...﴾ and Hadiths in verse callouts with keepLines.',
      'Insert real footnotes (word_add_footnote) with RTL-aligned separator line.',
    ],
  },
  {
    id: 'official_letter',
    nameAr: 'خطاب رسمي / مذكرة إدارية معتمدة',
    nameEn: 'Official Ministerial / Administrative Letter',
    recommendedTheme: 'royal_diwani',
    keywords: [
      { term: 'خطاب', weight: 4 },
      { term: 'كتاب رسمي', weight: 4 },
      { term: 'مخاطبة', weight: 4 },
      { term: 'مذكرة', weight: 3 },
      { term: 'إفادة', weight: 3 },
      { term: 'استدعاء', weight: 3 },
      { term: 'معالي', weight: 3 },
      { term: 'سعادة', weight: 3 },
      { term: 'letter', weight: 3 },
      { term: 'memo', weight: 3 },
      { term: 'correspondence', weight: 3 },
    ],
    requiresCoverPage: false,
    requiresToc: false,
    differentFirstPage: false,
    numeralSystem: 'eastern',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'ديوانية رسمية موجزة ومهيبة، تبدأ بالبسملة وبيانات القيد والتاريخ والمشفوعات، ثم التحية والموضوع والطلب الصريح والختام الرسمي.',
    writingRegisterEn: 'Dignified formal correspondence with concise executive clarity and structured recipient/sign-off blocks.',
    sections: [
      { title: 'الترويسة والبسملة وبيانات القيد', level: 1, purpose: 'الرقم، التاريخ الهجري/الميلادي، والمرفقات', recommendedBlocks: ['paragraph', 'divider'] },
      { title: 'المخاطَب والتحية الافتتاحية', level: 2, purpose: 'اللقب الوظيفي الدقيق وعبارة السلام الرسمية', recommendedBlocks: ['paragraph'] },
      { title: 'الموضوع والمتن الرئيسي', level: 2, purpose: 'عرض الوقائع والطلب أو التوجيه بدقة وإيجاز مبرهن', recommendedBlocks: ['paragraph', 'list'] },
      { title: 'التحية الختامية والتوقيع والختم', level: 2, purpose: 'توقيع المسؤول في شبكة توقيع يمينية نظيفة', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Keep single-page letters balanced on exactly 1 page — verify via word_audit_and_render so signature block never spills onto a lonely page 2.',
      'Use subtle institutional page border and crisp right-aligned signature block.',
    ],
  },
  {
    id: 'executive_report',
    nameAr: 'تقرير تنفيذي / تقرير أداء ومؤشرات',
    nameEn: 'Executive & Performance Report',
    recommendedTheme: 'modern_executive',
    keywords: [
      { term: 'تقرير', weight: 4 },
      { term: 'تنفيذي', weight: 3 },
      { term: 'مؤشرات', weight: 3 },
      { term: 'أداء', weight: 2 },
      { term: 'إحصائيات', weight: 2 },
      { term: 'ربع سنوي', weight: 3 },
      { term: 'سنوي', weight: 2 },
      { term: 'report', weight: 4 },
      { term: 'executive', weight: 3 },
      { term: 'kpi', weight: 3 },
    ],
    requiresCoverPage: true,
    requiresToc: true,
    differentFirstPage: true,
    numeralSystem: 'western',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'تنفيذية حاسمة قائمة على الأرقام والمؤشرات والقرارات القابلة للتنفيذ، خالية من الإنشائية والحشو.',
    writingRegisterEn: 'Decision-oriented executive clarity anchored in KPIs, visual summary callouts, and structured comparison tables.',
    sections: [
      { title: 'الملخص التنفيذي وأهم الأرقام', level: 1, purpose: 'خلاصة سريعة لصاحب القرار داخل صندوق بارز', recommendedBlocks: ['callout', 'paragraph'] },
      { title: 'مؤشرات الأداء الرئيسية (KPIs)', level: 1, purpose: 'مقارنة المستهدف بالمتحقق مع جدول منسق', recommendedBlocks: ['table', 'paragraph'] },
      { title: 'التحليل التشغيلي والتحديات الحرجة', level: 1, purpose: 'تشخيص الفجوات والمخاطر وخطط الاحتواء', recommendedBlocks: ['heading', 'list', 'callout'] },
      { title: 'التوصيات وخارطة التنفيذ', level: 1, purpose: 'قرارات محددة بمسؤولين وتواريخ استحقاق', recommendedBlocks: ['table', 'signatureBlock'] },
    ],
    designNotes: [
      'Use Cairo + Segoe UI pairing for crisp modern scannability.',
      'Repeat table headers (tblHeader) and prevent row splitting (cantSplit).',
      'Use executive callout boxes for top-level findings before deep tables.',
    ],
  },
  {
    id: 'legal_contract',
    nameAr: 'عقد اتفاقية / وثيقة قانونية ملزمة',
    nameEn: 'Legal Contract & Binding Agreement',
    recommendedTheme: 'legal_formal',
    keywords: [
      { term: 'عقد', weight: 4 },
      { term: 'اتفاقية', weight: 4 },
      { term: 'شراكة', weight: 3 },
      { term: 'قانوني', weight: 3 },
      { term: 'بنود', weight: 3 },
      { term: 'تعهد', weight: 3 },
      { term: 'سرية', weight: 2 },
      { term: 'contract', weight: 4 },
      { term: 'agreement', weight: 4 },
      { term: 'nda', weight: 4 },
      { term: 'legal', weight: 3 },
    ],
    requiresCoverPage: false,
    requiresToc: false,
    differentFirstPage: false,
    numeralSystem: 'eastern',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'قانونية محكمة لا تحتمل اللبس، بصياغة تعريفية دقيقة للطرفين والمواد والالتزامات والفسخ والاختصاص القضائي.',
    writingRegisterEn: 'Unambiguous legal drafting with numbered clauses, defined terms, obligations, and dual-party signature blocks.',
    sections: [
      { title: 'ديباجة العقد وتوصيف الأطراف', level: 1, purpose: 'التاريخ والمكان والصفة النظامية للطرفين', recommendedBlocks: ['paragraph'] },
      { title: 'التمهيد', level: 2, purpose: 'بيان الغرض ويُعد جزءاً لا يتجزأ من العقد', recommendedBlocks: ['paragraph'] },
      { title: 'المواد والبنود التعاقدية', level: 2, purpose: 'نطاق العمل، المقابل المالي، المدة، السرية، الإنهاء، النزاعات', recommendedBlocks: ['heading', 'list', 'paragraph'] },
      { title: 'توقيع وختم الطرفين', level: 2, purpose: 'جدول توقيع متناظر للطرف الأول والطرف الثاني والشهود', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Always display "صفحة X من Y" in footer on every page for legal tampering integrity.',
      'Use monochrome high-contrast palette with crisp single page border.',
      'Keep each article heading attached to its first clause with keepNext.',
    ],
  },
  {
    id: 'policy_manual',
    nameAr: 'دليل سياسات وإجراءات تشغيلية (SOP)',
    nameEn: 'Policy & Standard Operating Procedures Manual',
    recommendedTheme: 'modern_executive',
    keywords: [
      { term: 'دليل', weight: 4 },
      { term: 'سياسة', weight: 4 },
      { term: 'إجراءات', weight: 4 },
      { term: 'لائحة', weight: 3 },
      { term: 'حوكمة', weight: 3 },
      { term: 'تشغيلية', weight: 3 },
      { term: 'policy', weight: 4 },
      { term: 'manual', weight: 4 },
      { term: 'sop', weight: 4 },
      { term: 'handbook', weight: 3 },
    ],
    requiresCoverPage: true,
    requiresToc: true,
    differentFirstPage: true,
    numeralSystem: 'western',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'إجرائية معيارية واضحة بأفعال أمرية دقيقة (يجب، يلتزم، يُحظر) وجداول صلاحيات RACI وخطوات مرقّمة.',
    writingRegisterEn: 'Normative procedural writing using crisp imperative rules, RACI tables, and numbered workflows.',
    sections: [
      { title: 'بطاقة ضبط الوثيقة والإصدارات', level: 1, purpose: 'رقم الإصدار، المالك، تاريخ الاعتماد، سجل التعديلات', recommendedBlocks: ['table'] },
      { title: 'الهدف ونطاق التطبيق والتعريفات', level: 1, purpose: 'تحديد الفئات المشمولة والمصطلحات المعتمدة', recommendedBlocks: ['paragraph', 'table'] },
      { title: 'السياسات والضوابط الإلزامية', level: 1, purpose: 'القواعد الملزمة والاستثناءات', recommendedBlocks: ['list', 'callout'] },
      { title: 'الإجراءات التفصيلية ومصفوفة الصلاحيات', level: 1, purpose: 'تسلسل خطوات العمل والنماذج المرتبطة', recommendedBlocks: ['list', 'table'] },
    ],
    designNotes: [
      'Include Document Control Table right after cover page.',
      'Use warning/notice callouts for compliance rules and prohibited actions.',
    ],
  },
  {
    id: 'meeting_minutes',
    nameAr: 'محضر اجتماع وقرارات مجلس / لجنة',
    nameEn: 'Meeting Minutes & Board Resolutions',
    recommendedTheme: 'editorial_classic',
    keywords: [
      { term: 'محضر', weight: 4 },
      { term: 'اجتماع', weight: 4 },
      { term: 'جلسة', weight: 3 },
      { term: 'مجلس', weight: 3 },
      { term: 'لجنة', weight: 3 },
      { term: 'وقائع', weight: 3 },
      { term: 'minutes', weight: 4 },
      { term: 'meeting', weight: 3 },
      { term: 'board', weight: 3 },
    ],
    requiresCoverPage: false,
    requiresToc: false,
    differentFirstPage: false,
    numeralSystem: 'eastern',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'توثيقية رسمية دقيقة تسجّل الزمان والمكان والنصاب والمداولات والقرارات والتكليفات بمسؤولين وتواريخ.',
    writingRegisterEn: 'Structured formal minutes recording attendance, agenda, resolutions, and an actionable tracker table.',
    sections: [
      { title: 'بيانات الجلسة وكشف الحضور والاعتذار', level: 1, purpose: 'التاريخ، الوقت، المكان، النصاب، والأسماء', recommendedBlocks: ['table'] },
      { title: 'جدول الأعمال والمداولات', level: 1, purpose: 'ملخص موضوعي لكل بند نوقش', recommendedBlocks: ['list', 'paragraph'] },
      { title: 'القرارات المعتمدة وجدول التكليفات', level: 1, purpose: 'القرار، الجهة المنفّذة، وموعد الإنجاز', recommendedBlocks: ['callout', 'table'] },
      { title: 'اعتماد رئيس الجلسة والمقرر', level: 1, purpose: 'توقيعات الاعتماد الرسمي', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Place attendance metadata in a crisp 2- or 4-column table at top of page 1.',
      'Keep action items table cleanly formatted with right-to-left column order.',
    ],
  },
  {
    id: 'book_monograph',
    nameAr: 'كتاب / مؤلّف / دراسة مطوّلة',
    nameEn: 'Book, Monograph & Long-Form Publication',
    recommendedTheme: 'editorial_classic',
    keywords: [
      { term: 'كتاب', weight: 4 },
      { term: 'مؤلف', weight: 4 },
      { term: 'فصل', weight: 3 },
      { term: 'باب', weight: 3 },
      { term: 'ديوان', weight: 3 },
      { term: 'book', weight: 4 },
      { term: 'monograph', weight: 4 },
      { term: 'chapter', weight: 3 },
    ],
    requiresCoverPage: true,
    requiresToc: true,
    differentFirstPage: true,
    numeralSystem: 'eastern',
    pageNumberStyle: 'dash_page',
    writingRegisterAr: 'أدبية فكرية رفيعة الإيقاع، بفصول تبدأ على صفحات جديدة، وهواش سفلية متسقة، وتنفس بصري رحب يليق بالطباعة.',
    writingRegisterEn: 'Print-ready editorial monograph using B5/Royal or A4 page geometry, chapter page breaks, and harmonious typography.',
    sections: [
      { title: 'الإهداء والمقدمة', level: 1, purpose: 'تمهيد القارئ لرسالة الكتاب ومنهجه', recommendedBlocks: ['paragraph', 'pageBreak'] },
      { title: 'الفصول الرئيسية', level: 1, purpose: 'بناء سردي/تحليلي منظم مع فواصل صفحات بين الفصول', recommendedBlocks: ['heading', 'paragraph', 'callout', 'footnote', 'pageBreak'] },
      { title: 'الخاتمة والفهارس', level: 1, purpose: 'الخلاصة وفهرس المصادر', recommendedBlocks: ['paragraph', 'list'] },
    ],
    designNotes: [
      'Consider B5 or Royal page size for print books, with extra right binding margin.',
      'Insert pageBreak before each major Chapter (H1).',
    ],
  },
  {
    id: 'bilingual_proposal',
    nameAr: 'مقترح فني / وثيقة ثنائية اللغة (عربي + إنجليزي)',
    nameEn: 'Bilingual Arabic-English Technical Proposal & Spec',
    recommendedTheme: 'bilingual_tech',
    keywords: [
      { term: 'ثنائي اللغة', weight: 5 },
      { term: 'عربي وإنجليزي', weight: 5 },
      { term: 'مقترح فني', weight: 4 },
      { term: 'عرض فني', weight: 4 },
      { term: 'مواصفات', weight: 3 },
      { term: 'تقني', weight: 3 },
      { term: 'bilingual', weight: 5 },
      { term: 'proposal', weight: 4 },
      { term: 'architecture', weight: 3 },
      { term: 'technical', weight: 3 },
      { term: 'english', weight: 2 },
    ],
    requiresCoverPage: true,
    requiresToc: true,
    differentFirstPage: true,
    numeralSystem: 'western',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'تقنية دقيقة واضحة المصطلحات، توحّد المصطلح العربي ومقابله الإنجليزي المعزول بعلامات BiDi بلا تداخل اتجاهات.',
    writingRegisterEn: 'Crisp bilingual engineering specification with isolated LTR blocks, harmonized Arabic-Latin typography, and structured tables.',
    sections: [
      { title: 'الملخص التنفيذي | Executive Summary', level: 1, purpose: 'نظرة عامة متكاملة بالعربية والإنجليزية', recommendedBlocks: ['paragraph', 'callout'] },
      { title: 'نطاق العمل والمعمارية | Scope & Architecture', level: 1, purpose: 'المتطلبات والمكونات والرسوم التوضيحية', recommendedBlocks: ['heading', 'list', 'image'] },
      { title: 'الجدول الزمني والتسعير | Timeline & Deliverables', level: 1, purpose: 'جداول المراحل والمخرجات', recommendedBlocks: ['table'] },
    ],
    designNotes: [
      'Use bilingual_tech theme (IBM Plex Sans Arabic + Segoe UI) so Arabic & Latin share matching visual weight.',
      'Wrap inline English acronyms/versions in Unicode BiDi isolates via word_repair_arabic_text.',
      'Use direction: "ltr" on standalone English paragraphs.',
    ],
  },
];

export interface DocumentDesignPlan {
  query: string;
  matchedArchetype: {
    id: string;
    nameAr: string;
    nameEn: string;
    confidenceScore: number;
    requiresCoverPage: boolean;
    requiresToc: boolean;
    differentFirstPage: boolean;
    numeralSystem: 'eastern' | 'western';
    pageNumberStyle: 'arabic_of_total' | 'dash_page' | 'english_of_total';
    writingRegisterAr: string;
    writingRegisterEn: string;
  };
  designSystem: PageDesignTheme;
  sectionBlueprint: ArchetypeSectionBlueprint[];
  designNotes: string[];
  recommendedWorkflow: Array<{
    stage: string;
    tool: string;
    purpose: string;
  }>;
  ooxmlComplianceRules: string[];
}

export function planDocumentFromBrief(
  brief: string,
  preferredTheme?: ThemeId,
  preferredArchetypeId?: string
): DocumentDesignPlan {
  const lower = brief.toLowerCase();

  let selected: DocumentArchetype = DOCUMENT_ARCHETYPES[0];
  let confidenceScore = 0.45;

  if (preferredArchetypeId) {
    const exact = DOCUMENT_ARCHETYPES.find((a) => a.id === preferredArchetypeId);
    if (exact) {
      selected = exact;
      confidenceScore = 0.99;
    }
  } else {
    let bestScore = 0;
    for (const archetype of DOCUMENT_ARCHETYPES) {
      let score = 0;
      for (const kw of archetype.keywords) {
        if (lower.includes(kw.term.toLowerCase())) {
          score += kw.weight;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        selected = archetype;
      }
    }
    if (bestScore > 0) {
      confidenceScore = Number(Math.min(0.98, 0.55 + bestScore * 0.06).toFixed(2));
    } else {
      // Honest low-confidence fallback to editorial executive report
      selected = DOCUMENT_ARCHETYPES[2];
      confidenceScore = 0.45;
    }
  }

  const theme = DESIGN_THEMES[preferredTheme ?? selected.recommendedTheme];

  return {
    query: brief,
    matchedArchetype: {
      id: selected.id,
      nameAr: selected.nameAr,
      nameEn: selected.nameEn,
      confidenceScore,
      requiresCoverPage: selected.requiresCoverPage,
      requiresToc: selected.requiresToc,
      differentFirstPage: selected.differentFirstPage,
      numeralSystem: selected.numeralSystem,
      pageNumberStyle: selected.pageNumberStyle,
      writingRegisterAr: selected.writingRegisterAr,
      writingRegisterEn: selected.writingRegisterEn,
    },
    designSystem: theme,
    sectionBlueprint: selected.sections,
    designNotes: selected.designNotes,
    recommendedWorkflow: [
      {
        stage: 'Stage 2 — Compose',
        tool: 'word_compose_document',
        purpose: 'Build the entire publication-grade .docx (cover, TOC, styled sections, lists, tables, callouts, footnotes, headers/footers) in one cohesive pass using the theme above.',
      },
      {
        stage: 'Stage 3 — Enrich (Optional)',
        tool: 'word_add_image / word_add_footnote / word_append_content',
        purpose: 'Embed visual figures from assets/ with captions or append extra sections without overwriting existing content.',
      },
      {
        stage: 'Stage 4 — Linguistics',
        tool: 'word_repair_arabic_text',
        purpose: 'Normalize Arabic punctuation (، ؛ ؟), numeral consistency, and Unicode BiDi isolates around inline Latin terms.',
      },
      {
        stage: 'Stage 5 — BiDi & OOXML Gate',
        tool: 'word_enforce_bidi',
        purpose: 'Guarantee ECMA-376 valid pPr/rPr ordering, heading start-alignment + keepNext, verse keepLines, table bidiVisual, and RTL footnote separator.',
      },
      {
        stage: 'Stage 6 — Visual QA Gate',
        tool: 'word_audit_and_render',
        purpose: 'Render real PDF & PNG pages into Pages/ and inspect both OOXML defects and rendered page balance before delivery.',
      },
    ],
    ooxmlComplianceRules: [
      'Always set Complex Script font attributes (w:rFonts w:cs, w:szCs, w:bCs, w:lang w:bidi="ar-SA") on Arabic runs.',
      'Use <w:bidi/> + <w:jc w:val="start"/> + <w:keepNext/> + <w:widowControl/> on RTL headings so numbered and bilingual headings align physically right without reversing punctuation.',
      'Use <w:bidi/> + <w:jc w:val="both"/> on Arabic body paragraphs with line spacing >= 1.25x for diacritic clearance.',
      'Wrap Quranic verses and Hadiths with <w:keepLines/> to prevent page-break splitting.',
      'Use <w:bidiVisual/> + <w:tblHeader/> + <w:cantSplit/> on RTL tables.',
      'Set <w:titlePg/> (differentFirstPage) whenever a cover page is present.',
    ],
  };
}
