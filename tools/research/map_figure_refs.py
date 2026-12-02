#!/usr/bin/env python3
"""Map ministry figure_ref IDs to JPEG files via PDF text anchoring (2021 Portale PDF)."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "listato-parser"))

from listato.parser import parse_listato_file  # noqa: E402

PDF = ROOT / "research" / "210926_Conseguimento_A-B_italiano.pdf"
OUT_DIR = ROOT / "public" / "figures"
MAP_JSON = ROOT / "research" / "figure_ref_map.json"


def norm(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"raffigurat[oa]", "in figura", s)
    s = re.sub(r"[^\w\s]", " ", s)
    s = re.sub(r"\s+", " ", s)
    return s


def significant_words(text: str) -> list[str]:
    return [w for w in norm(text).split() if len(w) > 2]


def page_match_score(page_text: str, statement_text: str) -> int:
    page_n = norm(page_text)
    needle = norm(statement_text)
    if len(needle) >= 40 and needle[:80] in page_n:
        return 100
    words = significant_words(statement_text)[:12]
    if len(words) < 4:
        return 0
    return sum(1 for w in words if w in page_n)


def pick_largest_image(doc, page) -> tuple[int, bytes, str] | None:
    best = None
    for img in page.get_images(full=True):
        xref = img[0]
        try:
            extracted = doc.extract_image(xref)
        except Exception:
            continue
        w = extracted.get("width") or 0
        h = extracted.get("height") or 0
        area = w * h
        if best is None or area > best[0]:
            best = (area, xref, extracted)
    if best is None:
        return None
    _, xref, extracted = best
    return xref, extracted["image"], extracted.get("ext", "jpeg")


def main() -> int:
    try:
        import fitz
    except ImportError:
        print("pip install pymupdf", file=sys.stderr)
        return 1

    if not PDF.is_file():
        print("Missing PDF", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    blocks = parse_listato_file(ROOT / "research" / "LISTATO_definitivo_2024.txt")

    by_ref: dict[int, str] = {}
    for b in blocks:
        if b.figure_ref is None or not b.statements:
            continue
        if b.figure_ref not in by_ref:
            by_ref[b.figure_ref] = b.statements[0].text

    doc = fitz.open(PDF)
    mapping: dict[str, str] = {}
    mapped = 0
    min_hits = 5

    for ref, text in sorted(by_ref.items()):
        best_page = None
        best_score = 0
        for pi in range(len(doc)):
            score = page_match_score(doc[pi].get_text(), text)
            if score > best_score:
                best_score = score
                best_page = pi
        if best_page is None or best_score < min_hits:
            continue

        page = doc[best_page]
        picked = pick_largest_image(doc, page)
        if picked is None:
            continue
        _, data, ext = picked
        fname = f"{ref}.{ext}"
        path = OUT_DIR / fname
        path.write_bytes(data)
        mapping[str(ref)] = f"/figures/{fname}"
        mapped += 1

    doc.close()
    payload = {
        "mapped_count": mapped,
        "total_refs": len(by_ref),
        "mapping": mapping,
    }
    MAP_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Mapped {mapped}/{len(by_ref)} figure refs -> {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())