#!/usr/bin/env python
"""Run the Project 04 analysis on the tested mart and write the report artifact.

    uv run python tasks.py dbt-build   # builds mart_seller_route_quarter first
    uv run python projects/04-route-or-period/scripts/analyse.py

Writes `reports/route_vs_period.json`, the file the site export reads. Only
aggregates are written; no order or seller identifiers leave the database.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
REPO = HERE.parents[1]
sys.path.insert(0, str(HERE / "src"))
sys.path.insert(0, str(REPO / "projects" / "01-retail-analytics" / "src"))

import pandas as pd  # noqa: E402
from retail.io import build_engine  # noqa: E402
from route_period.estimate import (  # noqa: E402
    in_window,
    late_share_by_quarter,
    period_split,
    within_seller_gap,
)
from sqlalchemy import text  # noqa: E402

ORIGIN = "SP"
DESTINATIONS = ["SP", "RJ", "MG", "RS", "PR", "SC", "BA"]
# Chosen AFTER reading the quarterly series, so the split is descriptive.
EPISODE = ("2017-10-01", "2018-01-01")
REFERENCE_START = "2017-01-01"  # 2016 has too few orders to give a rate
MIN_ORDERS = 10


def main() -> int:
    engine = build_engine()
    with engine.connect() as conn:
        frame = pd.read_sql(text("select * from analytics_marts.mart_seller_route_quarter"), conn)

    inside = in_window(frame, *EPISODE)
    outside = frame.drop(inside.index)
    outside = in_window(outside, REFERENCE_START, "2099-01-01")

    report = {
        "origin": ORIGIN,
        "episode": list(EPISODE),
        "reference_start": REFERENCE_START,
        "min_orders": MIN_ORDERS,
        "episode_is_post_hoc": True,
        "overall": within_seller_gap(frame, "RJ", "SP", ORIGIN, MIN_ORDERS),
        "in_episode": within_seller_gap(inside, "RJ", "SP", ORIGIN, MIN_ORDERS),
        "outside_episode": within_seller_gap(outside, "RJ", "SP", ORIGIN, MIN_ORDERS),
        "quarterly": late_share_by_quarter(frame, ["SP", "RJ"], ORIGIN)
        .assign(
            purchase_quarter=lambda d: pd.to_datetime(d["purchase_quarter"]).dt.strftime("%Y-%m-%d")
        )
        .to_dict(orient="records"),
        "destinations": period_split(frame, DESTINATIONS, EPISODE, REFERENCE_START, ORIGIN).to_dict(
            orient="records"
        ),
    }
    out = HERE / "reports" / "route_vs_period.json"
    out.write_text(json.dumps(report, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {out.relative_to(REPO)}")
    for key in ("overall", "in_episode", "outside_episode"):
        print(key, report[key])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
