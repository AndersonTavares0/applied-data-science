#!/usr/bin/env python3
"""Collect the CVM DFP zips and the company registry, then load them into `raw`.

    uv run python tasks.py cvm
    uv run python projects/06-cvm-leverage/scripts/collect_and_load.py --no-load

The files land in `data/cvm/` (git-ignored; the data are ODbL, see the README).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "01-retail-analytics" / "src"))

from cvm.collect import CollectError, collect_all  # noqa: E402
from cvm.load import load_raw  # noqa: E402
from retail.config import get_settings  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-load", action="store_true", help="collect only, skip PostgreSQL")
    parser.add_argument("--no-collect", action="store_true", help="load existing files only")
    args = parser.parse_args()

    out_dir = get_settings().data_dir.parent / "cvm"
    try:
        if not args.no_collect:
            for name, size in collect_all(out_dir).items():
                print(f"  got   {name:<28}{size / 1e6:>9.1f} MB")
        if not args.no_load:
            for table, count in load_raw(out_dir).items():
                print(f"  load  raw.{table:<22}{count:>9,} rows")
    except (CollectError, FileNotFoundError, ValueError) as error:
        print(f"\n[FAILED] {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
