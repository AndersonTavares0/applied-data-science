#!/usr/bin/env python3
"""Compute the deterministic artifact fingerprint for analytics_marts + web/src/data."""

from __future__ import annotations

import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from reliability.fingerprint import compute_marts_fingerprint  # noqa: E402
from reliability.harness import _make_engine, load_db_config  # noqa: E402


def main() -> int:
    config = load_db_config()
    engine = _make_engine(config, config.database)
    try:
        info = compute_marts_fingerprint(engine, REPO_ROOT / "web" / "src" / "data")
    finally:
        engine.dispose()
    print(json.dumps(info))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
