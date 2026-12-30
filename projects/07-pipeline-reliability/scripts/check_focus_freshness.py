#!/usr/bin/env python3
"""Check Focus survey freshness against the 14-day SLO and print JSON output.

Exits 0 when within the SLO window, 1 when breached.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import URL

SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from reliability.freshness import check_focus_freshness  # noqa: E402


def _parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-age-days", type=int, default=14)
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)
    url = URL.create(
        drivername="postgresql+psycopg",
        username=os.environ.get("POSTGRES_USER", "portfolio"),
        password=os.environ.get("POSTGRES_PASSWORD", "portfolio"),
        host=os.environ.get("POSTGRES_HOST", "localhost"),
        port=int(os.environ.get("POSTGRES_PORT", "5433")),
        database=os.environ.get("POSTGRES_DB", "olist"),
    )
    engine = create_engine(url)
    try:
        result = check_focus_freshness(engine, max_age_days=args.max_age_days)
    finally:
        engine.dispose()

    print(json.dumps(result, indent=2))
    return 1 if result["breached"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
