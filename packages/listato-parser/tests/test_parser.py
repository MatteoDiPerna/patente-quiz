"""Regression tests for MIT listato parser."""

from __future__ import annotations

import sys
from pathlib import Path

PKG_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(PKG_ROOT))

from listato.parser import parse_listato_file  # noqa: E402

LISTATO = REPO_ROOT / "research" / "LISTATO_definitivo_2024.txt"


def test_totals_match_known_baseline():
    blocks = parse_listato_file(LISTATO)
    assert len(blocks) == 701
    stmts = sum(len(b.statements) for b in blocks)
    assert stmts == 7185
    vero = sum(1 for b in blocks for s in b.statements if s.correct)
    falso = stmts - vero
    assert vero == 3612
    assert falso == 3573


def test_first_block_content():
    blocks = parse_listato_file(LISTATO)
    b = blocks[0]
    assert b.block_id == "01001"
    assert b.figure_ref == 550
    assert len(b.statements) == 7
    assert blocks[0].statements[0].ministry_key == "01001-V01"
    assert "carreggiata" in blocks[0].statements[0].text.lower()


def test_sample_blocks_across_topics():
    blocks = parse_listato_file(LISTATO)
    by_prefix = {b.block_id[:2] for b in blocks}
    assert by_prefix == {f"{i:02d}" for i in range(1, 26)}


if __name__ == "__main__":
    test_totals_match_known_baseline()
    test_first_block_content()
    test_sample_blocks_across_topics()
    print("All parser tests passed.")