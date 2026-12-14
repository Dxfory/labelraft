"""Offline, stdlib only. Synthetic edge cases are test-only, never adoption evidence."""
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import json
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import audit

REAL = ROOT / "examples" / "review.svg"


def xml(data):
    return ('<svg xmlns="http://www.w3.org/2000/svg">' + data + '</svg>').encode()


class InventoryTests(unittest.TestCase):
    def run_cli(self, *args):
        buf = StringIO()
        with redirect_stdout(buf):
            code = audit.main(list(map(str, args)))
        return code, buf.getvalue()

    def test_fixture(self):
        self.assertEqual(audit.inspect(REAL), {
            "foreign_objects": 10, "matching_fallbacks": 0, "html_text_boxes": 10, "native_text_elements": 0,
        })

    def test_count_nested_and_empty(self):
        row = audit.inventory(xml('<foreignObject><span>真实 &amp; test</span></foreignObject>'
                                  '<foreignObject>  </foreignObject><text><tspan>A</tspan></text>'))
        self.assertEqual(row, {"foreign_objects": 2, "matching_fallbacks": 0, "html_text_boxes": 1, "native_text_elements": 1})

    def test_alternative_string_matches(self):
        row = audit.inventory(xml('<switch><foreignObject><div> Hello  A </div></foreignObject>'
                                  '<text>Hello A</text></switch>'))
        self.assertEqual(row["matching_fallbacks"], 1)

    def test_truncated_alternative_is_not_equivalent(self):
        row = audit.inventory(xml('<switch><foreignObject>Long text</foreignObject>'
                                  '<text>Long...</text></switch>'))
        self.assertEqual(row["matching_fallbacks"], 0)

    def test_standard_svg_declaration_only_with_pair(self):
        raw = xml('<switch><foreignObject><div>Base</div></foreignObject><text>Base</text></switch>')
        self.assertEqual(audit.inventory(audit.STANDARD_SVG.encode() + raw)["matching_fallbacks"], 1)

    def test_declaration_without_pair_is_not_supported(self):
        with self.assertRaises(ValueError):
            audit.inventory(audit.STANDARD_SVG.encode() + xml("<text>Base</text>"))

    def test_explicit_break_is_a_boundary(self):
        row = audit.inventory(xml('<switch><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">'
                                  'Lamp<br/>fixture</div></foreignObject><text>Lamp fixture</text></switch>'))
        self.assertEqual(row["matching_fallbacks"], 1)

    def test_native_example_is_clean(self):
        self.assertEqual(audit.inventory(xml("<text>Native</text>"))["foreign_objects"], 0)

    def test_plain_text_is_not_an_html_container(self):
        self.assertEqual(audit.inventory(xml('<text>foreignObject</text>'))["foreign_objects"], 0)

    def test_prefix(self):
        data = b'<s:svg xmlns:s="http://www.w3.org/2000/svg"><s:foreignObject/></s:svg>'
        self.assertEqual(audit.inventory(data)["foreign_objects"], 1)

    def test_bad_encoding(self):
        with self.assertRaises(ValueError):
            audit.inventory(b"\xff")

    def test_bad_root(self):
        with self.assertRaises(ValueError):
            audit.inventory(b"<svg/>")

    def test_size_limit(self):
        with self.assertRaises(ValueError):
            audit.inventory(xml(" " * audit.LIMIT))

    def test_no_dtd(self):
        with self.assertRaises(ValueError):
            audit.inventory(b"<!DOCTYPE svg>" + xml(""))

    def test_limit_node_count(self):
        with self.assertRaises(ValueError):
            audit.inventory(xml("<g/>" * 3500))

    def test_cli_no_text_or_name(self):
        code, report = self.run_cli("--json", "--check", REAL)
        self.assertEqual(code, 1)
        self.assertNotIn("Revise", report)
        self.assertNotIn(REAL.name, report)
        self.assertEqual(json.loads(report)[0]["foreign_objects"], 10)

    def test_report_only(self):
        self.assertEqual(self.run_cli(REAL)[0], 0)

    def test_bad_input_overrides_check(self):
        code, report = self.run_cli("--json", "--check", ROOT / "not-here.svg", REAL)
        self.assertEqual(code, 2)
        self.assertNotIn("not-here", report)
        self.assertEqual(json.loads(report)[1]["input"], 2)


if __name__ == "__main__":
    unittest.main()
