#!/usr/bin/env python
"""Score Focus against the two naive benchmarks and write the report artifact.

    uv run python projects/05-focus-vs-naive/scripts/score.py INPUT.csv|json [OUT.json]

INPUT columns are documented in `focus_score.score`. OUT defaults to
`reports/focus_scorecard.json`. Only aggregates are written.

Not implemented: the "release dates approximated for every year" sensitivity of
decision 0010, which needs the benchmark recomputed upstream, in the mart.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE / "src"))

import pandas as pd  # noqa: E402
from focus_score.score import scorecard, sensitivities  # noqa: E402

COLUMNS = {
    "target_year",
    "origin",
    "focus_forecast",
    "bench_last12m",
    "bench_prev_year",
    "realised",
    "base_calculo",
}


def load(path: Path) -> pd.DataFrame:
    df = pd.read_json(path) if path.suffix == ".json" else pd.read_csv(path)
    missing = COLUMNS - set(df.columns)
    if missing:
        raise SystemExit(f"input is missing columns: {sorted(missing)}")
    return df


def main(argv: list[str]) -> None:
    if not 2 <= len(argv) <= 3:
        raise SystemExit(__doc__)
    out = Path(argv[2]) if len(argv) == 3 else HERE / "reports" / "focus_scorecard.json"
    df = load(Path(argv[1]))
    report = {"headline": scorecard(df), "sensitivities": sensitivities(df)}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2))
    print(f"wrote {out}")


if __name__ == "__main__":
    main(sys.argv)
