# Labelraft

**Your PDF kept the boxes, but the labels disappeared.** Labelraft turns HTML labels in simple SVG flowcharts into searchable native SVG text. It runs locally, without sign-in, a server, uploads or an API key.

## Try it

Open the standalone **Labelraft.html** release asset, or build your own copy from this source tree with Python 3.11 (standard library only):

```sh
python -I -S -B build.py
```

Open `build/index.html`. Choose **Save SVG** for the sample, or **Open SVG** to try one trusted diagram. Keep the original. Convert the saved copy in your target application, search for a distinctive word and check the arrows, line breaks, colors and positions.

The [original example](examples/review.svg) is a document review loop made for this project. In two local PDF conversions, MuPDF 1.25.4 and svglib 2.5.0 + ReportLab 5.0.1, each original PDF had **0 of 10** expected labels. Each redrawn PDF had **10 of 10**. This is one illustrative example, not a compatibility rate.

**What the preview means:** The standalone comparison build embeds real, pre-rendered PDF images of this example only. The standard source build and any file you load use a simulation: both sides use a neutral redraw, and the before view omits HTML and fallback labels. Some software already displays them properly. Labelraft is not a PDF converter or a test of your own PDF.

Switch between English and Chinese in the header. Use Tab and Enter for controls, Escape to close zoom, and the arrow keys or Home/End for view selectors. The optional JSON report omits filenames and input words. The SVG itself necessarily includes the labels.

## Read-only CLI and CI

```sh
python -I -S -B audit.py --json examples/review.svg
python -I -S -B audit.py --check labelraft-native.svg
python -I -S -B tests/check_saved.py labelraft-native.svg
```

The last command validates the sample only. The CLI inventories markup without rewriting or rendering files. With `--check`, exit 1 flags any `foreignObject`, even a blank container or a matching fallback. Exit 0 means the requested check passed; exit 2 means unreadable or unsupported input or usage. A warning is not proof of missing text.

To use it in an existing read-only CI job, after your trusted source and Python are available:

```yaml
- name: Check a diagram for HTML labels
  run: python -I -S -B audit.py --check docs/architecture.svg
```

## Limits

- Still have the source diagram? Prefer native text when re-exporting. In Mermaid, try the root option `htmlLabels: false`. In draw.io, use its own text conversion if available.
- Use simple trusted UTF-8 SVGs with a finite viewBox, up to 750,000 bytes and 3,500 elements. The tool supports a narrow subset of numeric label boxes, plain text, explicit breaks, simple shapes and connectors. It accepts some centered draw.io text fallbacks only when their words and positions agree. It can expand a truncated matching prefix.
- A native-only input is not rewritten. Images, interactive content, ordinary links, reused objects and unsupported shapes can stop the export. A recognized exporter-only help notice is removed. The exact supported legacy SVG declaration is stripped before parsing; no DTD is loaded.
- Styles, metadata, typography, line patterns, scales and color meaning may change. This is a **redraw**, not a sanitizer or a lossless editor. Do not use it for untrusted, sensitive, safety-critical or color-dependent material. Inspect the result in your target program. No general Office, Figma, Inkscape or phone compatibility claim.

## Rebuild and review

```sh
python -I -S -B build.py --check
python -I -S -B -m unittest discover -s tests
```

For optional reproduction of the comparison build, see [the rendering notes](tools/README.md). This source tree contains the original demo and code, not third-party source diagrams, fonts, packages, PDF files or screenshots. Test inputs in the unit suite are engineering cases, not adoption evidence. If reporting a mismatch, share the exporter and converter versions and an anonymous description of what disappeared. Do not upload customer diagrams.
