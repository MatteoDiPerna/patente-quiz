#!/usr/bin/env python3
"""Fallback import into SQLite when PostgreSQL is unavailable."""

from __future__ import annotations

import json
import sqlite3
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
import sys

sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import TOPIC_NAMES  # noqa: E402

EXPORT = ROOT / "research" / "listato_parsed.json"
DB = ROOT / "research" / "patente.db"
EXAM_WEIGHT_2 = {"T05", "T12", "T13", "T17", "T22"}


def main() -> int:
    if not EXPORT.is_file():
        print("Run: npm run research:export", file=sys.stderr)
        return 1

    data = json.loads(EXPORT.read_text(encoding="utf-8"))
    statements = data["statements"]
    list_version = data.get("list_version", "MIT-2024-19281")
    lv_id = str(uuid.uuid4())

    conn = sqlite3.connect(DB)
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS list_versions (
          id TEXT PRIMARY KEY,
          code TEXT NOT NULL UNIQUE,
          statement_count INT NOT NULL,
          in_exam_use INT NOT NULL DEFAULT 0,
          imported_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE TABLE IF NOT EXISTS topics (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          sort_order INT NOT NULL,
          exam_questions_per_sheet INT NOT NULL DEFAULT 1
        );
        CREATE TABLE IF NOT EXISTS statements (
          id TEXT PRIMARY KEY,
          list_version_id TEXT NOT NULL,
          topic_id TEXT NOT NULL,
          block_id TEXT NOT NULL,
          ministry_key TEXT NOT NULL,
          text TEXT NOT NULL,
          correct_answer INT NOT NULL,
          figure_ref INT,
          verification_status TEXT NOT NULL DEFAULT 'VERIFIED',
          UNIQUE (list_version_id, ministry_key)
        );
        """
    )

    cur.execute("SELECT id FROM list_versions WHERE code = ?", (list_version,))
    row = cur.fetchone()
    if row:
        lv_id = row[0]
        cur.execute("DELETE FROM statements WHERE list_version_id = ?", (lv_id,))
    else:
        cur.execute(
            "INSERT INTO list_versions (id, code, statement_count, in_exam_use) VALUES (?,?,?,1)",
            (lv_id, list_version, len(statements)),
        )

    for i, (tp, name) in enumerate(sorted(TOPIC_NAMES.items()), start=1):
        tid = f"T{tp}"
        weight = 2 if tid in EXAM_WEIGHT_2 else 1
        cur.execute(
            """
            INSERT INTO topics (id, name, sort_order, exam_questions_per_sheet)
            VALUES (?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET name=excluded.name
            """,
            (tid, name, i, weight),
        )

    for s in statements:
        cur.execute(
            """
            INSERT INTO statements (
              id, list_version_id, topic_id, block_id, ministry_key,
              text, correct_answer, figure_ref, verification_status
            ) VALUES (?,?,?,?,?,?,?,?,?)
            """,
            (
                str(uuid.uuid4()),
                lv_id,
                s["topic_id"],
                s["block_id"],
                s["ministry_key"],
                s["text"],
                1 if s["correct"] else 0,
                s.get("figure_ref"),
                "VERIFIED",
            ),
        )

    conn.commit()
    cur.execute("SELECT COUNT(*) FROM statements WHERE list_version_id = ?", (lv_id,))
    count = cur.fetchone()[0]
    conn.close()

    imp_path = ROOT / "research" / "import_state.json"
    prior = {}
    if imp_path.is_file():
        prior = json.loads(imp_path.read_text(encoding="utf-8"))
    topics: dict = {}
    for s in statements:
        tid = s["topic_id"]
        if tid not in topics:
            topics[tid] = {"imported": 0, "verified": 0, "approved": 0, "with_image": 0}
        topics[tid]["imported"] += 1
        topics[tid]["verified"] += 1
        topics[tid]["approved"] += 1
        if s.get("figure_ref"):
            topics[tid]["with_image"] += 1

    imp = {
        "schema_version": 1,
        "updated_at": data.get("exported_at"),
        "list_version": list_version,
        "storage": prior.get("storage_export") or prior.get("storage") or "research/listato_parsed.json",
        "storage_export": prior.get("storage_export") or "research/listato_parsed.json",
        "storage_db": f"sqlite:{DB.name}",
        "export_verified": prior.get("export_verified", True),
        "note": "SQLite interim DB; prefer PostgreSQL in production",
        "topics": topics,
        "totals": {
            "imported": count,
            "verified": count,
            "approved": count,
            "with_image": sum(1 for s in statements if s.get("figure_ref")),
        },
    }
    imp_path.write_text(json.dumps(imp, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"SQLite import: {count} statements -> {DB}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())