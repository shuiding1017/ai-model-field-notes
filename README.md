# Field notes

A small cleaning of the [Epoch AI notable AI models](https://epoch.ai/data/notable-ai-models) table. Every count, chart, and table row uses the same filtered rows. Blank cells stay blank. They are not filled in and not plotted as zero.

- Source CSV: https://epoch.ai/data/notable_ai_models.csv
- Documentation: https://epoch.ai/data/ai-models-documentation
- License: data is CC BY (retrieved 1 January 2027). Code in this repository is MIT.
- Paper abstracts and figures are not included.

## Run it

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` writes a static site to `dist/`.

The page reads `src/data/notable.json`. That file is the cleaned extract (1,120 rows) and is already in the repository, so you do not need to download anything to look at the page.

## Reproduce the cleaning

```bash
python scripts/clean.py --download
python -m unittest discover -s scripts -p 'test_*.py' -v
```

`scripts/clean.py` reads the Epoch notable-models CSV and writes `src/data/notable.json`. It keeps year, organization, domain, country, sector, access, weights, code, positive FLOP, positive parameter count, and the frontier flag. Blanks stay null. Abstracts and notes are not copied.

`scripts/test_clean.py` checks those rules without the full CSV. If the official CSV is present, it also checks the committed extract.

`src/data/parts/` is the same extract split into smaller files, from an earlier upload. `scripts/join_parts.py` puts them back together. Prefer `scripts/clean.py` if you are regenerating from source.

## What to read

- `scripts/clean.py` — CSV to cleaned JSON
- `src/lib/models.ts` — filters and aggregation rules
- `src/components/explorer.tsx` — the page
- `src/components/charts.tsx` — the charts
- `src/data/meta.json` — source, license, retrieval date, row count

Cite as: Epoch AI, Notable AI Models, retrieved 1 January 2027, CC BY. This notebook only rearranges fields from that file.
