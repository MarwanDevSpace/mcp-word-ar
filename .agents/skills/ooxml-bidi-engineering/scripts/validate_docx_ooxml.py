#!/usr/bin/env python3
"""
Deterministic ECMA-376 OOXML & Arabic BiDi validator for .docx archives.
Usage: python validate_docx_ooxml.py <path-to-file.docx>
Outputs JSON report and exits 0 if valid (0 errors), 1 if errors found.
"""

import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}"

PPR_ORDER = [
    "pStyle", "keepNext", "keepLines", "pageBreakBefore", "framePr",
    "widowControl", "numPr", "suppressLineNumbers", "pBdr", "shd", "tabs",
    "suppressAutoHyphens", "kinsoku", "wordWrap", "overflowPunct",
    "topLinePunct", "autoSpaceDE", "autoSpaceDN", "bidi", "adjustRightInd",
    "snapToGrid", "spacing", "ind", "contextualSpacing", "mirrorIndents",
    "suppressOverlap", "jc", "textDirection", "textAlignment",
    "textboxTightWrap", "outlineLvl", "divId", "cnfStyle", "rPr", "sectPr",
    "pPrChange",
]
PPR_INDEX = {name: i for i, name in enumerate(PPR_ORDER)}
ARABIC_RE = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]")


def local_name(tag: str) -> str:
    return tag.split("}", 1)[1] if "}" in tag else tag


def validate_docx(docx_path: str) -> dict:
    errors = []
    warnings = []
    stats = {
        "xmlPartsChecked": 0,
        "paragraphsChecked": 0,
        "pPrOrderViolations": 0,
        "bidiRightConflicts": 0,
        "headingsMissingKeepNext": 0,
        "brokenRelationships": 0,
    }

    with zipfile.ZipFile(docx_path, "r") as zf:
        names = set(zf.namelist())
        for required in ("[Content_Types].xml", "_rels/.rels", "word/document.xml"):
            if required not in names:
                errors.append(f"Missing required OOXML part: {required}")

        # 1. XML well-formedness across every .xml and .rels entry
        parsed_parts = {}
        for name in sorted(names):
            if name.endswith(".xml") or name.endswith(".rels"):
                stats["xmlPartsChecked"] += 1
                try:
                    raw = zf.read(name)
                    parsed_parts[name] = ET.fromstring(raw)
                except ET.ParseError as exc:
                    errors.append(f"Malformed XML in '{name}': {exc}")

        # 2. Verify document relationships resolve to existing ZIP parts
        rels_root = parsed_parts.get("word/_rels/document.xml.rels")
        if rels_root is not None:
            for rel in rels_root.findall(f"{REL_NS}Relationship"):
                if rel.attrib.get("TargetMode", "").lower() == "external":
                    continue
                target = rel.attrib.get("Target", "")
                full_target = target.lstrip("/") if target.startswith("/") else f"word/{target}"
                if full_target not in names:
                    stats["brokenRelationships"] += 1
                    errors.append(f"Broken relationship target: {full_target}")

        # 3. Inspect paragraphs in word/document.xml
        doc_root = parsed_parts.get("word/document.xml")
        if doc_root is not None:
            for p in doc_root.iter(f"{W_NS}p"):
                stats["paragraphsChecked"] += 1
                pPr = p.find(f"{W_NS}pPr")
                if pPr is None:
                    continue

                # Check ECMA-376 child ordering
                last_idx = -1
                for child in list(pPr):
                    lname = local_name(child.tag)
                    idx = PPR_INDEX.get(lname)
                    if idx is not None:
                        if idx < last_idx:
                            stats["pPrOrderViolations"] += 1
                            errors.append(f"<w:pPr> child order violation near <w:{lname}>")
                            break
                        last_idx = idx

                has_bidi = pPr.find(f"{W_NS}bidi") is not None
                jc_el = pPr.find(f"{W_NS}jc")
                jc_val = jc_el.attrib.get(f"{W_NS}val") if jc_el is not None else None
                if has_bidi and jc_val == "right":
                    stats["bidiRightConflicts"] += 1
                    warnings.append("Paragraph combines <w:bidi/> with <w:jc w:val='right'/> (causes left flip in Word).")

                pStyle = pPr.find(f"{W_NS}pStyle")
                style_val = pStyle.attrib.get(f"{W_NS}val", "") if pStyle is not None else ""
                if style_val.lower().startswith("heading") and pPr.find(f"{W_NS}keepNext") is None:
                    stats["headingsMissingKeepNext"] += 1
                    warnings.append(f"Heading paragraph ({style_val}) missing <w:keepNext/>.")

    return {
        "file": docx_path,
        "valid": len(errors) == 0,
        "stats": stats,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> None:
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: validate_docx_ooxml.py <file.docx>"}))
        sys.exit(2)
    report = validate_docx(sys.argv[1])
    print(json.dumps(report, ensure_ascii=False, indent=2))
    sys.exit(0 if report["valid"] else 1)


if __name__ == "__main__":
    main()
