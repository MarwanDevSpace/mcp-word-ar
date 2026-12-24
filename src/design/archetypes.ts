import {
  computeTypographyReasoning,
  checkFontAvailability,
  hardenThemePaletteContrast,
  type ContrastAuditReport,
  type FontAvailabilityResult,
  type TypographyReasoning,
} from './design_intelligence.js';
import {
  detectDisciplineRegister,
  type DisciplineRegisterProfile,
} from './discipline_registers.js';
import {
  applyPaletteOverride,
  DESIGN_THEMES,
  type PageDesignTheme,
  type PaletteOverride,
  type ThemeId,
} from './themes.js';

export type CoverLayoutId =
  | 'academic_crest'
  | 'editorial_hero'
  | 'malzama_modern'
  | 'tech_blueprint'
  | 'executive_split'
  | 'minimal_typographic';

export type HeadingStyleVariant = 'classic' | 'accent_bar' | 'banner';

export type TopicDomainId =
  | 'ai_software'
  | 'medicine_health'
  | 'islamic_heritage'
  | 'finance_business'
  | 'law_contracts'
  | 'engineering_energy'
  | 'education_university'
  | 'editorial_culture';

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
  recommendedCoverLayout: CoverLayoutId;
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
    recommendedCoverLayout: 'academic_crest',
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
      { title: 'المستخلص (Abstract)', level: 1, purpose: 'ملخص علمي مركز بالعربية يليه ملخص إنجليزي معزول LTR', recommendedBlocks: ['paragraph', 'kpiGrid'] },
      { title: 'المقدمة ومنهجية البحث', level: 1, purpose: 'إشكالية البحث، أهميته، أهدافه، وحدوده المنهجية', recommendedBlocks: ['paragraph', 'list'] },
      { title: 'المبحث الأول: الإطار النظري والتأصيل المفاهيمي', level: 1, purpose: 'تأصيل المصطلحات والشواهد والنصوص', recommendedBlocks: ['heading', 'paragraph', 'callout', 'footnote'] },
      { title: 'المبحث الثاني: الدراسة التحليلية والتطبيقية', level: 1, purpose: 'عرض البيانات المقارنة والنتائج المجدولة والرسوم البيانية', recommendedBlocks: ['heading', 'paragraph', 'table', 'image'] },
      { title: 'الخاتمة والنتائج والتوصيات', level: 1, purpose: 'خلاصة النتائج العلمية المرقّمة والتوصيات العملية', recommendedBlocks: ['list'] },
      { title: 'قائمة المصادر والمراجع', level: 1, purpose: 'فهرسة أبجدية دقيقة للمراجع العربية ثم الأجنبية المعزولة', recommendedBlocks: ['list'] },
    ],
    designNotes: [
      'Use academic_crest cover layout with optional bespoke cover artwork (cover_banner or Nano Banana editorial art).',
      'Use 3.0 cm right binding margin for RTL print/thesis binding.',
      'Enable differentFirstPage so Cover Page displays no header or page number.',
      'Wrap Quranic verses ﴿...﴾ and Hadiths in verse/hadith callouts with keepLines.',
      'Insert real footnotes (word_add_footnote) with RTL-aligned separator line.',
    ],
  },
  {
    id: 'study_malzama',
    nameAr: 'ملزمة جامعية / ملخص محاضرة دراسية',
    nameEn: 'University Study Guide & Lecture Handout (Malzama)',
    recommendedTheme: 'malzama_modern',
    recommendedCoverLayout: 'malzama_modern',
    keywords: [
      { term: 'ملزمة', weight: 5 },
      { term: 'ملازم', weight: 5 },
      { term: 'محاضرة', weight: 4 },
      { term: 'مادة', weight: 3 },
      { term: 'امتحان', weight: 4 },
      { term: 'مراجعة', weight: 3 },
      { term: 'تلخيص', weight: 3 },
      { term: 'طلاب', weight: 3 },
      { term: 'مقرر', weight: 4 },
      { term: 'شرح', weight: 2 },
      { term: 'malzama', weight: 5 },
      { term: 'lecture', weight: 4 },
      { term: 'study guide', weight: 4 },
      { term: 'notes', weight: 3 },
      { term: 'exam', weight: 3 },
      { term: 'syllabus', weight: 3 },
    ],
    requiresCoverPage: true,
    requiresToc: false,
    differentFirstPage: true,
    numeralSystem: 'western',
    pageNumberStyle: 'arabic_of_total',
    writingRegisterAr: 'تعليمية واضحة ومشروحة بأسلوب جامعي مبسّط ومنظم بصرياً: أهداف تعليمية، تعريفات مركّزة، مقارنات ثنائية، تنبيهات امتحانية، ومخططات توضيحية.',
    writingRegisterEn: 'Scannable, student-friendly university lecture notes featuring objectives, definition cards, side-by-side comparisons, process diagrams, and exam review tips.',
    sections: [
      { title: 'بطاقة المحاضرة والأهداف التعليمية', level: 1, purpose: 'رمز المقرر، المرحلة، الأستاذ، ومخرجات التعلم المتوقعة', recommendedBlocks: ['keyValueMeta', 'list'] },
      { title: 'المفاهيم الأساسية والتعريفات', level: 1, purpose: 'تبسيط المصطلحات المحورية داخل بطاقات تعريف بارزة', recommendedBlocks: ['heading', 'callout', 'paragraph'] },
      { title: 'التحليل المقارن والمخططات التوضيحية', level: 1, purpose: 'مقارنات ثنائية، جداول، ومخطط مسار من Python Visual Studio', recommendedBlocks: ['twoColumnComparison', 'table', 'image'] },
      { title: 'تنبيهات امتحانية ومراجعة نموذجية (Q&A)', level: 1, purpose: 'أخطاء شائعة وأسئلة متوقعة مع إجابات نموذجية مختصرة', recommendedBlocks: ['callout', 'list'] },
    ],
    designNotes: [
      'Use malzama_modern cover layout with course badgeText, key highlights, and tailored cover artwork.',
      'Pair definition callouts with amber exam_tip callouts and twoColumnComparison cards to prevent walls of text.',
      'Generate at least one crisp Arabic process_flow or architecture_diagram via word_generate_visual.',
    ],
  },
  {
    id: 'official_letter',
    nameAr: 'خطاب رسمي / مذكرة إدارية معتمدة',
    nameEn: 'Official Ministerial / Administrative Letter',
    recommendedTheme: 'royal_diwani',
    recommendedCoverLayout: 'minimal_typographic',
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
      { title: 'الترويسة والبسملة وبيانات القيد', level: 1, purpose: 'الرقم، التاريخ الهجري/الميلادي، والمرفقات', recommendedBlocks: ['keyValueMeta', 'divider'] },
      { title: 'المخاطَب والتحية الافتتاحية', level: 2, purpose: 'اللقب الوظيفي الدقيق وعبارة السلام الرسمية', recommendedBlocks: ['paragraph'] },
      { title: 'الموضوع والمتن الرئيسي', level: 2, purpose: 'عرض الوقائع والطلب أو التوجيه بدقة وإيجاز مبرهن', recommendedBlocks: ['paragraph', 'list'] },
      { title: 'التحية الختامية والتوقيع والختم', level: 2, purpose: 'توقيع المسؤول في شبكة توقيع يمينية نظيفة', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Keep single-page letters balanced on exactly 1 page — verify via word_audit_and_render so signature block never spills onto page 2.',
      'Use subtle institutional page border and crisp keyValueMeta letterhead strip (no heavy cover page or decorative images).',
    ],
  },
  {
    id: 'executive_report',
    nameAr: 'تقرير تنفيذي / تقرير أداء ومؤشرات',
    nameEn: 'Executive & Performance Report',
    recommendedTheme: 'modern_executive',
    recommendedCoverLayout: 'executive_split',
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
    writingRegisterEn: 'Decision-oriented executive clarity anchored in KPIs, visual summary callouts, charts, and structured comparison tables.',
    sections: [
      { title: 'الملخص التنفيذي وأهم الأرقام', level: 1, purpose: 'خلاصة سريعة لصاحب القرار مع بطاقات KPI بارزة', recommendedBlocks: ['callout', 'kpiGrid'] },
      { title: 'مؤشرات الأداء الرئيسية (KPIs)', level: 1, purpose: 'مقارنة المستهدف بالمتحقق مع رسم بياني وجدول منسق', recommendedBlocks: ['image', 'table'] },
      { title: 'التحليل التشغيلي والتحديات الحرجة', level: 1, purpose: 'تشخيص الفجوات والمخاطر وخطط الاحتواء', recommendedBlocks: ['twoColumnComparison', 'list', 'callout'] },
      { title: 'التوصيات وخارطة التنفيذ', level: 1, purpose: 'قرارات محددة بمسؤولين وتواريخ استحقاق', recommendedBlocks: ['table', 'signatureBlock'] },
    ],
    designNotes: [
      'Use executive_split cover layout with crisp KPI highlights.',
      'Embed at least one Python bar_chart or donut_chart matching the document hex palette.',
      'Repeat table headers (tblHeader + keepNext) and prevent row splitting (cantSplit).',
    ],
  },
  {
    id: 'legal_contract',
    nameAr: 'عقد اتفاقية / وثيقة قانونية ملزمة',
    nameEn: 'Legal Contract & Binding Agreement',
    recommendedTheme: 'legal_formal',
    recommendedCoverLayout: 'minimal_typographic',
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
    writingRegisterEn: 'Unambiguous legal drafting with numbered clauses, defined terms, obligations, and dual-party aligned signature blocks.',
    sections: [
      { title: 'ديباجة العقد وتوصيف الأطراف', level: 1, purpose: 'التاريخ والمكان والصفة النظامية للطرفين', recommendedBlocks: ['keyValueMeta', 'paragraph'] },
      { title: 'التمهيد', level: 2, purpose: 'بيان الغرض ويُعد جزءاً لا يتجزأ من العقد', recommendedBlocks: ['paragraph'] },
      { title: 'المواد والبنود التعاقدية', level: 2, purpose: 'نطاق العمل، المقابل المالي، المدة، السرية، الإنهاء، النزاعات', recommendedBlocks: ['heading', 'list', 'paragraph'] },
      { title: 'توقيع وختم الطرفين', level: 2, purpose: 'جدول توقيع متناظر للطرف الأول والطرف الثاني والشهود', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Always display "صفحة X من Y" in footer on every page for legal tampering integrity.',
      'Use monochrome high-contrast palette with crisp single page border and zero decorative imagery.',
      'Use multi-row aligned signatureBlock so dual-party signature lines line up horizontally.',
    ],
  },
  {
    id: 'policy_manual',
    nameAr: 'دليل سياسات وإجراءات تشغيلية (SOP)',
    nameEn: 'Policy & Standard Operating Procedures Manual',
    recommendedTheme: 'modern_executive',
    recommendedCoverLayout: 'executive_split',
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
    writingRegisterEn: 'Normative procedural writing using crisp imperative rules, RACI tables, process diagrams, and numbered workflows.',
    sections: [
      { title: 'بطاقة ضبط الوثيقة والإصدارات', level: 1, purpose: 'رقم الإصدار، المالك، تاريخ الاعتماد، سجل التعديلات', recommendedBlocks: ['keyValueMeta', 'table'] },
      { title: 'الهدف ونطاق التطبيق والتعريفات', level: 1, purpose: 'تحديد الفئات المشمولة والمصطلحات المعتمدة', recommendedBlocks: ['paragraph', 'callout'] },
      { title: 'السياسات والضوابط الإلزامية', level: 1, purpose: 'القواعد الملزمة والاستثناءات', recommendedBlocks: ['list', 'callout'] },
      { title: 'الإجراءات التفصيلية ومصفوفة الصلاحيات', level: 1, purpose: 'تسلسل خطوات العمل ومخطط process_flow', recommendedBlocks: ['image', 'list', 'table'] },
    ],
    designNotes: [
      'Include Document Control Table right after cover page.',
      'Use warning/notice callouts for compliance rules and a process_flow diagram for SOP steps.',
    ],
  },
  {
    id: 'meeting_minutes',
    nameAr: 'محضر اجتماع وقرارات مجلس / لجنة',
    nameEn: 'Meeting Minutes & Board Resolutions',
    recommendedTheme: 'editorial_classic',
    recommendedCoverLayout: 'minimal_typographic',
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
      { title: 'بيانات الجلسة وكشف الحضور والاعتذار', level: 1, purpose: 'التاريخ، الوقت، المكان، النصاب، والأسماء', recommendedBlocks: ['keyValueMeta', 'table'] },
      { title: 'جدول الأعمال والمداولات', level: 1, purpose: 'ملخص موضوعي لكل بند نوقش', recommendedBlocks: ['list', 'paragraph'] },
      { title: 'القرارات المعتمدة وجدول التكليفات', level: 1, purpose: 'القرار، الجهة المنفّذة، وموعد الإنجاز', recommendedBlocks: ['callout', 'table'] },
      { title: 'اعتماد رئيس الجلسة والمقرر', level: 1, purpose: 'توقيعات الاعتماد الرسمي', recommendedBlocks: ['signatureBlock'] },
    ],
    designNotes: [
      'Place attendance metadata in a crisp keyValueMeta strip + 2/4-column table at top of page 1.',
      'Keep action items table cleanly formatted with right-to-left column order.',
    ],
  },
  {
    id: 'book_monograph',
    nameAr: 'كتاب / مؤلّف / دراسة مطوّلة',
    nameEn: 'Book, Monograph & Long-Form Publication',
    recommendedTheme: 'editorial_classic',
    recommendedCoverLayout: 'editorial_hero',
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
    writingRegisterAr: 'أدبية فكرية رفيعة الإيقاع، بفصول تبدأ على صفحات جديدة، وحواشٍ سفلية متسقة، وتنفس بصري رحب يليق بالطباعة.',
    writingRegisterEn: 'Print-ready editorial monograph using B5/Royal or A4 page geometry, chapter page breaks, bespoke cover art, and harmonious typography.',
    sections: [
      { title: 'الإهداء والمقدمة', level: 1, purpose: 'تمهيد القارئ لرسالة الكتاب ومنهجه', recommendedBlocks: ['paragraph', 'pageBreak'] },
      { title: 'الفصول الرئيسية', level: 1, purpose: 'بناء سردي/تحليلي منظم مع فواصل صفحات بين الفصول', recommendedBlocks: ['heading', 'paragraph', 'callout', 'footnote', 'pageBreak'] },
      { title: 'الخاتمة والفهارس', level: 1, purpose: 'الخلاصة وفهرس المصادر', recommendedBlocks: ['paragraph', 'list'] },
    ],
    designNotes: [
      'Use editorial_hero cover with bespoke Nano Banana or Python cover_banner artwork.',
      'Consider B5 or Royal page size for print books, with extra right binding margin.',
      'Insert pageBreak before each major Chapter (H1).',
    ],
  },
  {
    id: 'bilingual_proposal',
    nameAr: 'مقترح فني / وثيقة ثنائية اللغة (عربي + إنجليزي)',
    nameEn: 'Bilingual Arabic-English Technical Proposal & Spec',
    recommendedTheme: 'bilingual_tech',
    recommendedCoverLayout: 'tech_blueprint',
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
    writingRegisterEn: 'Crisp bilingual engineering specification with isolated LTR blocks, harmonized Cairo/Dubai + Segoe UI typography, and layered architecture diagrams.',
    sections: [
      { title: 'الملخص التنفيذي | Executive Summary', level: 1, purpose: 'نظرة عامة متكاملة بالعربية والإنجليزية مع مؤشرات SLA', recommendedBlocks: ['paragraph', 'kpiGrid'] },
      { title: 'نطاق العمل والمعمارية | Scope & Architecture', level: 1, purpose: 'المتطلبات والمكونات ومخطط architecture_diagram', recommendedBlocks: ['heading', 'image', 'list'] },
      { title: 'الجدول الزمني والتسعير | Timeline & Deliverables', level: 1, purpose: 'جداول المراحل والمخرجات', recommendedBlocks: ['table'] },
    ],
    designNotes: [
      'Use tech_blueprint cover layout with Python cover_banner(motif="tech_grid").',
      'Use bilingual_tech theme (Cairo headings + Dubai body + Segoe UI Latin — installed-safe, zero tofu!).',
      'Use direction: "ltr" on standalone English paragraphs, English lists, and English tables.',
    ],
  },
];

