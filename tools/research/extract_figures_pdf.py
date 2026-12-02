#!/usr/bin/env python3
"""Extract embedded images from Portale Conseguimento A-B PDF (best-effort)."""

from __future__ import annotations

import hashlib
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PDF = ROOT / "research" / "210926_Conseguimento_A-B_italiano.pdf"
OUT_DIR = ROOT / "research" / "figures"
MANIFEST = ROOT / "research" / "figures_manifest.json"


def main() -> int:
    try:
        import fitz
    except ImportError:
        print("pip install pymupdf", file=sys.stderr)
        return 1

    if not PDF.is_file():
        print(f"Missing {PDF}", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(PDF)
    seen_hash: dict[str, str] = {}
    extracted = 0

    for page_i in range(len(doc)):
        page = doc[page_i]
        for img_index, img in enumerate(page.get_images(full=True)):
            xref = img[0]
            base = doc.extract_image(xref)
            data = base["image"]
            ext = base.get("ext", "jpeg")
            digest = hashlib.sha256(data).hexdigest()
            if digest in seen_hash:
                continue
            fname = f"p{page_i:04d}_{img_index:03d}.{ext}"
            path = OUT_DIR / fname
            path.write_bytes(data)
            seen_hash[digest] = fname
            extracted += 1

    payload = {
        "generated_at": date.today().isoformat(),
        "source_pdf": PDF.name,
        "pages": len(doc),
        "unique_images_extracted": extracted,
        "note": "Filenames are page-based; map to ministry figure_ref in a later pass",
    }
    MANIFEST.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    doc.close()
    print(f"Extracted {extracted} unique images -> {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())