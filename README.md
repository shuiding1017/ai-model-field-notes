# Field notes

A small cleaning of the [Epoch AI notable AI models](https://epoch.ai/data/notable-ai-models) table. Every count, chart, and table row uses the same filtered rows. Blank cells stay blank. They are not filled in and not plotted as zero.

- Source CSV: https://epoch.ai/data/notable_ai_models.csv
- Documentation: https://epoch.ai/data/ai-models-documentation
- License: CC BY. Retrieved 1 January 2027.
- Paper abstracts and figures are not included.

## What to read

- `src/lib/models.ts` — filters and aggregation rules
- `src/components/explorer.tsx` — the notebook page
- `src/components/charts.tsx` — the charts
- `src/data/meta.json` — source, license, retrieval date, row count (1,120)
- `src/data/parts/` — the cleaned rows, split into `p00.json`–`p27.json`

Cite as: Epoch AI, Notable AI Models, retrieved 1 January 2027, CC BY. This notebook only rearranges fields from that file.

## The data file

The cleaned extract is 1,120 rows, about 300KB. It is stored as parts under `src/data/parts/` because the upload path cannot send one file that large. Join them with:

```
python scripts/join_parts.py
```

That writes `src/data/notable.json`, which the page code imports.

This folder is the notebook itself, not a standalone app you can `npm install`. The interactive page runs in the Grok app preview. GitHub is for reading the code. No API keys or private endpoints are in this repository.
