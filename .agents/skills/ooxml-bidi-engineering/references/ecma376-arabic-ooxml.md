# ECMA-376 Arabic & BiDi OpenXML Engineering Reference

## 1. The BiDi Alignment Truth Table (Word & LibreOffice)
In ECMA-376 Part 1 (§17.3.1.13 `ST_Jc`), `left` and `right` are legacy values whose visual meaning flips inside `<w:bidi/>` paragraphs in Microsoft Word, whereas `start` and `end` are logical margins respecting paragraph direction:

| Paragraph `<w:pPr>` Combination | Base Direction | Visual Alignment in Word | Safe for `"1. المقدمة (AI)"`? | Verdict |
| :--- | :---: | :---: | :---: | :--- |
| `<w:bidi/>` + `<w:jc w:val="start"/>` | **RTL** | **Physical Right** | **YES** (punctuation & numbers stay RTL) | **RECOMMENDED (`ecma_start`)** |
| `<w:bidi/>` + `<w:jc w:val="both"/>` | **RTL** | **Justified (Margin-to-Margin)** | **YES** | **RECOMMENDED for Arabic body** |
| `<w:bidi/>` + `<w:jc w:val="right"/>` | RTL | **Physical LEFT (BUG!)** | No | **FORBIDDEN — BiDi conflict** |
| *(no `bidi`)* + `<w:jc w:val="right"/>` | LTR | Physical Right | **NO** (flips colons, numbers, Latin!) | Legacy fallback only (`physical_right_legacy`) |
| *(no `bidi`)* + `<w:jc w:val="left"/>` | **LTR** | **Physical Left** | N/A (English/Latin) | **RECOMMENDED for English sections** |

## 2. Mandatory ECMA-376 Child Sequence for `<w:pPr>` (§17.3.1.26)
Microsoft Word validates `<w:pPr>` child order strictly. Always emit elements in this exact sequence:
```text
w:pStyle -> w:keepNext -> w:keepLines -> w:pageBreakBefore -> w:framePr ->
w:widowControl -> w:numPr -> w:suppressLineNumbers -> w:pBdr -> w:shd ->
w:tabs -> w:bidi -> w:spacing -> w:ind -> w:jc -> w:outlineLvl -> w:rPr -> w:sectPr
```

## 3. Mandatory Complex-Script Run Properties (`<w:rPr>` §17.3.2.28)
Every Arabic run must carry Complex-Script (`Cs`) attributes alongside standard attributes, in this exact order:
```xml
<w:rPr>
  <w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Amiri"/>
  <w:b/><w:bCs/>
  <w:color w:val="1B365D"/>
  <w:sz w:val="28"/><w:szCs w:val="28"/>
  <w:rtl/>
  <w:lang w:val="en-US" w:bidi="ar-SA"/>
</w:rPr>
```
- Font size is in **half-points** (`14 pt` = `28`).
- Line spacing is in **240ths of a line** (`1.25×` = `300`, `1.35×` = `324`).
- Margins & page dimensions are in **twips / dxa** (`1 pt = 20 dxa`, `1 cm ≈ 566.93 dxa`, `1 inch = 1440 dxa`).

## 4. Word's Famous Arabic Footnote Separator Fix (`word/footnotes.xml`)
By default, Word renders the footnote divider line on the **left** margin even in Arabic documents. Fix both `separator` (`id="-1"`) and `continuationSeparator` (`id="0"`) inside `word/footnotes.xml`:
```xml
<w:footnote w:type="separator" w:id="-1">
  <w:p>
    <w:pPr><w:bidi/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>
    <w:r><w:rPr><w:rtl/></w:rPr><w:separator/></w:r>
  </w:p>
</w:footnote>
```

## 5. Multi-Part Relationship Integrity Checklist
Whenever injecting a new XML part into a `.docx` archive, **all 3 registries** must stay synchronized:
1. **Binary/XML Part**: e.g., `word/footer1.xml`, `word/footnotes.xml`, `word/media/image1.png`.
2. **`[Content_Types].xml`**: `<Override PartName="/word/footer1.xml" ContentType="..."/>` (or `<Default Extension="png" ContentType="image/png"/>`).
3. **`word/_rels/document.xml.rels`**: `<Relationship Id="rIdN" Type="..." Target="footer1.xml"/>`.
4. **Reference in `word/document.xml`**: e.g., `<w:footerReference w:type="default" r:id="rIdN"/>` inside `<w:sectPr>` (with `<w:titlePg/>` if `differentFirstPage` is active).
