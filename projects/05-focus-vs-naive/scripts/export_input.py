#!/usr/bin/env python
"""Export the tested Focus mart in the input contract of `score.py`.

    uv run python projects/05-focus-vs-naive/scripts/export_input.py OUT.json

The output is a derived aggregate table from the public ODbL sources; it is an
ephemeral workflow artifact and is not committed to git.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd
from sqlalchemy import text

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "projects" / "01-retail-analytics" / "src"))

from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402

SQL = """
select target_year,
       case origin_month
         when 1 then 'jan' when 4 then 'apr' when 7 then 'jul' else 'oct'
       end as origin,
       focus_median_pct as focus_forecast,
       bench_last12m_pct as bench_last12m,
       bench_prev_year_pct as bench_prev_year,
       bench_last12m_approx_pct as bench_last12m_approx,
       bench_prev_year_approx_pct as bench_prev_year_approx,
       realised_pct as realised,
       base_calculo
from analytics_marts.fct_ipca_forecast_vs_actual
order by target_year, origin_month, base_calculo
"""


def main(argv: list[str]) -> None:
    if len(argv) != 2:
        raise SystemExit(__doc__)
    with build_engine(get_settings()).connect() as conn:
        frame = pd.read_sql(text(SQL), conn)
    rows = json.loads(frame.to_json(orient="records"))
    out = Path(argv[1])
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rows, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {out} ({len(rows)} rows)")


if __name__ == "__main__":
    main(sys.argv)
