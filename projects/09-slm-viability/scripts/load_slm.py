#!/usr/bin/env python3
"""Load SHA-256-verified SLM snapshots into PostgreSQL `raw.slm_*` as TEXT.

Usage:
    .venv/bin/python projects/09-slm-viability/scripts/load_slm.py
    uv run python tasks.py slm-load
    uv run python tasks.py slm-dbt-ci   # CI: load + dbt build --select stg_slm_*+
    uv run python tasks.py dbt-build    # local: build all models incl. SLM
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

SLM_SRC = Path(__file__).resolve().parents[1] / "src"
RETAIL_SRC = Path(__file__).resolve().parents[2] / "01-retail-analytics" / "src"
for path in (SLM_SRC, RETAIL_SRC):
    if str(path) not in sys.path:
        sys.path.insert(0, str(path))

from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402
from slm_viability.ingest import DEFAULT_SNAPSHOT_DIR  # noqa: E402
from slm_viability.load import load_raw, to_frames  # noqa: E402


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--snapshot-dir",
        type=Path,
        default=DEFAULT_SNAPSHOT_DIR,
        help="Directory containing pinned SLM JSON snapshots.",
    )
    parser.add_argument("--schema", default="raw", help="Target PostgreSQL schema (default: raw).")
    args = parser.parse_args(argv)

    frames = to_frames(args.snapshot_dir)
    loaded = load_raw(build_engine(get_settings()), frames, schema=args.schema)
    print(f"\nLoaded {len(loaded)} SLM table(s) into schema '{args.schema}':")
    for table, count in loaded.items():
        print(f"  {args.schema}.{table:<24}{count:>8,} rows")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
