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

Cite as: Epoch AI, Notable AI Models, retrieved 1 January 2027, CC BY. This notebook only rearranges fields from that file.

## About the data file

The cleaned extract is one JSON file, `src/data/notable.json`, about 300KB. The page code imports that path. This repo does not include the full file yet: the upload path used here cannot send a file that large in one commit. The source CSV above is the original. A few sample parts are in `src/data/parts/` so the shape of a cleaned row is visible.

This folder is the notebook itself, not a standalone app you can `npm install`. The interactive page runs in the Grok app preview. GitHub is for reading the code.
