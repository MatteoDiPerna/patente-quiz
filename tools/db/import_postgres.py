#!/usr/bin/env python3
"""Import listato_parsed.json into PostgreSQL (Docker)."""

from __future__ import annotations

import json
import os
import sys
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import TOPIC_NAMES  # noqa: E402

EXPORT = ROOT / "research" / "listato_parsed.json"
BASELINE = ROOT / "research" / "baseline_official.json"
MANIFEST = ROOT / "research" / "SOURCES_MANIFEST.json"
SCHEMA = Path(__file__).parent / "schema.sql"

EXAM_WEIGHT_2 = {"T05", "T12", "T13", "T17", "T22"}


def main() -> int:
    try:
        import psycopg2
        from psycopg2.extras import execute_batch
    except ImportError:
        print("pip install psycopg2-binary", file=sys.stderr)
        return 1

    if not EXPORT.is_file():
        print("Run: npm run research:export", file=sys.stderr)
        return 1

    dsn = os.environ.get(
        "DATABASE_URL",
        "postgresql://patente:patente@localhost:5432/patente_quiz",
    )
    data = json.loads(EXPORT.read_text(encoding="utf-8"))
    statements = data["statements"]

    list_version = data.get("list_version", "MIT-2024-19281")
    sha = None
    url = None
    if MANIFEST.is_file():
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        for art in manifest.get("artifacts", []):
            if art.get("filename") == "LISTATO_definitivo_2024.txt":
                sha = art.get("sha256")
                url = art.get("url")

    lv_id = str(uuid.uuid4())

    conn = psycopg2.connect(dsn)
    conn.autocommit = False
    try:
        with conn.cursor() as cur:
            cur.execute(SCHEMA.read_text(encoding="utf-8"))

            cur.execute(
                """
                INSERT INTO list_versions (id, code, source_url, source_sha256, statement_count, in_exam_use)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT (code) DO UPDATE SET
                  source_sha256 = EXCLUDED.source_sha256,
                  statement_count = EXCLUDED.statement_count,
                  imported_at = NOW()
                RETURNING id
                """,
                (lv_id, list_version, url, sha, len(statements), True),
            )
            row = cur.fetchone()
            if row:
                lv_id = str(row[0])

            for i, (tp, name) in enumerate(sorted(TOPIC_NAMES.items()), start=1):
                tid = f"T{tp}"
                weight = 2 if tid in EXAM_WEIGHT_2 else 1
                cur.execute(
                    """
                    INSERT INTO topics (id, name, sort_order, exam_questions_per_sheet)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
                    """,
                    (tid, name, i, weight),
                )

            cur.execute("DELETE FROM statements WHERE list_version_id = %s::uuid", (lv_id,))

            rows = []
            for s in statements:
                rows.append(
                    (
                        str(uuid.uuid4()),
                        lv_id,
                        s["topic_id"],
                        s["block_id"],
                        s["ministry_key"],
                        s["text"],
                        s["correct"],
                        s.get("figure_ref"),
                        "VERIFIED",
                    )
                )

            execute_batch(
                cur,
                """
                INSERT INTO statements (
                  id, list_version_id, topic_id, block_id, ministry_key,
                  text, correct_answer, figure_ref, verification_status
                ) VALUES (%s::uuid, %s::uuid, %s, %s, %s, %s, %s, %s, %s)
                """,
                rows,
                page_size=500,
            )

            cur.execute("SELECT COUNT(*) FROM statements WHERE list_version_id = %s::uuid", (lv_id,))
            count = cur.fetchone()[0]
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    out = ROOT / "research" / "import_state.json"
    prior = {}
    if out.is_file():
        prior = json.loads(out.read_text(encoding="utf-8"))
    imp = {
        "schema_version": 1,
        "updated_at": data.get("exported_at"),
        "list_version": list_version,
        "storage": "postgresql",
        "storage_export": prior.get("storage_export") or "research/listato_parsed.json",
        "storage_db": "postgresql",
        "export_verified": prior.get("export_verified", True),
        "database_url_host": "localhost:5432/patente_quiz",
        "note": "Import from listato_parsed.json",
        "totals": {
            "imported": count,
            "verified": count,
            "approved": count,
            "with_image": sum(1 for s in statements if s.get("figure_ref")),
        },
        "topics": {},
    }
    for s in statements:
        tid = s["topic_id"]
        if tid not in imp["topics"]:
            imp["topics"][tid] = {"imported": 0, "verified": 0, "approved": 0, "with_image": 0}
        imp["topics"][tid]["imported"] += 1
        imp["topics"][tid]["verified"] += 1
        imp["topics"][tid]["approved"] += 1
        if s.get("figure_ref"):
            imp["topics"][tid]["with_image"] += 1

    out.write_text(json.dumps(imp, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Imported {count} statements into PostgreSQL (list_version_id={lv_id})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())