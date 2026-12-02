#!/usr/bin/env python3
"""Generate official baseline JSON from MIT listato in research/."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import compute_baseline, parse_listato_file  # noqa: E402

LISTATO = ROOT / "research" / "LISTATO_definitivo_2024.txt"
MANIFEST = ROOT / "research" / "SOURCES_MANIFEST.json"
OUT_JSON = ROOT / "research" / "baseline_official.json"


def main() -> int:
    if not LISTATO.is_file():
        print(f"Missing {LISTATO}", file=sys.stderr)
        return 1

    blocks = parse_listato_file(LISTATO)
    baseline = compute_baseline(blocks)

    manifest_sha = None
    list_version = "MIT-2024-19281"
    if MANIFEST.is_file():
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        for art in manifest.get("artifacts", []):
            if art.get("filename") == "LISTATO_definitivo_2024.txt":
                manifest_sha = art.get("sha256")
        for lv in manifest.get("official_list_versions", []):
            if lv.get("primary_artifact") == "LISTATO_definitivo_2024.txt":
                list_version = lv.get("code", list_version)

    payload = {
        "schema_version": 1,
        "generated_at": date.today().isoformat(),
        "list_version": list_version,
        "source_file": "research/LISTATO_definitivo_2024.txt",
        "source_sha256": manifest_sha,
        "baseline": baseline,
    }

    OUT_JSON.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    t = baseline["totals"]
    print(f"Wrote {OUT_JSON}")
    print(f"  blocks={t['blocks']} statements={t['statements']} vero={t['vero']} falso={t['falso']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())