import { describe, it, expect } from 'vitest';
import { planDocumentFromBrief } from '../../src/design/archetypes.js';
import { auditThemeContrast, getContrastRatio, hardenThemePaletteContrast } from '../../src/design/design_intelligence.js';
import { detectDisciplineRegister, DISCIPLINE_REGISTERS } from '../../src/design/discipline_registers.js';
import { listThemes, resolveTheme } from '../../src/design/themes.js';
import { ArabicTextRepairEngine } from '../../src/domain/text_repair.js';
import {
  applyPPrToParagraph,
  applyRPrToRun,
  extractParagraphPlainText,
  mergePPrXml,
  validateXmlWellFormed,
} from '../../src/ooxml/xml_utils.js';
import { assertSafeRegex, resolveSafeSubfolder, resolveWorkspacePath } from '../../src/security/workspace.js';

describe('Unit: ECMA-376 XML Utilities & Ordering', () => {
  it('maintains strict ECMA-376 <w:pPr> child order regardless of insertion sequence', () => {
    const existing = '<w:pPr><w:jc w:val="right"/><w:spacing w:after="120"/><w:pStyle w:val="Heading1"/></w:pPr>';
    const merged = mergePPrXml(existing, {
      'w:bidi': '<w:bidi/>',
      'w:keepNext': '<w:keepNext/>',
      'w:widowControl': '<w:widowControl/>',
      'w:jc': '<w:jc w:val="start"/>',
    });

    const idxStyle = merged.indexOf('<w:pStyle');
    const idxKeepNext = merged.indexOf('<w:keepNext');
    const idxWidow = merged.indexOf('<w:widowControl');
    const idxBidi = merged.indexOf('<w:bidi');
    const idxSpacing = merged.indexOf('<w:spacing');
    const idxJc = merged.indexOf('<w:jc');

    expect(idxStyle).toBeGreaterThan(-1);
    expect(idxStyle).toBeLessThan(idxKeepNext);
    expect(idxKeepNext).toBeLessThan(idxWidow);
    expect(idxWidow).toBeLessThan(idxBidi);
    expect(idxBidi).toBeLessThan(idxSpacing);
    expect(idxSpacing).toBeLessThan(idxJc);
    expect(() => validateXmlWellFormed(`<w:p xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${merged}</w:p>`, 'test')).not.toThrow();
  });

  it('preserves <w:p> and <w:r> attributes such as w14:paraId and w:rsidR', () => {
    const rawP = '<w:p w14:paraId="1A2B3C4D" w:rsidR="00AA11BB"><w:r w:rsidRPr="00CC22DD"><w:t>مرحباً بالعالم</w:t></w:r></w:p>';
    const updatedP = applyPPrToParagraph(rawP, {
      'w:bidi': '<w:bidi/>',
      'w:jc': '<w:jc w:val="start"/>',
    });
    expect(updatedP).toContain('w14:paraId="1A2B3C4D"');
    expect(updatedP).toContain('<w:pPr><w:bidi/><w:jc w:val="start"/></w:pPr>');

    const updatedR = updatedP.replace(/<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/, (r) =>
      applyRPrToRun(r, { 'w:rtl': '<w:rtl/>', 'w:rFonts': '<w:rFonts w:cs="Amiri"/>' })
    );
    expect(updatedR).toContain('w:rsidRPr="00CC22DD"');
    expect(updatedR).toContain('<w:rPr><w:rFonts w:cs="Amiri"/><w:rtl/></w:rPr>');
    expect(extractParagraphPlainText(updatedR)).toBe('مرحباً بالعالم');
  });
});

describe('Unit: Arabic & Bilingual Linguistics Engine', () => {
  it('localizes Arabic punctuation while preserving URLs, emails, and decimals', () => {
    const input = 'انظر الرابط https://example.com?a=1,2 وبلغت النسبة 3.14 , هل هذا دقيق ? راسلنا test@example.com ; شكراً.';
    const res = ArabicTextRepairEngine.repair(input, {
      fixArabicPunctuation: true,
      fixPunctuationSpacing: true,
      trimExtraSpaces: true,
    });
    expect(res.repairedText).toContain('https://example.com?a=1,2');
    expect(res.repairedText).toContain('3.14');
    expect(res.repairedText).toContain('test@example.com');
    expect(res.repairedText).toContain('؟');
    expect(res.repairedText).toContain('؛');
  });

  it('protects Alef Maqsura words during safe normalizeYeh and supports clean BiDi isolates inside parentheses', () => {
    const res = ArabicTextRepairEngine.repair('ذهبت إلى المستشفى على معيار ( ECMA-376 ) في منتدى التقنية', {
      normalizeYeh: true,
      injectBidiIsolates: true,
    });
    expect(res.repairedText).toContain('إلى');
    expect(res.repairedText).toContain('على');
    expect(res.repairedText).toContain('المستشفى');
    expect(res.repairedText).toContain('(\u2066ECMA-376\u2069)');
    expect(res.repairedText).not.toContain('( \u2066');
  });

  it('converts digits to Eastern Arabic and strips Kashida cleanly', () => {
    const res = ArabicTextRepairEngine.repair('الفصل 12 ـالـنـصـ (2026)', {
      standardizeDigits: 'eastern',
      removeKashida: true,
    });
    expect(res.repairedText).toContain('١٢');
    expect(res.repairedText).toContain('٢٠٢٦');
    expect(res.repairedText).not.toContain('ـ');
  });
});

