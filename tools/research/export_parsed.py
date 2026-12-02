#!/usr/bin/env python3
"""Export parsed statements to JSON (for future DB import)."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import TOPIC_NAMES, parse_listato_file  # noqa: E402

LISTATO = ROOT / "research" / "LISTATO_definitivo_2024.txt"
OUT = ROOT / "research" / "listato_parsed.json"


def main() -> int:
    blocks = parse_listato_file(LISTATO)
    records = []
    for b in blocks:
        for s in b.statements:
            records.append(
                {
                    "ministry_key": s.ministry_key,
                    "block_id": s.block_id,
                    "topic_id": f"T{s.topic_prefix}",
                    "topic_name": TOPIC_NAMES.get(s.topic_prefix, ""),
                    "text": s.text,
                    "correct": s.correct,
                    "figure_ref": s.figure_ref,
                }
            )

    payload = {
        "schema_version": 1,
        "exported_at": date.today().isoformat(),
        "list_version": "MIT-2024-19281",
        "count": len(records),
        "statements": records,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=None) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({len(records)} statements)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())