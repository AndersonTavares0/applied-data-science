#!/usr/bin/env python
"""Run the Project 06 test of decision 0011 and write the report artifact.

    uv run python projects/06-cvm-leverage/scripts/analyse.py INPUT.csv|json [OUT.json]

INPUT is the company-year table described in `cvm_leverage.estimate.COLUMNS`. OUT defaults
to `reports/cvm_leverage.json`. Only aggregates are written.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE / "src"))

import pandas as pd  # noqa: E402
from cvm_leverage.estimate import COLUMNS, analyse  # noqa: E402


def load(path: Path) -> pd.DataFrame:
    df = pd.read_json(path) if path.suffix == ".json" else pd.read_csv(path)
    missing = COLUMNS - set(df.columns)
    if missing:
        raise SystemExit(f"input is missing columns: {sorted(missing)}")
    return df


def main(argv: list[str]) -> None:
    if not 2 <= len(argv) <= 3:
        raise SystemExit(__doc__)
    out = Path(argv[2]) if len(argv) == 3 else HERE / "reports" / "cvm_leverage.json"
    report = analyse(load(Path(argv[1])))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {out}")


if __name__ == "__main__":
    main(sys.argv)
