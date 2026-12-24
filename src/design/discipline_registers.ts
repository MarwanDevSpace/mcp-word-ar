import { type PaletteOverride } from './themes.js';

export type DisciplineId =
  | 'islamic_sharia_fiqh'
  | 'academic_humanities'
  | 'computer_science_ai'
  | 'medicine_clinical'
  | 'law_judiciary'
  | 'finance_economics'
  | 'engineering_architecture'
  | 'education_malzama'
  | 'executive_governance'
  | 'scientific_stem'
  | 'journalism_editorial'
  | 'multilingual_localization';

export interface DisciplineRegisterProfile {
  id: DisciplineId;
  nameAr: string;
  nameEn: string;
  keywords: string[];
  paletteOverride: PaletteOverride;
  harmonyScheme: string;
  arabicRegister: string;
  englishRegister: string;
  otherLanguagesCraft: string;
  forbiddenAiClichesAr: string[];
  forbiddenAiClichesEn: string[];
  numeralAndUnitRule: string;
  recommendedOoxmlBlocks: string[];
  recommendedPythonVisuals: string[];
}

export const DISCIPLINE_REGISTERS: DisciplineRegisterProfile[] = [
  {
    id: 'islamic_sharia_fiqh',
    nameAr: 'العلوم الشرعية والفقه وأصوله والتراث الإسلامي',
    nameEn: 'Islamic Studies, Fiqh & Classical Heritage',
    keywords: ['فقه', 'شريعة', 'قرآن', 'حديث', 'تفسير', 'أصول', 'عقيدة', 'سيرة', 'تراث', 'تزكية', 'مقاصد', 'fiqh', 'sharia', 'quran', 'hadith', 'tafsir', 'islamic'],
    paletteOverride: { primary: '0F4C3A', accent: '8A6B2F', surfaceLight: 'F2F7F5', surfaceVerse: 'F7F5EC', borderSubtle: 'CBD5D0' },
    harmonyScheme: 'Emerald-Antique Gold (Classical Manuscript Harmony)',
    arabicRegister: 'لغة علمية تراثية رصينة دقيقة المصطلح (الأقوال المعتبرة، الترجيح المعلل، التخريج الصارم للآيات والأحاديث بالحواشي السفلية)، مع صون الهمزات والألف المقصورة والتشكيل الكامل للشواهد.',
    englishRegister: 'Scholarly transliteration consistency (DIN/ALA-LC style where applicable), precise jurisprudence terminology (e.g., juristic preference, analogical reasoning), calm academic tone.',
    otherLanguagesCraft: 'عند إدراج شواهد فرنسية أو ألمانية، التزم بمسافات الترقيم الفرنسية وعزل الأعلام والمصطلحات المنسوخة بالحروف اللاتينية.',
    forbiddenAiClichesAr: ['وفي عالمنا المعاصر الذي يشهد تطوراً متسارعاً', 'مما لا شك فيه أن ديننا الحنيف', 'يجدر بنا أن نذكر'],
    forbiddenAiClichesEn: ['in today’s fast-paced world', 'it goes without saying', 'rich tapestry'],
    numeralAndUnitRule: 'أرقام عربية مشرقية (٠-٩) عبر كامل المتن والحواشي والفهارس؛ وتُضبط أرقام الآيات والأحاديث بدقة داخل الأقواس المزهرة ﴿...﴾.',
    recommendedOoxmlBlocks: ['callout[verse]', 'callout[hadith]', 'pullQuote', 'table', 'footnote'],
    recommendedPythonVisuals: ['cover_banner (islamic_geometric)', 'timeline_graphic', 'bar_chart'],
  },
  {
    id: 'academic_humanities',
    nameAr: 'البحوث الأكاديمية والعلوم الإنسانية والاجتماعية',
    nameEn: 'Academic Research & Humanities',
    keywords: ['بحث', 'رسالة', 'ماجستير', 'دكتوراه', 'علم الاجتماع', 'نفس', 'فلسفة', 'تاريخ', 'لغويات', 'تربية', 'thesis', 'dissertation', 'humanities', 'sociology', 'linguistics'],
    paletteOverride: { primary: '1E3A5F', accent: '8C6D46', surfaceLight: 'F4F6F9', surfaceVerse: 'F8F5EE', borderSubtle: 'CBD5E1' },
    harmonyScheme: 'Deep Oxford Navy & Warm Bronze (Split Editorial)',
    arabicRegister: 'لغة محكّمة موضوعية بضمير الغائب (تستقصي الدراسة، تُظهر البيانات)، تعريف إجرائي للمفاهيم، توثيق متسلسل بالمتن والحواشي، وتمييز واضح بين الفرضية والنتيجة.',
    englishRegister: 'IMRaD/APA-aligned peer-reviewed prose with hedged claims (indicates, suggests, demonstrates), zero colloquial contractions, rigorous citation parity.',
    otherLanguagesCraft: 'Français académique: guillemets « » with non-breaking spaces before : ; ? ! and neutral impersonal register (il convient de noter).',
    forbiddenAiClichesAr: ['يُلعب دوراً محورياً لا غنى عنه', 'في نهاية المطاف', 'تسليط الضوء على جوانب متعددة'],
    forbiddenAiClichesEn: ['delve into', 'plays a pivotal role', 'comprehensive overview'],
    numeralAndUnitRule: 'أرقام مشرقية (٠-٩) في البحوث العربية الخالصة، وأرقام غربية (0-9) عند اعتماد APA الإنجليزية في المستخلصات والجداول اللاتينية.',
    recommendedOoxmlBlocks: ['kpiGrid', 'pullQuote', 'table', 'timeline', 'footnote'],
    recommendedPythonVisuals: ['bar_chart', 'line_chart', 'radar_chart', 'grouped_comparison'],
  },
  {
    id: 'computer_science_ai',
    nameAr: 'علوم الحاسوب وهندسة البرمجيات والذكاء الاصطناعي',
    nameEn: 'Computer Science, Software Engineering & AI',
    keywords: ['ذكاء اصطناعي', 'برمجة', 'وكلاء', 'خوارزمية', 'هندسة برمجيات', 'بيانات', 'أمن سيبراني', 'سحابي', 'واجهة برمجية', 'ai', 'agent', 'llm', 'api', 'software', 'cyber', 'cloud', 'architecture', 'ooxml', 'system'],
    paletteOverride: { primary: '1E1B4B', accent: '0E7490', surfaceLight: 'EEF2FF', surfaceVerse: 'ECFEFF', borderSubtle: 'CBD5E1' },
    harmonyScheme: 'Midnight Indigo & Technical Cyan (Cyber-Nordic Analogous)',
    arabicRegister: 'تقنية دقيقة ومباشرة، توحّد المصطلح العربي ومقابله الإنجليزي المعزول بعلامات BiDi في أول ذكر فقط، مع عدم تعريب أسماء الأطر أو الدوال البرمجية أو أوامر CLI.',
    englishRegister: 'RFC/IEEE engineering precision: active verbs, unambiguous invariants (MUST/SHOULD/MAY), concrete metrics (latency, throughput, error rate), zero marketing fluff.',
    otherLanguagesCraft: 'Keep code identifiers, MIME types, JSON keys, HTTP verbs, and version tags strictly LTR monospace across all human languages.',
    forbiddenAiClichesAr: ['ثورة رقمية غير مسبوقة', 'تفتح آفاقاً لا حدود لها', 'نقلة نوعية خارقة'],
    forbiddenAiClichesEn: ['game-changing', 'cutting-edge synergy', 'revolutionary paradigm'],
    numeralAndUnitRule: 'أرقام غربية (0-9) حصراً مع وحدات SI واضحة (ms, KB, MB, Gbps, %, P95, v2.2.0).',
    recommendedOoxmlBlocks: ['kpiGrid', 'codeBlock', 'twoColumnComparison', 'statBar', 'checklist', 'keyValueMeta'],
    recommendedPythonVisuals: ['architecture_diagram', 'process_flow', 'radar_chart', 'grouped_comparison', 'cover_banner (tech_grid)'],
  },
  {
    id: 'medicine_clinical',
    nameAr: 'الطب والعلوم الصحية والسريرية والصيدلة',
    nameEn: 'Medicine, Healthcare & Clinical Sciences',
    keywords: ['طب', 'صحة', 'سريري', 'دواء', 'مرضى', 'مستشفى', 'تمريض', 'تشخيص', 'علاج', 'وباء', 'medical', 'clinical', 'health', 'patient', 'hospital', 'pharma', 'cardiology', 'biotech'],
    paletteOverride: { primary: '0F5C6E', accent: '9A4A06', surfaceLight: 'F0FDFA', surfaceVerse: 'FFFBEB', borderSubtle: '99F6E4' },
    harmonyScheme: 'Clinical Teal & Warm Amber (Calm Evidence-Based Triad)',
    arabicRegister: 'علمية دقيقة عالية الحذر، تفصل بوضوح بين المؤشرات الإحصائية والنتائج السريرية وموانع الاستعمال، بأسلوب واضح لا يثير اللبس لدى الطبيب أو المريض.',
    englishRegister: 'Evidence-based clinical register (CONSORT/STROBE clarity), precise anatomical and pharmacological terms, confidence intervals and p-values accurately reported.',
    otherLanguagesCraft: 'Use International Nonproprietary Names (INN) for drugs and SI clinical units (mg/dL, mmol/L, mmHg) strictly isolated LTR.',
    forbiddenAiClichesAr: ['علاج سحري مضمون', 'النتائج المذهلة', 'حل جذري نهائي'],
    forbiddenAiClichesEn: ['miracle cure', 'groundbreaking breakthrough', 'guaranteed outcome'],
    numeralAndUnitRule: 'أرقام غربية (0-9) للجرعات والمؤشرات الحيوية والإحصاءات الحيوية (p < 0.05, CI 95%).',
    recommendedOoxmlBlocks: ['keyValueMeta', 'callout[warning]', 'statBar', 'checklist', 'table'],
    recommendedPythonVisuals: ['bar_chart', 'line_chart', 'grouped_comparison', 'process_flow'],
  },
  {
    id: 'law_judiciary',
    nameAr: 'القانون والعقود واللوائح القضائية',
    nameEn: 'Law, Binding Contracts & Judiciary',
    keywords: ['عقد', 'قانون', 'اتفاقية', 'مادة', 'بند', 'محكمة', 'قضائي', 'تشريع', 'تعهد', 'سرية', 'تحكيم', 'law', 'legal', 'contract', 'nda', 'clause', 'arbitration', 'compliance'],
    paletteOverride: { primary: '111827', accent: '374151', surfaceLight: 'F3F4F6', surfaceVerse: 'F9FAFB', borderSubtle: '9CA3AF' },
    harmonyScheme: 'Architectural Monochrome (High-Contrast Legal Authority)',
    arabicRegister: 'قانونية صارمة قاطعة الدلالة، تعريف رسمي للأطراف والمصطلحات في التمهيد، أفعال إلزام محددة (يلتزم، يُحظر، يؤول)، وصون تام من التعميم أو التضارب بين المواد.',
    englishRegister: 'Tight commercial drafting: capitalized defined terms, explicit obligations (shall/must/may not), governing law, severability, force majeure, and survival clauses.',
    otherLanguagesCraft: 'In bilingual contracts, explicitly state which language prevails in case of interpretive conflict.',
    forbiddenAiClichesAr: ['وبكل ود وتعاون مشترك', 'بأفضل صورة ممكنة', 'مما يعزز الثقة بين الجميع'],
    forbiddenAiClichesEn: ['reasonable efforts to make everyone happy', 'amicable vibes', 'world-class partnership'],
    numeralAndUnitRule: 'تُكتب المبالغ والمدد بالأرقام والكتابة معاً عند الإلزام القانوني (مثلاً: ثلاثون (٣٠) يوماً) مع ترقيم كل صفحة (صفحة X من Y).',
    recommendedOoxmlBlocks: ['keyValueMeta', 'callout[legal_notice]', 'checklist', 'table', 'signatureBlock'],
    recommendedPythonVisuals: ['timeline_graphic (optional for payment milestones only)'],
  },
  {
    id: 'finance_economics',
    nameAr: 'المالية والاقتصاد والتقارير الاستثمارية والتنفيذية',
    nameEn: 'Finance, Economics & Executive Reporting',
    keywords: ['مالي', 'استثمار', 'ميزانية', 'أرباح', 'إيرادات', 'مبيعات', 'تسويق', 'شركة', 'اقتصاد', 'مؤشرات', 'تقرير', 'ربع سنوي', 'سنوي', 'finance', 'economics', 'revenue', 'kpi', 'market', 'strategy', 'quarterly', 'executive'],
    paletteOverride: { primary: '0F2C59', accent: '0F766E', surfaceLight: 'F1F5F9', surfaceVerse: 'EFF6FF', borderSubtle: 'CBD5E1' },
    harmonyScheme: 'Corporate Navy & Slate Teal (Split-Executive Balance)',
    arabicRegister: 'حاسمة ومبنية على مبدأ الهرم المقلوب: الخلاصة والقرار والأثر المالي في الصدارة قبل التفاصيل التشغيلية، بأفعال قياسية ومقارنات رقمية دقيقة.',
    englishRegister: 'Board-ready investor prose: quantify deltas (YoY, QoQ, bps, ROI, EBITDA), highlight risks alongside mitigations, concise bullet conclusions.',
    otherLanguagesCraft: 'Standardize ISO 4217 currency codes (SAR, USD, EUR, IQD) and explicit reporting periods across all languages.',
    forbiddenAiClichesAr: ['نحو مستقبل مشرق ومزدهر', 'جهود جبارة ومخلصة', 'إنجازات عظيمة لا تُعد'],
    forbiddenAiClichesEn: ['unlock unprecedented value', 'skyrocket growth', 'holistic synergy'],
    numeralAndUnitRule: 'أرقام غربية (0-9) متسقة مع فواصل الآلاف والمؤشرات المئوية الدقيقة (YoY +18.4%, EBITDA 24.1%).',
    recommendedOoxmlBlocks: ['kpiGrid', 'statBar', 'multiColumnCards', 'pullQuote', 'timeline', 'checklist', 'table'],
    recommendedPythonVisuals: ['grouped_comparison', 'line_chart', 'donut_chart', 'matrix_2x2', 'radar_chart'],
  },
  {
    id: 'engineering_architecture',
    nameAr: 'الهندسة والعمارة والطاقة والاستدامة',
    nameEn: 'Engineering, Architecture & Clean Energy',
    keywords: ['هندسة', 'عمارة', 'طاقة', 'شمسية', 'كهرباء', 'بناء', 'إنشائي', 'بيئة', 'استدامة', 'مصنع', 'ميكانيك', 'مدني', 'energy', 'solar', 'engineering', 'structural', 'sustainability', 'green', 'industrial'],
    paletteOverride: { primary: '14532D', accent: '9A4A06', surfaceLight: 'F0FDF4', surfaceVerse: 'FEFCE8', borderSubtle: 'BBF7D0' },
    harmonyScheme: 'Forest Green & Terracotta Ochre (Sustainable Engineering Triad)',
    arabicRegister: 'فنية كمّية دقيقة مرتبطة بالمواصفات القياسية (ISO, IEEE, ASHRAE, SBC)، تحدد التفاوتات المسموحة ومعاملات الأمان ومراحل الفحص والتشغيل.',
    englishRegister: 'Specification-grade technical prose with explicit tolerances, SI units, compliance standards, and concise bill-of-materials formatting.',
    otherLanguagesCraft: 'Preserve SI symbols (kW, MWh, MPa, °C, mm, m²) strictly LTR without translating unit abbreviations.',
    forbiddenAiClichesAr: ['تصميم خيالي ومبهر', 'صديق للبيئة بكل معنى الكلمة'],
    forbiddenAiClichesEn: ['ultra-green perfection', 'revolutionary marvel'],
    numeralAndUnitRule: 'أرقام غربية (0-9) مع التزام صارم بوحدات القياس الدولية SI.',
    recommendedOoxmlBlocks: ['keyValueMeta', 'kpiGrid', 'statBar', 'timeline', 'table', 'checklist'],
    recommendedPythonVisuals: ['architecture_diagram', 'line_chart', 'matrix_2x2', 'cover_banner (minimal_architectural)'],
  },
  {
    id: 'education_malzama',
    nameAr: 'التعليم الجامعي والملازم الدراسية والتدريب',
    nameEn: 'University Education, Malzamas & Training',
    keywords: ['ملزمة', 'ملازم', 'محاضرة', 'امتحان', 'طالب', 'طلاب', 'مقرر', 'مراجعة', 'تلخيص', 'شرح', 'تدريب', 'جامعة', 'كلية', 'malzama', 'lecture', 'exam', 'study', 'syllabus', 'training', 'course'],
    paletteOverride: { primary: '312E81', accent: '0F766E', surfaceLight: 'EEF2FF', surfaceVerse: 'FFFBEB', borderSubtle: 'CBD5E1' },
    harmonyScheme: 'Academic Indigo & Bright Teal (High-Retention Study Palette)',
    arabicRegister: 'تعليمية صافية متدرّجة من السهل إلى المركّب: تعريف واضح، مثال محكي، مقارنة مركّزة، تنبيه امتحاني يبرز مكامن الخطأ، وأسئلة مراجعة مباشرة.',
    englishRegister: 'Pedagogical clarity with action-oriented learning outcomes (Bloom’s taxonomy), crisp definitions, worked examples, and quick-recall summaries.',
    otherLanguagesCraft: 'When teaching bilingual courses, pair key Arabic terms with exact English exam keywords inside clean parentheses.',
    forbiddenAiClichesAr: ['كما نعلم جميعاً ببساطة', 'من السهل جداً أن تدرك'],
    forbiddenAiClichesEn: ['obviously as you know', 'it is trivially easy'],
    numeralAndUnitRule: 'أرقام غربية (0-9) في المقررات العلمية والهندسية ومشرقية (٠-٩) في العلوم الإنسانية والشرعية.',
    recommendedOoxmlBlocks: ['keyValueMeta', 'callout[definition]', 'twoColumnComparison', 'callout[exam_tip]', 'codeBlock', 'checklist', 'multiColumnCards'],
    recommendedPythonVisuals: ['process_flow', 'timeline_graphic', 'matrix_2x2', 'cover_banner (academic_ribbon)'],
  },
  {
    id: 'executive_governance',
    nameAr: 'الإدارة العليا والخطابات الديوانية والحوكمة واللجان',
    nameEn: 'Executive Governance, Official Letters & Board Minutes',
    keywords: ['خطاب', 'وزاري', 'ديوان', 'مذكرة', 'إداري', 'حوكمة', 'لائحة', 'سياسة', 'محضر', 'مجلس', 'لجنة', 'قرار', 'letter', 'memo', 'policy', 'governance', 'minutes', 'board', 'sop'],
    paletteOverride: { primary: '5B1A2B', accent: '8C6625', surfaceLight: 'FAF7F5', surfaceVerse: 'FBF8F1', borderSubtle: 'DDD4C8' },
    harmonyScheme: 'Royal Burgundy & Muted Gold (Diplomatic & Institutional)',
    arabicRegister: 'ديوانية رسمية مهيبة موجزة لا حشو فيها: تحية مطابقة للبروتوكول، إسناد صريح للقرارات أو اللوائح، مطلب محدد بزمن ومسؤول، وختام وقور.',
    englishRegister: 'Crisp diplomatic/governance style: precise resolution numbering, accountable owners, deadlines, and authoritative conciseness.',
    otherLanguagesCraft: 'Respect formal honorific titles, salutation conventions, and official date formats per jurisdiction.',
    forbiddenAiClichesAr: ['يسعدنا ويشرفنا غاية الشرف والسرور', 'نتطلع بأحر الشوق'],
    forbiddenAiClichesEn: ['hope this email finds you exceptionally well', 'just circling back'],
    numeralAndUnitRule: 'أرقام عربية مشرقية (٠-٩) في الخطابات العربية الرسمية مع إرفاق التاريخين الهجري والميلادي عند الحاجة.',
    recommendedOoxmlBlocks: ['keyValueMeta', 'checklist', 'timeline', 'table', 'signatureBlock'],
    recommendedPythonVisuals: ['process_flow (for SOP manuals only; no decorative art for letters/minutes)'],
  },
  {
    id: 'scientific_stem',
    nameAr: 'الفيزياء والرياضيات والكيمياء والعلوم الطبيعية',
    nameEn: 'Natural Sciences, Mathematics & Quantitative Research',
    keywords: ['فيزياء', 'رياضيات', 'كيمياء', 'إحصاء', 'تحليل رياضي', 'تجربة', 'مختبر', 'معادلة', 'بيولوجيا', 'physics', 'mathematics', 'chemistry', 'statistics', 'lab', 'experiment', 'quantum'],
    paletteOverride: { primary: '164E63', accent: '7C2D12', surfaceLight: 'ECFEFF', surfaceVerse: 'FFF7ED', borderSubtle: 'A5F3FC' },
    harmonyScheme: 'Deep Cyan & Oxidized Copper (Analytical Lab Precision)',
    arabicRegister: 'كمية محكمة تفصل بين الفرضية والبرهان والتجربة وهامش الخطأ، مع التزام تام بدقة المتغيرات والوحدات والتسميات القياسية.',
    englishRegister: 'Concise quantitative scientific prose with exact significant figures, reproducible methods, and neutral passive/active experimental clarity.',
    otherLanguagesCraft: 'Keep mathematical variables, Greek symbols (α, β, Δ, λ, σ), chemical formulas (H₂O, CO₂), and equations strictly LTR.',
    forbiddenAiClichesAr: ['بصورة سحرية مدهشة', 'مؤكد بنسبة مطلقة'],
    forbiddenAiClichesEn: ['proves beyond any shadow of a doubt', 'dramatic breakthrough'],
    numeralAndUnitRule: 'أرقام غربية (0-9) مع تدوين علمي دقيق (e.g., 3.14 × 10⁸ m/s).',
    recommendedOoxmlBlocks: ['keyValueMeta', 'callout[definition]', 'statBar', 'table', 'codeBlock'],
    recommendedPythonVisuals: ['line_chart', 'bar_chart', 'radar_chart', 'grouped_comparison'],
  },
  {
    id: 'journalism_editorial',
    nameAr: 'الكتب الفكرية والمقالات التحريرية والصحافة الرصينة',
    nameEn: 'Editorial Publishing, Monographs & Long-Form Journalism',
    keywords: ['كتاب', 'مؤلف', 'فصل', 'مقال', 'صحافة', 'أدب', 'ثقافة', 'قراءة', 'رواية', 'نقد', 'سيرة ذاتية', 'book', 'monograph', 'essay', 'editorial', 'journalism', 'culture', 'literature'],
    paletteOverride: { primary: '4A1D2F', accent: '8A6B2F', surfaceLight: 'FAF7F5', surfaceVerse: 'FBF8F1', borderSubtle: 'DDD4C8' },
    harmonyScheme: 'Wine Plum & Brushed Brass (Literary Monograph)',
    arabicRegister: 'بلاغية رفيعة الإيقاع، جمل متوازنة بين الطول والقصر، صور دلالية مقتصدة غير متكلّفة، وافتتاحيات جاذبة تليق بالنشر الورقي الفاخر.',
    englishRegister: 'Economist / Atlantic / university-press craft: vivid concrete nouns, strong active verbs, deliberate cadence, zero corporate jargon.',
    otherLanguagesCraft: 'Preserve literary punctuation rhythms (em dashes, French guillemets « », typographic apostrophes) authentically per language.',
    forbiddenAiClichesAr: ['في خضم هذه التحديات الجسام', 'لوحة فسيفسائية غنية', 'رحلة استثنائية'],
    forbiddenAiClichesEn: ['a testament to', 'tapestry of', 'navigating the landscape'],
    numeralAndUnitRule: 'أرقام عربية مشرقية (٠-٩) وإفساح فراغ أبيض واسع (52–60%) مع اقتباسات pullQuote متفرقة.',
    recommendedOoxmlBlocks: ['pullQuote', 'callout[verse]', 'timeline', 'multiColumnCards', 'footnote'],
    recommendedPythonVisuals: ['cover_banner (minimal_architectural)', 'timeline_graphic', 'donut_chart'],
  },
  {
    id: 'multilingual_localization',
    nameAr: 'الوثائق متعددة اللغات والترجمة الاحترافية (عربي / إنجليزي / فرنسي / ألماني)',
    nameEn: 'Multilingual & Localized Publications',
    keywords: ['ثنائي اللغة', 'متعدد اللغات', 'ترجمة', 'عربي وإنجليزي', 'فرنسي', 'ألماني', 'إسباني', 'bilingual', 'multilingual', 'french', 'german', 'spanish', 'localization', 'translation'],
    paletteOverride: { primary: '1E3A8A', accent: '0E7490', surfaceLight: 'F1F5F9', surfaceVerse: 'F0F9FF', borderSubtle: 'CBD5E1' },
    harmonyScheme: 'International Royal Blue & Cerulean (Cross-Cultural Clarity)',
    arabicRegister: 'تكافؤ دلالي وثقافي لا ترجمة حرفية مكسّرة؛ تُصاغ كل لغة كأنها أُبدعت بها أصلاً، مع توحيد مسرد المصطلحات عبر الجداول.',
    englishRegister: 'Natural native phrasing mirroring the semantic nuance and formality level of the Arabic/other-language parallel text.',
    otherLanguagesCraft: 'French: narrow NBSP before `: ; ? !` and inside `« … »`. German: capitalize all nouns and respect clean compound morphology. Spanish: preserve `¿…?` and `¡…!`. Always isolate every distinct language block with explicit LTR/RTL flags.',
    forbiddenAiClichesAr: ['ترجمة حرفية مثل: قام بإجراء عملية التطوير', 'تم العمل على تحقيق'],
    forbiddenAiClichesEn: ['it was done by performing the act of', 'as per mentioned above'],
    numeralAndUnitRule: 'اتّساق كل لغة مع نظام أرقامها أو اعتماد الغربية (0-9) موحّداً في الجداول المقارنة ثنائية اللغة.',
    recommendedOoxmlBlocks: ['twoColumnComparison', 'keyValueMeta', 'table', 'kpiGrid', 'pullQuote'],
    recommendedPythonVisuals: ['grouped_comparison', 'radar_chart', 'architecture_diagram', 'cover_banner (tech_grid)'],
  },
];

