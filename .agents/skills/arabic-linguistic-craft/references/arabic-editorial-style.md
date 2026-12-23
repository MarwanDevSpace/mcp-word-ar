# Arabic Editorial Style & Eloquence Guide — دليل الرصانة البلاغية والتحرير العربي

## 1. Anti-Slop Arabic Prose Standards
Avoid mechanical "translated-AI Arabic" patterns that immediately betray low-craft output:
- **Avoid calques**: Replace «في عالم اليوم سريع التغير...» or «يُعد هذا الأمر بالغ الأهمية» with concrete, domain-grounded openings stating the exact thesis, decision, or legal fact.
- **Avoid weak verbal nouns**: Prefer active, crisp Arabic verbs (`يُقرّ المجلس` instead of `يقوم المجلس بعملية إقرار`; `يهدف البحث إلى` instead of `إن الهدف من وراء القيام بهذا البحث هو`).
- **Avoid double-conjunction bloat**: Eliminate repetitive «وعلاوة على ذلك فإنه بالإضافة إلى...» — use disciplined connectors (`فضلاً عن ذلك`، `ومن جهة أخرى`، `وبناءً عليه`، `غير أن`).

## 2. Punctuation Precision Table
| Mark | Correct Arabic | Incorrect | Rule |
| :--- | :---: | :---: | :--- |
| Comma | `،` | `,` | No space before; one space after |
| Semicolon | `؛` | `;` | Connects cause and effect or parallel clauses |
| Question | `؟` | `?` | Directly attached to final letter |
| Colon | `:` | ` : ` | Directly attached to preceding word; one space after |
| Quotes | `«النص»` | `" النص "` | Guillemets for prose quotes; no internal spaces |
| Quranic | `﴿النص﴾` | `(النص)` | Ornate parentheses reserved exclusively for Quranic verses |
| Conjunction `و` | `والأداء` | `و الأداء` | Never insert a space after the Arabic conjunction `و` |

## 3. High-Frequency Arabic Orthography Traps
1. **التاء المربوطة (`ة`) مقابل الهاء (`ه`)**: `المدرسة` / `تطويره` — never omit the two dots on `ة`.
2. **الألف المقصورة (`ى`) مقابل الياء (`ي`)**: `على، إلى، حتى، مدى، مستوى، محتوى، مستشفى، أخرى` vs `في، الذي، التي، علمي، تنفيذي`.
3. **همزة القطع والوصل**: `إدارة، إجراء، اعتماد، استثمار، أسلوب، أهداف، إنشاء، استخدام` (المصدر الخماسي والسداسي همزته وصل دائماً: `اعتماد، استخراج، التزام`).
4. **تنوين النصب**: يُوضع على الحرف السابق لألف التنوين (`عملياً` أو `عمليّاً`، و`جزءاً`، و`بناءً` بلا ألف بعد همزة مسبوقة بألف).
5. **العدد والمعدود (3–10 تخالف المعدود تذكيراً وتأنيثاً)**: `ثلاثة أبحاث`، `خمس صفحات`، `عشرة بنود`.

## 4. Safe `word_repair_arabic_text` Presets
- **Editorial / Academic / Legal Safe Preset**:
  `{ fixArabicPunctuation: true, fixPunctuationSpacing: true, convertQuotesToGuillemets: true, standardizeDigits: "eastern", trimExtraSpaces: true, normalizeAlef: false, normalizeYeh: false }`
- **OCR / Raw Scraped Text Cleanup Preset**:
  `{ fixArabicPunctuation: true, fixPunctuationSpacing: true, removeKashida: true, trimExtraSpaces: true, normalizeYeh: true, forceAllYeh: false }` (protects Alef Maqsura words automatically).