interface TopicDomainProfile {
  id: TopicDomainId;
  label: string;
  keywords: string[];
  paletteOverride: PaletteOverride;
  headingVariant: HeadingStyleVariant;
  recommendedBannerMotif: 'islamic_geometric' | 'tech_grid' | 'executive_waves' | 'academic_ribbon' | 'minimal_architectural';
  recommendedVisuals: string[];
  nanoBananaArtPromptHint: string;
}

const TOPIC_DOMAIN_PROFILES: TopicDomainProfile[] = [
  {
    id: 'ai_software',
    label: 'Artificial Intelligence & Software Engineering',
    keywords: ['ذكاء اصطناعي', 'وكلاء', 'برمجة', 'خوارزمي', 'هندسة برمجيات', 'بيانات', 'أمن سيبراني', 'سحابي', 'api', 'ai', 'agent', 'llm', 'software', 'cyber', 'cloud', 'architecture', 'ooxml', 'system'],
    paletteOverride: { primary: '1E1B4B', accent: '0891B2', surfaceLight: 'EEF2FF', surfaceVerse: 'ECFEFF', borderSubtle: 'CBD5E1' },
    headingVariant: 'accent_bar',
    recommendedBannerMotif: 'tech_grid',
    recommendedVisuals: ['cover_banner (motif: tech_grid)', 'architecture_diagram', 'process_flow'],
    nanoBananaArtPromptHint: 'Minimalist glassmorphic geometric nodes & flowing optical pathways on bright clean slate canvas, deep indigo (#1E1B4B) & cyan (#0891B2), zero text, 16:9 editorial illustration.',
  },
  {
    id: 'medicine_health',
    label: 'Medicine, Healthcare & Life Sciences',
    keywords: ['طب', 'صحة', 'سريري', 'دواء', 'مرضى', 'مستشفى', 'تمريض', 'علاج', 'medical', 'health', 'clinical', 'hospital', 'pharma', 'bio'],
    paletteOverride: { primary: '0F5C6E', accent: 'B45309', surfaceLight: 'F0FDFA', surfaceVerse: 'FFFBEB', borderSubtle: '99F6E4' },
    headingVariant: 'accent_bar',
    recommendedBannerMotif: 'executive_waves',
    recommendedVisuals: ['cover_banner (motif: executive_waves)', 'bar_chart', 'process_flow'],
    nanoBananaArtPromptHint: 'Clean modern editorial abstract of clinical light, soft translucent cellular waves in deep teal (#0F5C6E) and warm amber (#B45309) accents on crisp white, zero text, 16:9.',
  },
  {
    id: 'islamic_heritage',
    label: 'Islamic Studies, Arabic Heritage & Jurisprudence',
    keywords: ['فقه', 'شريعة', 'قرآن', 'حديث', 'تفسير', 'تراث', 'إسلامي', 'بلاغة', 'نحو', 'عقيدة', 'أصول', 'islamic', 'fiqh', 'quran', 'hadith', 'arabic'],
    paletteOverride: { primary: '0F4C3A', accent: '9A7B3E', surfaceLight: 'F2F7F5', surfaceVerse: 'F7F5EC', borderSubtle: 'CBD5D0' },
    headingVariant: 'classic',
    recommendedBannerMotif: 'islamic_geometric',
    recommendedVisuals: ['cover_banner (motif: islamic_geometric)', 'bar_chart'],
    nanoBananaArtPromptHint: 'Refined minimalist architectural editorial banner inspired by classical Arabic geometric latticework and warm manuscript light, deep emerald (#0F4C3A) and antique gold (#9A7B3E) on ivory (#F7F5EC), zero text, 16:9.',
  },
  {
    id: 'finance_business',
    label: 'Finance, Strategy & Executive Business',
    keywords: ['مالي', 'استثمار', 'ميزانية', 'أرباح', 'مبيعات', 'تسويق', 'شركة', 'استراتيجية', 'أعمال', 'مؤشرات', 'finance', 'business', 'revenue', 'kpi', 'strategy', 'market', 'quarterly'],
    paletteOverride: { primary: '0F2C59', accent: '0F766E', surfaceLight: 'F1F5F9', surfaceVerse: 'EFF6FF', borderSubtle: 'CBD5E1' },
    headingVariant: 'banner',
    recommendedBannerMotif: 'executive_waves',
    recommendedVisuals: ['cover_banner (motif: executive_waves)', 'bar_chart', 'line_chart', 'donut_chart'],
    nanoBananaArtPromptHint: 'Ultra-clean modern architectural glass & shadow abstract suggesting executive precision and forward momentum, deep navy (#0F2C59) and steel teal (#0F766E), zero text, 16:9.',
  },
  {
    id: 'engineering_energy',
    label: 'Engineering, Sustainability & Clean Energy',
    keywords: ['طاقة', 'كهرباء', 'بناء', 'هندسة', 'بيئة', 'استدامة', 'مصنع', 'ميكانيك', 'مدني', 'energy', 'solar', 'engineering', 'sustainability', 'green', 'industrial'],
    paletteOverride: { primary: '14532D', accent: 'B45309', surfaceLight: 'F0FDF4', surfaceVerse: 'FEFCE8', borderSubtle: 'BBF7D0' },
    headingVariant: 'accent_bar',
    recommendedBannerMotif: 'minimal_architectural',
    recommendedVisuals: ['cover_banner (motif: minimal_architectural)', 'line_chart', 'architecture_diagram'],
    nanoBananaArtPromptHint: 'Minimalist modern architectural geometry inspired by solar panels, daylight and sustainable concrete structures, forest green (#14532D) and warm ochre (#B45309), zero text, 16:9.',
  },
  {
    id: 'law_contracts',
    label: 'Law, Compliance & Official Governance',
    keywords: ['عقد', 'قانون', 'اتفاقية', 'مادة', 'بند', 'محكمة', 'حوكمة', 'لائحة', 'وزاري', 'خطاب رسمي', 'law', 'legal', 'contract', 'nda', 'compliance', 'policy'],
    paletteOverride: { primary: '111827', accent: '4B5563', surfaceLight: 'F3F4F6', surfaceVerse: 'F9FAFB', borderSubtle: '9CA3AF' },
    headingVariant: 'classic',
    recommendedBannerMotif: 'minimal_architectural',
    recommendedVisuals: ['minimal typographic layout (no decorative imagery needed for formal legal authority)'],
    nanoBananaArtPromptHint: 'Not recommended for binding legal contracts or ministerial letters; preserve typographic authority.',
  },
  {
    id: 'education_university',
    label: 'University Education, Pedagogy & Study Handouts',
    keywords: ['جامعة', 'كلية', 'ملزمة', 'محاضرة', 'طالب', 'امتحان', 'منهج', 'مقرر', 'تدريس', 'university', 'course', 'lecture', 'exam', 'student', 'malzama', 'education'],
    paletteOverride: { primary: '312E81', accent: '0D9488', surfaceLight: 'EEF2FF', surfaceVerse: 'FFFBEB', borderSubtle: 'CBD5E1' },
    headingVariant: 'banner',
    recommendedBannerMotif: 'academic_ribbon',
    recommendedVisuals: ['cover_banner (motif: academic_ribbon)', 'process_flow', 'donut_chart'],
    nanoBananaArtPromptHint: 'Bright, refined university press editorial banner with layered academic geometric shapes in deep indigo (#312E81) and teal (#0D9488) on light slate canvas, zero text, 16:9.',
  },
  {
    id: 'editorial_culture',
    label: 'Editorial Publishing, Literature & Culture',
    keywords: ['كتاب', 'ثقافة', 'أدب', 'فكر', 'مقال', 'تاريخ', 'قراءة', 'رواية', 'فلسفة', 'culture', 'literature', 'editorial', 'history', 'book', 'essay'],
    paletteOverride: { primary: '4A1D2F', accent: '9A7B3E', surfaceLight: 'FAF7F5', surfaceVerse: 'FBF8F1', borderSubtle: 'DDD4C8' },
    headingVariant: 'classic',
    recommendedBannerMotif: 'islamic_geometric',
    recommendedVisuals: ['cover_banner (motif: minimal_architectural)', 'donut_chart'],
    nanoBananaArtPromptHint: 'Editorial book-cover inspired minimalist paper relief & warm architectural light in deep burgundy (#4A1D2F) and brushed gold (#9A7B3E) on warm ivory, zero text, 16:9.',
  },
];

