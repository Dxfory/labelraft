"""Check a local export of the built-in fixture. This is not a rendering test."""
from pathlib import Path
import argparse
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import audit

EXPECTED = ["Draft", "Ready?", "Revise", "Approve", "Publish", "Edit", "No", "Yes", "Retry", "Sign"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("saved", type=Path, help="the saved built-in example, not an arbitrary SVG")
    path = parser.parse_args().saved
    try:
        if not path.is_file():
            raise ValueError("file")
        with path.open("rb") as f:
            data = f.read(audit.LIMIT + 1)
        counts = audit.inventory(data)
        doc = ET.fromstring(data.decode("utf-8-sig"))
        labels = ["".join(el.itertext()) for el in doc.iter(audit.NS + "text")]
        source = ET.parse(ROOT / "examples" / "review.svg")
        original = ["".join(el.itertext()).strip() for el in source.iter(audit.NS + "foreignObject")]
    except (OSError, ValueError, ET.ParseError, LookupError):
        print("Could not read a supported local export.")
        return 2
    if counts["foreign_objects"] or labels != EXPECTED or labels != original:
        print("Not an exact label match for this sample.")
        return 1
    print("10/10 expected labels in order, no foreignObject. Check the layout in your target application.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
