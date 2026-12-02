#!/usr/bin/env python3
"""Refresh SHA-256 entries for all files in research/ listed in manifest."""

from __future__ import annotations

import hashlib
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "research" / "SOURCES_MANIFEST.json"
RESEARCH = ROOT / "research"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    if not MANIFEST.is_file():
        print("Missing SOURCES_MANIFEST.json")
        return 1

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    known = {a["filename"]: a for a in manifest.get("artifacts", [])}

    for path in sorted(RESEARCH.iterdir()):
        if not path.is_file() or path.name == "SOURCES_MANIFEST.json":
            continue
        if path.suffix.lower() not in {".txt", ".pdf"}:
            continue
        entry = known.get(path.name, {"filename": path.name, "description": "auto-added"})
        entry["path"] = str(path)
        entry["sha256"] = sha256_file(path)
        entry["size_bytes"] = path.stat().st_size
        entry.setdefault("downloaded_at", date.today().isoformat())
        known[path.name] = entry

    manifest["artifacts"] = list(known.values())
    manifest["generated_at"] = date.today().isoformat()
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Updated {MANIFEST} ({len(manifest['artifacts'])} artifacts)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())