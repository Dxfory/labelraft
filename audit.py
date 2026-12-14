"""Read-only inventory for trusted SVGs. A positive count is a portability risk, not a rendering test."""
import argparse
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

NS = "{http://www.w3.org/2000/svg}"
LIMIT = 750_000
STANDARD_SVG = '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">'


def inventory(data):
    if not 0 < len(data) <= LIMIT:
        raise ValueError("size")
    raw = data.decode("utf-8-sig")
    # Match only the literal declaration emitted by older draw.io. Strip
    # before parsing. Never open a DTD, link, font, image or entity file.
    standard = STANDARD_SVG in raw
    if standard:
        raw = raw.replace(STANDARD_SVG, "", 1)
    if "\x00" in raw or re.search(r"<!DOCTYPE|<!ENTITY|<\?xml-stylesheet", raw, re.I):
        raise ValueError("unsupported")
    root = ET.fromstring(raw)
    if root.tag != NS + "svg" or sum(1 for _ in root.iter()) > 3500:
        raise ValueError("unsupported")
    boxes = list(root.iter(NS + "foreignObject"))
    # A draw.io switch can retain a matching text alternative. Agreement
    # of strings is not a claim about visibility, size or renderer support.
    alternatives = 0
    has_pair = False
    for switch in root.iter(NS + "switch"):
        if len(switch) != 2 or switch[0].tag != NS + "foreignObject" or switch[1].tag != NS + "text":
            continue
        has_pair = True
        # Treat an explicit line break as a boundary, not concatenation.
        for br in switch[0].iter():
            if br.tag in (NS + "br", "{http://www.w3.org/1999/xhtml}br"):
                br.tail = " " + (br.tail or "")
        text = " ".join("".join(switch[0].itertext()).split())
        if text and text == " ".join("".join(switch[1].itertext()).split()):
            alternatives += 1
    if standard and not has_pair:
        raise ValueError("unsupported")
    return {
        "foreign_objects": len(boxes),
        "matching_fallbacks": alternatives,
        "html_text_boxes": sum(any(t.strip() for t in box.itertext()) for box in boxes),
        "native_text_elements": sum(1 for _ in root.iter(NS + "text")),
    }


def inspect(path):
    if not path.is_file():
        raise ValueError("file")
    with path.open("rb") as src:
        return inventory(src.read(LIMIT + 1))


def main(args=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("files", nargs="+", type=Path)
    ap.add_argument("--check", action="store_true", help="exit 1 if any foreignObject is present")
    ap.add_argument("--json", action="store_true", help="print a counts-only JSON array in input order")
    ns = ap.parse_args(args)
    rows = []
    status = 0
    for pos, path in enumerate(ns.files, 1):
        row = {"input": pos}
        try:
            row.update(inspect(path))
            if ns.check and row["foreign_objects"]:
                status = max(status, 1)
        except (OSError, ValueError, ET.ParseError, LookupError):
            row["error"] = "unreadable, unsupported, oversized or invalid SVG"
            status = 2
        rows.append(row)
    if ns.json:
        print(json.dumps(rows, separators=(",", ":")))
    else:
        for row in rows:
            print(f"#{row['input']}", row.get("error") or
                  "{foreign_objects} foreignObject; {html_text_boxes} containing text; "
                  "{native_text_elements} native text elements; {matching_fallbacks} matching fallbacks".format(**row))
    return status


if __name__ == "__main__":
    raise SystemExit(main())
