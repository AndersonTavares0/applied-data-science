#!/usr/bin/env python3
"""Collect BCB Pix open data (`Pix_DadosAbertos`) and load into PostgreSQL `raw`.

    uv run python projects/08-pix-descriptive/scripts/collect_and_load.py --start-ym 202011
    uv run python projects/08-pix-descriptive/scripts/collect_and_load.py \\
        --months 202401,202402 --no-load

The raw JSON lands in `data/pix/` (git-ignored; ODbL 1.0, see the README).
"""

from __future__ import annotations

import argparse
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "01-retail-analytics" / "src"))

from pix.collect import CollectError, collect_all, month_range  # noqa: E402
from pix.load import load_raw, read_frames  # noqa: E402
from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402


def _previous_calendar_ym(today: date | None = None) -> int:
    ref = today or date.today()
    if ref.month == 1:
        return (ref.year - 1) * 100 + 12
    return ref.year * 100 + (ref.month - 1)


def _parse_months(args: argparse.Namespace) -> list[int]:
    if args.months:
        return [int(part.strip()) for part in args.months.split(",") if part.strip()]
    return month_range(args.start_ym, args.end_ym)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--start-ym",
        type=int,
        default=202011,
        help="First AnoMes to collect (inclusive, default: 202011)",
    )
    parser.add_argument(
        "--end-ym",
        type=int,
        default=_previous_calendar_ym(),
        help="Last AnoMes to collect (inclusive, default: previous calendar month)",
    )
    parser.add_argument(
        "--months",
        type=str,
        default=None,
        help="Optional comma-separated YYYYMM list overriding --start-ym/--end-ym",
    )
    parser.add_argument("--no-load", action="store_true", help="collect only, skip PostgreSQL")
    parser.add_argument("--no-collect", action="store_true", help="load existing JSON only")
    args = parser.parse_args(argv)

    out_dir = get_settings().data_dir.parent / "pix"
    try:
        if not args.no_collect:
            months = _parse_months(args)
            written = collect_all(out_dir, months=months)
            for name, path in written.items():
                print(f"  got   {name:<20}{path}")
        if not args.no_load:
            frames = read_frames(out_dir)
            loaded = load_raw(build_engine(get_settings()), frames)
            for table, count in loaded.items():
                print(f"  load  raw.{table:<20}{count:>9,} rows")
    except (CollectError, FileNotFoundError, ValueError) as error:
        print(f"\n[FAILED] {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