describe('Unit: Security Guards & Design System', () => {
  it('blocks path traversal outside workspace and unsafe subfolder names', () => {
    expect(() => resolveWorkspacePath('../../Windows/System32/evil.docx')).toThrow(/Access denied/i);
    expect(() => resolveSafeSubfolder(process.cwd(), '../escape')).toThrow(/Invalid subfolder/i);
    expect(() => assertSafeRegex('(a+)+$')).toThrow(/unsafe regex/i);
  });

  it('plans archetypes (9 blueprints) with bespokeDesignDirector and exposes all 10 publication themes', () => {
    expect(listThemes().length).toBe(10);
    expect(resolveTheme('academic_islamic').fonts.arabicBody).toBe('Traditional Arabic');
    expect(resolveTheme('bilingual_tech').fonts.arabicBody).toBe('Dubai');
    expect(resolveTheme('malzama_modern').colors.primary).toBe('312E81');
    expect(resolveTheme('journal_springer_ar').id).toBe('journal_springer_ar');
    expect(resolveTheme('consulting_mckinsey').id).toBe('consulting_mckinsey');
    expect(resolveTheme('heritage_manuscript').id).toBe('heritage_manuscript');

    const academicPlan = planDocumentFromBrief('أريد بحث أكاديمي محكم في الفقه المقارن مع حواشي');
    expect(academicPlan.matchedArchetype.id).toBe('academic_research');
    expect(academicPlan.matchedArchetype.confidenceScore).toBeGreaterThanOrEqual(0.75);
    expect(academicPlan.bespokeDesignDirector.recommendedCoverLayout).toBe('academic_crest');
    expect(academicPlan.bespokeDesignDirector.recommendedTableStyle).toBe('academic_booktabs');
    expect(academicPlan.bespokeDesignDirector.nanoBananaArtDirection.recommended).toBe(true);

    const malzamaPlan = planDocumentFromBrief('ملزمة محاضرة جامعية عن وكلاء الذكاء الاصطناعي للمراجعة قبل الامتحان');
    expect(malzamaPlan.matchedArchetype.id).toBe('study_malzama');
    expect(malzamaPlan.bespokeDesignDirector.recommendedCoverLayout).toBe('malzama_modern');
    expect(malzamaPlan.bespokeDesignDirector.detectedDomain).toBe('ai_software');

    const letterPlan = planDocumentFromBrief('خطاب رسمي إلى معالي الوزير بشأن اعتماد المبادرة');
    expect(letterPlan.matchedArchetype.id).toBe('official_letter');
    expect(letterPlan.bespokeDesignDirector.nanoBananaArtDirection.recommended).toBe(false);

    const unknownPlan = planDocumentFromBrief('xyz random brief');
    expect(unknownPlan.matchedArchetype.confidenceScore).toBeLessThan(0.5);
    expect(unknownPlan.userAlignmentBrief.preBuildSummaryLines.length).toBeGreaterThanOrEqual(4);
    expect(unknownPlan.contrastAudit.passesWcagAA).toBe(true);
  });

  it('enforces WCAG 2.1 contrast math, auto-hardens unreadable overrides, and routes all 12 disciplines', () => {
    expect(getContrastRatio('000000', 'FFFFFF')).toBe(21);
    expect(getContrastRatio('FFFFFF', 'FFFFFF')).toBe(1);

    for (const theme of listThemes()) {
      const audit = auditThemeContrast(theme);
      expect(audit.passesWcagAA, `Theme ${theme.id} failed WCAG AA: ${audit.warnings.join('; ')}`).toBe(true);
    }

    // Deliberately unreadable pastel primary & light gray body override
    const badTheme = resolveTheme('modern_executive', { primary: 'FFFFAA', textBody: 'CCCCCC', accent: 'FFFFCC' });
    const hardened = hardenThemePaletteContrast(badTheme);
    expect(hardened.adjustments.length).toBeGreaterThanOrEqual(2);
    expect(hardened.audit.passesWcagAA).toBe(true);
    expect(hardened.audit.passesWcagAAA).toBe(true);

    expect(DISCIPLINE_REGISTERS.length).toBe(12);
    expect(detectDisciplineRegister('ملزمة محاضرة في طب القلب السريري', 'study_malzama').id).toBe('medicine_clinical');
    expect(detectDisciplineRegister('عقد قانوني ملزم واتفاقية سرية NDA', 'legal_contract').id).toBe('law_judiciary');
    expect(detectDisciplineRegister('تقرير مالي ربع سنوي عن الإيرادات والربحية', 'executive_report').id).toBe('finance_economics');
    expect(detectDisciplineRegister('دراسة في مقاصد الشريعة والفقه المقارن', 'academic_research').id).toBe('islamic_sharia_fiqh');
  });
});
