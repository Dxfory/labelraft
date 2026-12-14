"""Build a self-contained HTML app. The optional PDF demo accepts pinned local images only."""
from pathlib import Path
import argparse
import base64
import hashlib
import json

ROOT = Path(__file__).resolve().parent
DEFAULT = ROOT / "build" / "index.html"


def js_string(value):
    return json.dumps(value, ensure_ascii=True).replace("<", r"\u003c")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def build(proof=None):
    app = (ROOT / "src" / "app.js").read_text(encoding="utf-8")
    core = (ROOT / "src" / "core.js").read_text(encoding="utf-8")
    demo = (ROOT / "examples" / "review.svg").read_text(encoding="utf-8")
    template = (ROOT / "src" / "shell.html").read_text(encoding="utf-8")
    assets = {"CORE": core, "APP": app, "SAMPLE": js_string(demo)}
    files = {"RLBEFORE": "reportlab-before.png", "RLAFTER": "reportlab-after.png",
             "REALBEFORE": "mupdf-before.png", "REALAFTER": "mupdf-after.png"}
    if proof is None:
        assets.update({key: "null" for key in files})
    else:
        pins = json.loads((ROOT / "tools" / "images.json").read_text(encoding="utf-8"))
        code = {name: sha(text.encode()) for name, text in (("svg", demo), ("core", core))}
        if code != pins["inputs"]:
            raise ValueError("Demo or conversion changed. Review and regenerate evidence first.")
        for key, name in files.items():
            data = (proof / name).read_bytes()
            if sha(data) != pins["png"][name]:
                raise ValueError("Unexpected demo image; use an audited render or omit --proof.")
            assets[key] = js_string("data:image/png;base64," + base64.b64encode(data).decode("ascii"))
    for key, value in assets.items():
        token = "/*__" + key + "__*/"
        if template.count(token) != 1:
            raise ValueError("Invalid source template")
        template = template.replace(token, value)
    script = template.split("<script>")[1].split("</script>")[0]
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode("ascii")
    return template.replace("script-src 'unsafe-inline'", "script-src 'sha256-" + digest + "'").encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--proof", type=Path, help="directory with four locally verified PNGs")
    parser.add_argument("--check", action="store_true", help="compare to an existing build")
    parser.add_argument("--out", type=Path, default=DEFAULT, help="output HTML path")
    args = parser.parse_args()
    if args.out.suffix.lower() != ".html" or args.out.resolve() == (ROOT / "src" / "shell.html").resolve():
        parser.error("choose an output .html file, not the template")
    try:
        data = build(args.proof)
        if args.check:
            if data != args.out.read_bytes():
                raise SystemExit("Stale build")
            print("Offline HTML matches source.")
        else:
            args.out.parent.mkdir(parents=True, exist_ok=True)
            args.out.write_bytes(data)
            print("Built", args.out.name, len(data), "bytes")
    except (OSError, ValueError, KeyError):
        raise SystemExit("Cannot verify the build inputs. For a simulation-only copy, omit --proof.")