export interface BespokeDesignDirectorPlan {
  detectedDomain: TopicDomainId;
  domainLabel: string;
  recommendedCoverLayout: CoverLayoutId;
  recommendedPaletteOverride: PaletteOverride;
  recommendedHeadingVariant: HeadingStyleVariant;
  recommendedTableStyle: 'executive_filled' | 'academic_booktabs' | 'minimal_borderless' | 'striped_grid';
  recommendedBannerMotif: TopicDomainProfile['recommendedBannerMotif'];
  recommendedVisualBlocks: string[];
  recommendedPythonVisuals: string[];
  nanoBananaArtDirection: {
    recommended: boolean;
    rationale: string;
    promptGuidance?: string;
  };
}

export interface UserAlignmentBrief {
  preBuildSummaryLines: string[];
  clarificationQuestionsIfAmbiguous: string[];
  postBuildReviewChecklist: string[];
}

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
  contrastAudit: ContrastAuditReport;
  contrastAdjustments: string[];
  typographyReasoning: TypographyReasoning;
  fontAvailability: FontAvailabilityResult[];
  disciplineEloquence: DisciplineRegisterProfile;
  bespokeDesignDirector: BespokeDesignDirectorPlan;
  userAlignmentBrief: UserAlignmentBrief;
  sectionBlueprint: ArchetypeSectionBlueprint[];
  designNotes: string[];
  recommendedWorkflow: Array<{
    stage: string;
    tool: string;
    purpose: string;
  }>;
  ooxmlComplianceRules: string[];
}

