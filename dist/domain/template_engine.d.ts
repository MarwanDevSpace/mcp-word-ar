import { type ArabicTextRepairOptions } from './text_repair.js';
export interface TemplateFillOptions {
    repairArabicValues?: boolean;
    textRepairOptions?: ArabicTextRepairOptions;
    enforceBidiAfterFill?: boolean;
    nullFallback?: string;
}
export interface TemplateFillResult {
    templatePath: string;
    outputPath: string;
    injectedKeys: string[];
    repairedArabicValues: boolean;
    bidiEnforced: boolean;
}
export declare class ArabicTemplateEngine {
    static fillTemplate(templatePath: string, data: Record<string, unknown>, outputPath: string, options?: TemplateFillOptions): Promise<TemplateFillResult>;
}
//# sourceMappingURL=template_engine.d.ts.map