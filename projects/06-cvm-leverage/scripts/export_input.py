#!/usr/bin/env python
"""Export the tested CVM mart in the input contract of `analyse.py`.

    uv run python projects/06-cvm-leverage/scripts/export_input.py OUT.json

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
select cd_cvm,
       company_name,
       fiscal_year,
       statement_scope,
       sector,
       is_financial_or_holding,
       leverage,
       interest_coverage,
       ebit,
       financial_expenses
from analytics_marts.fct_company_year
order by cd_cvm, fiscal_year, statement_scope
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
