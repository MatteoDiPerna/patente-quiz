#!/usr/bin/env python3
"""Generate COVERAGE_REPORT.md from baseline + optional import state JSON."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASELINE = ROOT / "research" / "baseline_official.json"
IMPORT_STATE = ROOT / "research" / "import_state.json"
OUT_MD = ROOT / "research" / "COVERAGE_REPORT.md"
OUT_JSON = ROOT / "research" / "coverage_status.json"


def empty_import_state(baseline: dict) -> dict:
    topics = {}
    for t in baseline["baseline"]["topics"]:
        tid = t["topic_id"]
        topics[tid] = {
            "imported": 0,
            "verified": 0,
            "approved": 0,
            "with_image": 0,
        }
    return {
        "schema_version": 1,
        "updated_at": date.today().isoformat(),
        "list_version": baseline.get("list_version"),
        "topics": topics,
        "totals": {
            "imported": 0,
            "verified": 0,
            "approved": 0,
            "with_image": 0,
        },
    }


def load_import_state(baseline: dict) -> dict:
    if IMPORT_STATE.is_file():
        return json.loads(IMPORT_STATE.read_text(encoding="utf-8"))
    return empty_import_state(baseline)


def main() -> int:
    if not BASELINE.is_file():
        print("Run baseline.py first", file=sys.stderr)
        return 1

    baseline = json.loads(BASELINE.read_text(encoding="utf-8"))
    imp = load_import_state(baseline)
    topics_b = {t["topic_id"]: t for t in baseline["baseline"]["topics"]}
    official_total = baseline["baseline"]["totals"]["statements"]

    rows: list[dict] = []
    sum_official = sum_imported = sum_verified = 0

    for tid in sorted(topics_b.keys()):
        off = topics_b[tid]["statements"]
        st = imp["topics"].get(tid, {})
        imported = st.get("imported", 0)
        verified = st.get("verified", 0)
        missing = off - imported
        pct = (imported / off * 100) if off else 100.0
        rows.append(
            {
                "topic_id": tid,
                "name": topics_b[tid]["name"],
                "official": off,
                "imported": imported,
                "verified": verified,
                "missing": missing,
                "coverage_pct": round(pct, 2),
            }
        )
        sum_official += off
        sum_imported += imported
        sum_verified += verified

    global_pct = (sum_imported / official_total * 100) if official_total else 0
    g0 = BASELINE.parent.joinpath("SOURCES_MANIFEST.json").is_file()
    g1 = global_pct >= 99.5
    storage_db = imp.get("storage_db") or imp.get("storage", "")
    export_ok = imp.get("export_verified") is True or (
        ROOT / "research" / "listato_parsed.json"
    ).is_file()
    db_storage = isinstance(storage_db, str) and (
        storage_db == "postgresql" or storage_db.startswith("sqlite:")
    )
    fig_path = ROOT / "research" / "FIGURES_COVERAGE.json"
    g3 = False
    fig_pct = None
    if fig_path.is_file():
        fig = json.loads(fig_path.read_text(encoding="utf-8"))
        fig_pct = fig.get("ministry_ids_mapped_pct")
        g3 = fig.get("gate_g3_95pct") is True
    g2 = sum_verified >= official_total
    gates = {
        "G0_manifest_and_legal": g0 and (ROOT / "research" / "LEGAL_SOURCES.md").is_file(),
        "G1_coverage_99_5pct": g1,
        "G2_all_verified": g2,
        "G3_figures_95pct": g3,
        "F3_canonical_export": g1 and g2 and export_ok,
        "F3_db_import": g1 and g2 and db_storage,
        "F3_complete": False,
    }
    gates["F3_complete"] = gates["F3_db_import"] and gates["F3_canonical_export"]

    status = {
        "generated_at": date.today().isoformat(),
        "list_version": baseline.get("list_version"),
        "source_sha256": baseline.get("source_sha256"),
        "official_total": official_total,
        "imported_total": sum_imported,
        "verified_total": sum_verified,
        "missing_total": official_total - sum_imported,
        "coverage_pct": round(global_pct, 4),
        "gates": gates,
        "topics": rows,
    }

    OUT_JSON.write_text(json.dumps(status, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    lines = [
        "# Report copertura listato ministeriale",
        "",
        f"| Generato | {status['generated_at']} |",
        f"| Versione listato | {status['list_version']} |",
        f"| SHA-256 sorgente | `{status.get('source_sha256') or 'n/d'}` |",
        "",
        "## Totale",
        "",
        "| Metrica | Valore |",
        "|---|---:|",
        f"| Affermazioni ufficiali (baseline) | {official_total} |",
        f"| Importate | {sum_imported} |",
        f"| Verificate | {sum_verified} |",
        f"| Mancanti | {official_total - sum_imported} |",
        f"| **Copertura %** | **{status['coverage_pct']}%** |",
        "",
        "## Gate (§4.5 PROJECT_PLAN)",
        "",
        f"- **G0** (manifest + LEGAL_SOURCES): {'✅' if gates['G0_manifest_and_legal'] else '❌'}",
        f"- **G1** (copertura ≥ 99,5%): {'✅' if gates['G1_coverage_99_5pct'] else '❌'}",
        f"- **G2** (tutte verificate vs MIT TXT): {'✅' if gates['G2_all_verified'] else '❌'}",
        f"- **Export canonico** (`listato_parsed.json`): {'✅' if gates['F3_canonical_export'] else '❌'}",
        f"- **Fase 3 DB completata**: {'✅' if gates['F3_complete'] else '❌'}",
        f"- **G3 figure ≥95%**: {'✅' if gates['G3_figures_95pct'] else '❌'}"
        + (f" ({fig_pct}%)" if fig_pct is not None else ""),
        f"- **Storage export**: `{imp.get('storage_export', imp.get('storage', ''))}`",
        f"- **Storage DB**: `{storage_db or 'n/d'}`",
        "",
        "> Fase 3 chiusa richiede export verificato, import DB e gate immagini G3 (vedi `FIGURES_COVERAGE.json`).",
        "> Senza `import_state.json` la copertura DB risulta **0%**.",
        "",
        "## Per capitolo",
        "",
        "| ID | Capitolo | Ufficiali | Importate | Verificate | Mancanti | % |",
        "|---|---|---:|---:|---:|---:|---:|",
    ]
    for r in rows:
        lines.append(
            f"| {r['topic_id']} | {r['name'][:48]} | {r['official']} | {r['imported']} | "
            f"{r['verified']} | {r['missing']} | {r['coverage_pct']} |"
        )

    lines.extend(
        [
            "",
            "## Riproducibilità",
            "",
            "```bash",
            "python tools/research/baseline.py",
            "python tools/research/coverage.py",
            "```",
            "",
            "Machine-readable: `research/coverage_status.json`",
        ]
    )

    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_MD} and {OUT_JSON}")
    print(
        f"  coverage={status['coverage_pct']}% "
        f"export={gates['F3_canonical_export']} F3_db={gates['F3_complete']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())