export function detectDisciplineRegister(brief: string, archetypeId: string): DisciplineRegisterProfile {
  const lower = brief.toLowerCase();
  const formatOnlyIds = new Set<DisciplineId>(['education_malzama', 'journalism_editorial']);

  let best: DisciplineRegisterProfile | null = null;
  let bestScore = 0;

  // Match subject-matter disciplines first so document format ("ملزمة", "كتاب") doesn't shadow domain ("طب", "ذكاء اصطناعي", "فقه")
  for (const profile of DISCIPLINE_REGISTERS) {
    if (formatOnlyIds.has(profile.id)) continue;
    let hits = 0;
    for (const kw of profile.keywords) {
      if (lower.includes(kw.toLowerCase())) hits++;
    }
    if (hits > bestScore) {
      bestScore = hits;
      best = profile;
    }
  }
  if (best && bestScore > 0) return best;

  for (const profile of DISCIPLINE_REGISTERS) {
    if (!formatOnlyIds.has(profile.id)) continue;
    let hits = 0;
    for (const kw of profile.keywords) {
      if (lower.includes(kw.toLowerCase())) hits++;
    }
    if (hits > bestScore) {
      bestScore = hits;
      best = profile;
    }
  }
  if (best && bestScore > 0) return best;

  switch (archetypeId) {
    case 'academic_research':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'academic_humanities')!;
    case 'study_malzama':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'education_malzama')!;
    case 'official_letter':
    case 'meeting_minutes':
    case 'policy_manual':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'executive_governance')!;
    case 'legal_contract':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'law_judiciary')!;
    case 'bilingual_proposal':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'multilingual_localization')!;
    case 'book_monograph':
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'journalism_editorial')!;
    default:
      return DISCIPLINE_REGISTERS.find((d) => d.id === 'finance_economics')!;
  }
}
