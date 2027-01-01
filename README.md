# Field notes

A small cleaning of the [Epoch AI notable AI models](https://epoch.ai/data/notable-ai-models) table. Every count, chart, and table row uses the same filtered rows. Blank cells stay blank. They are not filled in and not plotted as zero.

- Source CSV: https://epoch.ai/data/notable_ai_models.csv
- Documentation: https://epoch.ai/data/ai-models-documentation
- License: CC BY. Retrieved 1 January 2027.
- Paper abstracts and figures are not included.

## What to read

- `src/data/notable.json` — cleaned extract (1,120 notable models)
- `src/lib/models.ts` — filters and aggregation rules
- `src/components/explorer.tsx` — the notebook page
- `src/components/charts.tsx` — the charts

This folder is the notebook itself, not a standalone app you can `npm install`. The interactive page runs in the Grok app preview. GitHub is for reading the code.

Cite as: Epoch AI, Notable AI Models, retrieved 1 January 2027, CC BY. This notebook only rearranges fields from that file.
