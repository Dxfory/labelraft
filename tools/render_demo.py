"""Recreate optional demo images from an exact local SVG pair. No downloads."""
from pathlib import Path
import argparse
import hashlib
import io
import json

ROOT = Path(__file__).resolve().parents[1]


def svg_bytes(path, expected_sha):
    with path.open("rb") as f:
        raw = f.read(750001)
    if len(raw) > 750000 or hashlib.sha256(raw).hexdigest() != expected_sha:
        raise SystemExit("Only the reviewed demo pair can be rendered.")
    return raw


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("saved", type=Path, help="saved native copy of the original review loop")
    ap.add_argument("--out", type=Path, default=ROOT / "build" / "images")
    args = ap.parse_args()
    pins = json.loads((ROOT / "tools" / "images.json").read_text(encoding="utf-8"))
    pair = {"before": svg_bytes(ROOT / "examples" / "review.svg", pins["inputs"]["svg"]),
            "after": svg_bytes(args.saved, pins["native"])}
    import fitz
    import pypdfium2 as pm
    from svglib.svglib import svg2rlg
    from reportlab.graphics import renderPDF
    args.out.mkdir(parents=True, exist_ok=True)
    for step, data in pair.items():
        with fitz.open(stream=data, filetype="svg") as document:
            pdf = document.convert_to_pdf()
        with fitz.open(stream=pdf, filetype="pdf") as document:
            page = document[0]
            page.get_pixmap(matrix=fitz.Matrix(2, 2)).save(str(args.out / ("mupdf-" + step + ".png")))
        drawing = svg2rlg(io.BytesIO(data), resolve_entities=False, external_reference_root=str(ROOT / "examples"))
        with pm.PdfDocument(renderPDF.drawToString(drawing)) as document:
            page = document[0]
            pix = page.render(scale=8/3)
            pix.to_pil().save(args.out / ("reportlab-" + step + ".png"))
            pix.close()
            page.close()
    if any(hashlib.sha256((args.out / name).read_bytes()).hexdigest() != h for name, h in pins["png"].items()):
        raise SystemExit("Different raster output. Do not embed it as the reviewed evidence.")
    print("All four image hashes match.")


if __name__ == "__main__":
    main()
