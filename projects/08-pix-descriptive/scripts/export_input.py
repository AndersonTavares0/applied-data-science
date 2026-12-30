#!/usr/bin/env python3
"""Export tested Pix dbt marts into the JSON input contract of `analyze.py`.

    uv run python projects/08-pix-descriptive/scripts/export_input.py \\
        --out data/pix/mart_export.json

The output is an ephemeral aggregate export from PostgreSQL and is not committed
to git.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import pandas as pd
from sqlalchemy import text

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "projects" / "01-retail-analytics" / "src"))

from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402

QUERIES: dict[str, str] = {
    "monthly_flows": "SELECT * FROM analytics_marts.mart_pix_monthly_flows ORDER BY anomes",
    "municipality_concentration": (
        "SELECT * FROM analytics_marts.mart_pix_municipality_concentration "
        "ORDER BY anomes, municipio_ibge"
    ),
    "reconciliation": "SELECT * FROM analytics_marts.mart_pix_reconciliation ORDER BY anomes",
}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True, help="Output JSON path")
    args = parser.parse_args(argv)

    payload: dict[str, list[dict]] = {}
    with build_engine(get_settings()).connect() as conn:
        for key, sql in QUERIES.items():
            frame = pd.read_sql(text(sql), conn)
            payload[key] = json.loads(frame.to_json(orient="records"))

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    counts = ", ".join(f"{k}={len(v)}" for k, v in payload.items())
    print(f"wrote {args.out} ({counts})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
