"""Rules for scripts/clean.py. These do not need the Epoch CSV."""

import unittest
from pathlib import Path

import clean


class CleanRules(unittest.TestCase):
    def test_positive_number_only(self):
        self.assertIsNone(clean.parse_positive(""))
        self.assertIsNone(clean.parse_positive("not a number"))
        self.assertIsNone(clean.parse_positive("0"))
        self.assertIsNone(clean.parse_positive("-3"))
        self.assertEqual(clean.parse_positive("1.4e+26"), 1.4e26)

    def test_sector_collapses_tags(self):
        self.assertEqual(clean.sector_of(""), "unknown")
        self.assertEqual(clean.sector_of("Industry,Industry"), "industry")
        self.assertEqual(clean.sector_of("Academia"), "academia")
        self.assertEqual(clean.sector_of("Industry,Academia"), "mixed")
        self.assertEqual(clean.sector_of("Academia,Industry,Research collective"), "mixed")
        self.assertEqual(clean.sector_of("Industry,Government"), "other")
        self.assertEqual(clean.sector_of("Research collective"), "other")
        self.assertEqual(clean.sector_of("Academia,Research collective"), "other")

    def test_access_weights_and_code(self):
        row = clean.clean_row(
            {
                "Model": "Example",
                "Organization": "Lab",
                "Publication date": "2024-06-01",
                "Domain": "Language,Vision",
                "Country (of organization)": "China,China,United States of America",
                "Organization categorization": "Industry",
                "Model accessibility": "Open weights (non-commercial)",
                "Open model weights?": "Yes",
                "Training code accessibility": "Open (restricted use)",
                "Training compute (FLOP)": "",
                "Parameters": "0",
                "Frontier model": "True",
            }
        )
        self.assertEqual(row["domains"], ["Language", "Vision"])
        self.assertEqual(row["country"], "China")
        self.assertEqual(row["nCountries"], 2)
        self.assertEqual(row["access"], "limited")
        self.assertEqual(row["weights"], "yes")
        self.assertEqual(row["code"], "limited")
        self.assertIsNone(row["flop"])
        self.assertIsNone(row["params"])
        self.assertTrue(row["frontier"])

    def test_blank_access_is_unknown_not_zero(self):
        row = clean.clean_row(
            {
                "Model": "Blank",
                "Organization": "",
                "Publication date": "2018-01-01",
                "Domain": "",
                "Country (of organization)": "",
                "Organization categorization": "",
                "Model accessibility": "",
                "Open model weights?": "",
                "Training code accessibility": "",
                "Training compute (FLOP)": "",
                "Parameters": "",
                "Frontier model": "",
            }
        )
        self.assertEqual(row["access"], "unknown")
        self.assertEqual(row["weights"], "unknown")
        self.assertEqual(row["code"], "unknown")
        self.assertEqual(row["sector"], "unknown")
        self.assertFalse(row["frontier"])
        self.assertEqual(row["domains"], [])
        self.assertEqual(row["country"], "")

    def test_year_must_be_in_range(self):
        with self.assertRaises(ValueError):
            clean.clean_row(
                {
                    "Model": "Old",
                    "Publication date": "1800-01-01",
                    "Organization": "",
                    "Domain": "",
                    "Country (of organization)": "",
                    "Organization categorization": "",
                    "Model accessibility": "",
                    "Open model weights?": "",
                    "Training code accessibility": "",
                    "Training compute (FLOP)": "",
                    "Parameters": "",
                    "Frontier model": "",
                }
            )

    def test_matches_committed_extract_when_csv_present(self):
        csv_path = Path("/tmp/epoch_notable.csv")
        if not csv_path.is_file():
            self.skipTest("official CSV not downloaded in this environment")
        produced = clean.clean_csv(csv_path)
        committed = (Path(__file__).resolve().parents[1] / "src" / "data" / "notable.json")
        if not committed.is_file():
            self.skipTest("joined notable.json not present")
        import json

        expected = json.loads(committed.read_text())["rows"]
        self.assertEqual(len(produced), len(expected))
        self.assertEqual(produced, expected)


if __name__ == "__main__":
    unittest.main()