function detectTopicDomain(lowerBrief: string, archetypeId: string): TopicDomainProfile {
  let best: TopicDomainProfile | null = null;
  let bestHits = 0;

  // Score subject-matter domains first so format words ("ملزمة", "محاضرة", "امتحان")
  // never mask the actual subject (e.g. an AI Malzama gets ai_software palette, a medical Malzama gets medicine_health!).
  const formatOnlyDomains = new Set<TopicDomainId>(['education_university', 'editorial_culture']);

  for (const profile of TOPIC_DOMAIN_PROFILES) {
    if (formatOnlyDomains.has(profile.id)) continue;
    let hits = 0;
    for (const kw of profile.keywords) {
      if (lowerBrief.includes(kw.toLowerCase())) hits++;
    }
    if (hits > bestHits) {
      bestHits = hits;
      best = profile;
    }
  }

  if (best && bestHits > 0) return best;

  for (const profile of TOPIC_DOMAIN_PROFILES) {
    if (!formatOnlyDomains.has(profile.id)) continue;
    let hits = 0;
    for (const kw of profile.keywords) {
      if (lowerBrief.includes(kw.toLowerCase())) hits++;
    }
    if (hits > bestHits) {
      bestHits = hits;
      best = profile;
    }
  }

  if (best) return best;

  // Archetype-aware fallback so underspecified briefs still get distinct bespoke palettes!
  switch (archetypeId) {
    case 'academic_research':
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'islamic_heritage')!;
    case 'study_malzama':
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'education_university')!;
    case 'bilingual_proposal':
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'ai_software')!;
    case 'legal_contract':
    case 'official_letter':
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'law_contracts')!;
    case 'book_monograph':
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'editorial_culture')!;
    default:
      return TOPIC_DOMAIN_PROFILES.find((p) => p.id === 'finance_business')!;
  }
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
      selected = DOCUMENT_ARCHETYPES.find((a) => a.id === 'executive_report')!;
      confidenceScore = 0.45;
    }
  }

  const domain = detectTopicDomain(lower, selected.id);
  const discipline = detectDisciplineRegister(brief, selected.id);
  const baseTheme = DESIGN_THEMES[preferredTheme ?? selected.recommendedTheme];
  // Apply discipline palette override automatically ONLY when user did not explicitly pin a theme
  // (keeps official_letter Royal Diwani burgundy & legal_contract monochrome intact)
  const shouldApplyDomainPalette =
    !preferredTheme &&
    selected.id !== 'official_letter' &&
    selected.id !== 'legal_contract';

  const rawDesignSystem = shouldApplyDomainPalette
    ? applyPaletteOverride(baseTheme, discipline.paletteOverride)
    : baseTheme;

  // Harden palette mathematically to satisfy WCAG 2.1 contrast invariants
  const { theme: designSystem, audit: contrastAudit, adjustments: contrastAdjustments } =
    hardenThemePaletteContrast(rawDesignSystem);

  const typographyReasoning = computeTypographyReasoning(designSystem, selected.id, discipline.harmonyScheme);
  const fontAvailability = checkFontAvailability([
    designSystem.fonts.arabicHeading,
    designSystem.fonts.arabicBody,
    designSystem.fonts.latinHeading,
    designSystem.fonts.latinBody,
  ]);

  const recommendedVisualBlocks = Array.from(
    new Set([
      ...discipline.recommendedOoxmlBlocks,
      ...(selected.id === 'study_malzama'
        ? ['keyValueMeta', 'callout[definition]', 'twoColumnComparison', 'callout[exam_tip]', 'checklist']
        : selected.id === 'executive_report'
          ? ['kpiGrid', 'statBar', 'multiColumnCards', 'timeline', 'pullQuote']
          : []),
    ])
  );

  const isRestrainedFormal =
    selected.id === 'legal_contract' ||
    selected.id === 'official_letter' ||
    selected.id === 'meeting_minutes';

  const nanoBananaRecommended = !isRestrainedFormal;

  const recommendedTableStyle: BespokeDesignDirectorPlan['recommendedTableStyle'] =
    selected.id === 'academic_research' || selected.id === 'book_monograph'
      ? 'academic_booktabs'
      : selected.id === 'legal_contract'
        ? 'striped_grid'
        : 'executive_filled';

  const bespokeDesignDirector: BespokeDesignDirectorPlan = {
    detectedDomain: domain.id,
    domainLabel: discipline.nameEn,
    recommendedCoverLayout: selected.recommendedCoverLayout,
    recommendedPaletteOverride: shouldApplyDomainPalette ? discipline.paletteOverride : {},
    recommendedHeadingVariant: isRestrainedFormal ? 'classic' : domain.headingVariant,
    recommendedTableStyle,
    recommendedBannerMotif: domain.recommendedBannerMotif,
    recommendedVisualBlocks,
    recommendedPythonVisuals: Array.from(new Set([...discipline.recommendedPythonVisuals, ...domain.recommendedVisuals])),
    nanoBananaArtDirection: {
      recommended: nanoBananaRecommended,
      rationale: nanoBananaRecommended
        ? `Bespoke editorial cover artwork elevates '${selected.nameEn}' in discipline '${discipline.nameEn}' and eliminates generic AI-template sameness.`
        : `Keep '${selected.nameEn}' typographically restrained with no decorative cover illustration to preserve formal authority.`,
      promptGuidance: nanoBananaRecommended ? domain.nanoBananaArtPromptHint : undefined,
    },
  };

  const userAlignmentBrief: UserAlignmentBrief = {
    preBuildSummaryLines: [
      `التخصص والسجل اللغوي: ${discipline.nameAr} (${discipline.id})`,
      `المعمارية والغلاف: ${selected.nameAr} — غلاف ${selected.recommendedCoverLayout} + ثيم ${designSystem.id}`,
      `التناغم والتباين (WCAG 2.1): #${designSystem.colors.primary} / #${designSystem.colors.accent} (${discipline.harmonyScheme}) — تباين المتن ${contrastAudit.bodyOnWhite}:1`,
      `الخطوط: ${designSystem.fonts.arabicHeading} / ${designSystem.fonts.arabicBody} + ${designSystem.fonts.latinBody}`,
      `العناصر البصرية المقترحة: ${recommendedVisualBlocks.slice(0, 6).join(' · ')} + رسوم Python (${discipline.recommendedPythonVisuals.slice(0, 2).join(', ')})`,
    ],
    clarificationQuestionsIfAmbiguous: [
      'هل تفضّل نظام الأرقام المشرقية (٠-٩) أم الغربية (0-9) أم نعتمد التوصية القياسية لهذا الاختصاص؟',
      'هل لديك شعار أو بيانات مؤسسية/اسم مؤلف/مرجع محدد لإدراجه في الغلاف أو الترويسة؟',
      'هل ترغب بتوليد رسوم بيانية أو صورة غلاف تحريرية مخصّصة (Nano Banana / Python Visual Studio)؟',
    ],
    postBuildReviewChecklist: [
      'مراجعة دقة المصطلح والبلاغة اللغوية وخلوّ النص من الحشو والكليشيهات الآلية.',
      'تأكيد وضوح التباين اللوني وتوازن الفراغ الأبيض وجمال تدرّج العناوين.',
      'فحص صور Pages/ للتأكد من خلوّ المستند من المربعات □□□□ والصفحات الختامية الفارغة.',
      'دعوة المستخدم لأي تعديل موضعي آمن عبر Stages 3–5 دون إعادة بناء المستند كاملاً.',
    ],
  };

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
    designSystem,
    contrastAudit,
    contrastAdjustments,
    typographyReasoning,
    fontAvailability,
    disciplineEloquence: discipline,
    bespokeDesignDirector,
    userAlignmentBrief,
    sectionBlueprint: selected.sections,
    designNotes: selected.designNotes,
    recommendedWorkflow: [
      {
        stage: 'Stage 2 — Compose (Bespoke Cover & Blocks)',
        tool: 'word_compose_document',
        purpose: `Build the complete .docx using theme '${designSystem.id}', coverLayout '${selected.recommendedCoverLayout}', paletteOverride, and varied blocks (${recommendedVisualBlocks.join(', ')}).`,
      },
      {
        stage: 'Stage 3.6 — Python Visual Studio',
        tool: 'word_generate_visual',
        purpose: 'Generate 220–300 DPI Arabic-shaped charts, process flows, architecture diagrams, or geometric cover banners directly into assets/.',
      },
      {
        stage: 'Stage 3 — Enrich (Optional)',
        tool: 'word_add_image / word_add_footnote / word_append_content',
        purpose: 'Embed Nano Banana or Python artwork from assets/ with captions or insert genuine RTL footnotes without overwriting existing content.',
      },
      {
        stage: 'Stage 4 — Linguistics',
        tool: 'word_repair_arabic_text',
        purpose: 'Normalize Arabic punctuation (، ؛ ؟), numeral consistency, and Unicode BiDi isolates around inline Latin terms.',
      },
      {
        stage: 'Stage 5 — BiDi & OOXML Gate',
        tool: 'word_enforce_bidi',
        purpose: 'Guarantee ECMA-376 valid pPr/rPr ordering, heading start-alignment + keepNext, explicit LTR w:bidi="0", verse keepLines, table bidiVisual, and RTL footnote separator.',
      },
      {
        stage: 'Stage 6 — Visual QA Gate',
        tool: 'word_audit_and_render',
        purpose: 'Render real PDF & PNG pages into Pages/ and inspect both OOXML defects and rendered page balance before delivery.',
      },
    ],
    ooxmlComplianceRules: [
      'Always set Complex Script font attributes (w:rFonts w:cs, w:szCs, w:bCs, w:lang w:bidi="ar-SA") on Arabic runs.',
      'Emit explicit <w:bidi w:val="0"/> and <w:rtl w:val="0"/> on LTR English paragraphs, lists (numId 5/6), and tables.',
      'Never italicize Arabic captions (Caption style & buildCaptionXml omit <w:i/><w:iCs/>).',
      'Use TOCHeading style (no outlineLvl) for Table of Contents title so TOC never lists itself.',
      'Use <w:keepNext/> inside repeating table headerRow paragraphs so table headers never orphan.',
      'Wrap Quranic verses and Hadiths with <w:keepLines/> to prevent page-break splitting.',
      'Set <w:titlePg/> (differentFirstPage) whenever a cover page is present.',
    ],
  };
}
