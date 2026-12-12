#!/usr/bin/env python3
"""Collect Focus, SGS 433 and the IBGE calendar, then load them into `raw`.

    uv run python tasks.py focus
    uv run python projects/05-focus-vs-naive/scripts/collect_and_load.py --no-load

The JSON lands in `data/focus/` (git-ignored; the data are ODbL, see the README).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "01-retail-analytics" / "src"))

from focus.collect import CollectError, collect_all  # noqa: E402
from focus.load import load_raw  # noqa: E402
from retail.config import get_settings  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-load", action="store_true", help="collect only, skip PostgreSQL")
    parser.add_argument("--no-collect", action="store_true", help="load existing JSON only")
    args = parser.parse_args()

    out_dir = get_settings().data_dir.parent / "focus"
    try:
        if not args.no_collect:
            for name, count in collect_all(out_dir).items():
                print(f"  got   {name:<22}{count:>9,} rows")
        if not args.no_load:
            for table, count in load_raw(out_dir).items():
                print(f"  load  raw.{table:<22}{count:>9,} rows")
    except (CollectError, FileNotFoundError, ValueError) as error:
        print(f"\n[FAILED] {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
