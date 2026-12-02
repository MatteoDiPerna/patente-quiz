#!/usr/bin/env python3
"""Figure coverage vs ministry figure_ref (public/figures + map JSON)."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public" / "figures"
MAP_JSON = ROOT / "research" / "figure_ref_map.json"
OUT = ROOT / "research" / "FIGURES_COVERAGE.json"


def main() -> int:
    import re

    text = (ROOT / "research" / "LISTATO_definitivo_2024.txt").read_text(encoding="utf-8")
    unique_refs = {int(m.group(1)) for m in re.finditer(r"^\d{5}\)\s*\[(\d+)\]", text, re.M)}
    blocks_with = len(re.findall(r"^\d{5}\)\s*\[\d+\]", text, re.M))

    mapped_ids: set[int] = set()
    map_count = 0
    if MAP_JSON.is_file():
        m = json.loads(MAP_JSON.read_text(encoding="utf-8"))
        map_count = m.get("mapped_count", 0)
        for k in m.get("mapping", {}):
            mapped_ids.add(int(k))

    for p in PUBLIC.glob("*") if PUBLIC.is_dir() else []:
        if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            try:
                mapped_ids.add(int(p.stem))
            except ValueError:
                pass

    fm_path = ROOT / "research" / "figures_manifest.json"
    extracted_unique = 0
    if fm_path.is_file():
        extracted_unique = json.loads(fm_path.read_text(encoding="utf-8")).get(
            "unique_images_extracted", 0
        )

    pct = round(len(mapped_ids) / len(unique_refs) * 100, 2) if unique_refs else 0
    payload = {
        "generated_at": date.today().isoformat(),
        "unique_figure_refs_in_listato_2024": len(unique_refs),
        "blocks_with_figure_ref": blocks_with,
        "pdf_images_extracted_unique": extracted_unique,
        "ministry_ids_mapped": len(mapped_ids),
        "map_json_mapped_count": map_count,
        "ministry_ids_mapped_pct": pct,
        "gate_g3_95pct": pct >= 95.0,
        "unmapped_refs_sample": sorted(unique_refs - mapped_ids)[:20],
        "note": "Mapping via Portale PDF 2021 text anchoring; 2024 listato wording may differ slightly",
    }
    OUT.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Figures: refs={len(unique_refs)} mapped={len(mapped_ids)} ({pct}%) -> {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())