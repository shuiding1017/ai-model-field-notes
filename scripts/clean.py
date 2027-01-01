#!/usr/bin/env python3
"""Clean Epoch AI's notable-models CSV into the JSON this notebook uses.

Source: https://epoch.ai/data/notable_ai_models.csv (CC BY).
The script keeps only the fields the page reads, leaves blanks as null, and
does not copy abstracts, notes, or paper text.

Usage:
  python scripts/clean.py --csv path/to/notable_ai_models.csv
  python scripts/clean.py --download
"""

from __future__ import annotations

import argparse
import csv
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_URL = "https://epoch.ai/data/notable_ai_models.csv"
META = {
    "source": "Epoch AI, Notable AI Models",
    "csv": SOURCE_URL,
    "page": "https://epoch.ai/data/notable-ai-models",
    "docs": "https://epoch.ai/data/ai-models-documentation",
    "license": "CC BY",
    "retrieved": "2027-01-01",
}

ACCESS = {
    "Open weights (unrestricted)": "open",
    "Open weights (non-commercial)": "limited",
    "Open weights (restricted use)": "limited",
    "API access": "hosted",
    "Hosted access (no API)": "hosted",
    "Limited access": "hosted",
    "Unreleased": "unreleased",
}
WEIGHTS = {"Yes": "yes", "No": "no"}
CODE = {
    "Open source": "open",
    "Open (non-commercial)": "limited",
    "Open (restricted use)": "limited",
    "Unreleased": "unreleased",
}


def parse_positive(text: str) -> float | None:
    """Keep a cell only when it parses as a positive number. Blanks stay blank."""
    text = (text or "").strip()
    if not text:
        return None
    try:
        value = float(text)
    except ValueError:
        return None
    return value if value > 0 else None


def sector_of(text: str) -> str:
    """Collapse organization tags.

    Industry only, academia only, both (mixed), something else, or blank.
    Government and research-collective tags do not count as industry or academia.
    """
    tags = {part.strip() for part in (text or "").split(",") if part.strip()}
    has_industry = "Industry" in tags
    has_academia = "Academia" in tags
    if has_industry and has_academia:
        return "mixed"
    if tags == {"Industry"}:
        return "industry"
    if tags == {"Academia"}:
        return "academia"
    if tags:
        return "other"
    return "unknown"


def split_list(text: str) -> list[str]:
    return [part.strip() for part in (text or "").split(",") if part.strip()]


def clean_row(raw: dict[str, str]) -> dict:
    countries = split_list(raw.get("Country (of organization)", ""))
    year_text = (raw.get("Publication date") or "")[:4]
    if not year_text.isdigit():
        raise ValueError(f"bad publication date on {raw.get('Model')!r}")
    year = int(year_text)
    if not 1950 <= year <= 2027:
        raise ValueError(f"year {year} is outside 1950–2027 on {raw.get('Model')!r}")
    return {
        "name": raw.get("Model", "").strip(),
        "org": (raw.get("Organization") or "").strip(),
        "year": year,
        "domains": split_list(raw.get("Domain", "")),
        "country": countries[0] if countries else "",
        "nCountries": len(dict.fromkeys(countries)),
        "sector": sector_of(raw.get("Organization categorization", "")),
        "access": ACCESS.get(raw.get("Model accessibility", "").strip(), "unknown"),
        "weights": WEIGHTS.get(raw.get("Open model weights?", "").strip(), "unknown"),
        "code": CODE.get(raw.get("Training code accessibility", "").strip(), "unknown"),
        "flop": parse_positive(raw.get("Training compute (FLOP)", "")),
        "params": parse_positive(raw.get("Parameters", "")),
        "frontier": (raw.get("Frontier model") or "").strip() == "True",
    }


def clean_csv(path: Path) -> list[dict]:
    with path.open(newline="", encoding="utf-8") as handle:
        return [clean_row(row) for row in csv.DictReader(handle)]


def write_dataset(rows: list[dict], out_path: Path) -> None:
    payload = {"meta": {**META, "rows": len(rows)}, "rows": rows}
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, help="local Epoch notable-models CSV")
    parser.add_argument("--download", action="store_true", help=f"download {SOURCE_URL}")
    parser.add_argument(
        "--out",
        type=Path,
        default=ROOT / "src" / "data" / "notable.json",
        help="where to write the cleaned JSON",
    )
    args = parser.parse_args(argv)

    if args.download:
        args.csv = ROOT / "data" / "notable_ai_models.csv"
        args.csv.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(SOURCE_URL, args.csv)
        print(f"downloaded {SOURCE_URL} -> {args.csv}")
    if args.csv is None:
        parser.error("pass --csv or --download")

    rows = clean_csv(args.csv)
    write_dataset(rows, args.out)
    print(f"wrote {len(rows)} rows to {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
