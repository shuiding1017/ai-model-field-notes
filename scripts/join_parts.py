"""Join src/data/parts/p00.json ... into src/data/notable.json.

The parts are the cleaned extract, split only so the file could be uploaded.
"""

import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parts_dir = root / "src" / "data" / "parts"
meta_path = root / "src" / "data" / "meta.json"
out_path = root / "src" / "data" / "notable.json"

parts = sorted(parts_dir.glob("p*.json"))
if not parts:
    raise SystemExit(f"No parts in {parts_dir}")

rows = []
for path in parts:
    chunk = json.loads(path.read_text())
    if not isinstance(chunk, list):
        raise SystemExit(f"{path.name} is not a list")
    rows.extend(chunk)

meta = json.loads(meta_path.read_text())
out_path.write_text(json.dumps({"meta": meta, "rows": rows}, ensure_ascii=False))
print(f"Wrote {len(rows)} rows to {out_path.relative_to(root)}")
