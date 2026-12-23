import fs from 'node:fs';
import path from 'node:path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { FileOperationError, TemplateError } from '../core/errors.js';
import { BidiOpenXmlSurgeon } from '../ooxml/bidi_surgeon.js';
import { ArabicTextRepairEngine } from './text_repair.js';
function repairDataRecursively(value, opts) {
    if (typeof value === 'string') {
        return ArabicTextRepairEngine.repair(value, opts).repairedText;
    }
    if (Array.isArray(value)) {
        return value.map((item) => repairDataRecursively(item, opts));
    }
    if (value && typeof value === 'object') {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            out[k] = repairDataRecursively(v, opts);
        }
        return out;
    }
    return value;
}
export class ArabicTemplateEngine {
    static async fillTemplate(templatePath, data, outputPath, options = {}) {
        if (!fs.existsSync(templatePath)) {
            throw new FileOperationError(`Template file not found: '${templatePath}'`);
        }
        const preparedData = options.repairArabicValues
            ? repairDataRecursively(data, options.textRepairOptions)
            : data;
        try {
            const content = fs.readFileSync(templatePath);
            const zip = new PizZip(content);
            const fallback = options.nullFallback ?? '';
            const doc = new Docxtemplater(zip, {
                paragraphLoop: true,
                linebreaks: true,
                nullGetter: () => fallback,
            });
            doc.render(preparedData);
            const buf = doc.getZip().generate({
                type: 'nodebuffer',
                compression: 'DEFLATE',
            });
            const outDir = path.dirname(outputPath);
            if (!fs.existsSync(outDir)) {
                fs.mkdirSync(outDir, { recursive: true });
            }
            fs.writeFileSync(outputPath, buf);
        }
        catch (err) {
            const anyErr = err;
            if (anyErr?.properties?.errors && Array.isArray(anyErr.properties.errors)) {
                const details = anyErr.properties.errors
                    .map((e) => e.properties?.explanation || e.message || 'Unknown template error')
                    .join('; ');
                throw new TemplateError(`Template rendering failed: ${details}`);
            }
            const msg = err instanceof Error ? err.message : String(err);
            throw new TemplateError(`Template rendering failed: ${msg}`);
        }
        let bidiEnforced = false;
        if (options.enforceBidiAfterFill) {
            const surgeon = new BidiOpenXmlSurgeon();
            await surgeon.enforce(outputPath, {
                fixHeadings: true,
                justifyBodyParagraphs: false,
                protectVersesAndHadiths: true,
                fixTablesRtl: true,
                fixFootnoteSeparators: true,
            });
            bidiEnforced = true;
        }
        return {
            templatePath,
            outputPath,
            injectedKeys: Object.keys(data),
            repairedArabicValues: Boolean(options.repairArabicValues),
            bidiEnforced,
        };
    }
}
//# sourceMappingURL=template_engine.js.map