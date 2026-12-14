# Reproducing the optional PDF comparison

The ordinary build needs Python 3.11 only. This optional step uses local rendering libraries, which are not bundled. The recorded environment used PyMuPDF 1.25.3 (MuPDF 1.25.4), svglib 2.5.0, ReportLab 5.0.1, pypdfium2 5.11.0 and Pillow. Different fonts or raster versions may change the bytes.

Build the ordinary copy, open it, and save its original document-review example as `labelraft-native.svg`. The next step accepts only the two recorded source hashes, not arbitrary diagrams. In an isolated Python environment with the rendering libraries already present:

```sh
python -I -B tools/render_demo.py labelraft-native.svg
python -I -S -B build.py --proof build/images --out build/Labelraft.html
python -I -S -B build.py --proof build/images --out build/Labelraft.html --check
```

The four render hashes are in [images.json](images.json). The builder also checks the input diagram and conversion code before embedding images. If they differ, omit the optional proof or inspect the changes and independently revalidate the demo. Do not replace the hashes just to make a check pass.
