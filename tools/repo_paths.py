"""Repository root and Python package path helpers."""

from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
LISTATO_PARSER = REPO_ROOT / "packages" / "listato-parser"


def ensure_listato_parser_on_path() -> Path:
    path = str(LISTATO_PARSER)
    if path not in sys.path:
        sys.path.insert(0, path)
    return REPO_ROOT