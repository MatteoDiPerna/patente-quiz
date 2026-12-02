#!/usr/bin/env python3
"""
Verify listato_parsed.json against fresh parse of MIT file.
Updates research/import_state.json (interim gate before PostgreSQL).
"""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import parse_listato_file  # noqa: E402

LISTATO = ROOT / "research" / "LISTATO_definitivo_2024.txt"
EXPORT = ROOT / "research" / "listato_parsed.json"
BASELINE = ROOT / "research" / "baseline_official.json"
OUT = ROOT / "research" / "import_state.json"


def main() -> int:
    if not EXPORT.is_file():
        print("Run export_parsed.py first", file=sys.stderr)
        return 1

    export = json.loads(EXPORT.read_text(encoding="utf-8"))
    by_topic: dict[str, dict] = {}
    keys_export = set()

    for row in export["statements"]:
        tid = row["topic_id"]
        keys_export.add(row["ministry_key"])
        if tid not in by_topic:
            by_topic[tid] = {"imported": 0, "verified": 0, "approved": 0, "with_image": 0}
        by_topic[tid]["imported"] += 1
        by_topic[tid]["approved"] += 1
        if row.get("figure_ref"):
            by_topic[tid]["with_image"] += 1

    blocks = parse_listato_file(LISTATO)
    keys_source = {s.ministry_key for b in blocks for s in b.statements}

    if keys_export != keys_source:
        missing = keys_source - keys_export
        extra = keys_export - keys_source
        print(f"Key mismatch: missing={len(missing)} extra={len(extra)}", file=sys.stderr)
        return 2

    for tid in by_topic:
        by_topic[tid]["verified"] = by_topic[tid]["imported"]

    list_version = "MIT-2024-19281"
    if BASELINE.is_file():
        list_version = json.loads(BASELINE.read_text(encoding="utf-8")).get("list_version", list_version)

    totals = {
        "imported": len(keys_export),
        "verified": len(keys_export),
        "approved": len(keys_export),
        "with_image": sum(1 for r in export["statements"] if r.get("figure_ref")),
    }

    prior = {}
    if OUT.is_file():
        prior = json.loads(OUT.read_text(encoding="utf-8"))

    payload = {
        "schema_version": 1,
        "updated_at": date.today().isoformat(),
        "list_version": list_version,
        "storage": prior.get("storage") or "research/listato_parsed.json",
        "storage_export": "research/listato_parsed.json",
        "export_verified": True,
        "note": "Verified = byte-identical keys vs MIT TXT parse",
        "topics": by_topic,
        "totals": totals,
    }
    for key in ("storage_db", "database_url_host"):
        if prior.get(key):
            payload[key] = prior[key]
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT}: verified={totals['verified']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())