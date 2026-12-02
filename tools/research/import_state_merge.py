"""Merge import_state.json fields without losing export vs DB gates."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
IMPORT_STATE = ROOT / "research" / "import_state.json"


def load() -> dict:
    if IMPORT_STATE.is_file():
        return json.loads(IMPORT_STATE.read_text(encoding="utf-8"))
    return {"schema_version": 1, "topics": {}, "totals": {}}


def save(payload: dict) -> None:
    IMPORT_STATE.parent.mkdir(parents=True, exist_ok=True)
    IMPORT_STATE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def merge_storage_fields(**fields: str) -> dict:
    """Set storage fields; keeps topics/totals from the incoming primary write."""
    base = load()
    for k, v in fields.items():
        if v:
            base[k] = v
    return base