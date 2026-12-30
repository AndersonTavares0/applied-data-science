#!/usr/bin/env python
"""Export the published aggregates the React site renders.

The website must build without PostgreSQL, so this script is the only thing
that touches the database and its output is committed. It reads the tested
marts plus the Project 02/03 report artifacts; it never queries raw tables and
it never invents a number.

    uv run python web/scripts/export_data.py
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC = REPO / "projects" / "01-retail-analytics" / "src"
sys.path.insert(0, str(SRC))

import pandas as pd  # noqa: E402
from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402
from sqlalchemy import text  # noqa: E402

OUT = REPO / "web" / "src" / "data"
P02 = REPO / "projects" / "02-late-delivery" / "reports"
P03 = REPO / "projects" / "03-voice-of-customer" / "reports"
P06 = REPO / "projects" / "06-cvm-leverage" / "reports"
P04 = REPO / "projects" / "04-route-or-period" / "reports"
P05 = REPO / "projects" / "05-focus-vs-naive" / "reports"
P07 = REPO / "projects" / "07-pipeline-reliability" / "reports"


def read(conn, sql: str) -> list[dict]:
    """Rows as JSON-safe primitives, with numpy scalars unwrapped."""
    frame = pd.read_sql(text(sql), conn)
    return json.loads(frame.to_json(orient="records", date_format="iso"))


def _serialize(payload: dict) -> str:
    return json.dumps(payload, ensure_ascii=False, indent=1) + "\n"


def write(name: str, payload: dict, *, check: bool = False) -> bool:
    """Write a JSON export, or compare it against the committed file when `check=True`.

    Returns True when the committed file matches (or was written), False on drift.
    """
    serialized = _serialize(payload)
    path = OUT / name
    rel = path.relative_to(REPO)
    if check:
        if not path.exists():
            print(f"missing {rel}")
            return False
        if path.read_text(encoding="utf-8") != serialized:
            print(f"drifted {rel}")
            return False
        print(f"ok {rel}")
        return True
    OUT.mkdir(parents=True, exist_ok=True)
    path.write_text(serialized, encoding="utf-8")
    print(f"wrote {rel}")
    return True


def p01(conn) -> dict:
    totals = read(
        conn,
        """
        select round(sum(order_value), 2) as revenue_brl,
               count(*) as orders,
               count(distinct customer_unique_id) as customers,
               round(avg(order_value), 2) as avg_order_value_brl,
               round(sum(freight_value), 2) as freight_brl,
               round(100.0 * sum(freight_value) / sum(order_value), 2) as freight_share_pct
        from analytics_marts.fct_orders
        """,
    )[0]
    delivery = read(
        conn,
        """
        select count(*) filter (where is_late) as late_orders,
               count(*) filter (where is_late is not null) as delivered_orders,
               round(100.0 * count(*) filter (where is_late)
                     / count(*) filter (where is_late is not null), 2) as late_pct,
               round(avg(review_score) filter (where is_late), 3) as late_review,
               round(avg(review_score) filter (where is_late = false), 3) as on_time_review
        from analytics_marts.fct_orders
        """,
    )[0]
    early = read(
        conn,
        """
        select round(avg(estimated_delivery_at::date - delivered_to_customer_at::date), 2)
               as avg_days_early
        from analytics_marts.fct_orders
        where delivered_to_customer_at is not null
        """,
    )[0]
    repeat = read(
        conn,
        """
        select count(*) as customers,
               count(*) filter (where frequency = 1) as one_order_customers,
               count(*) filter (where frequency > 1) as repeat_customers,
               round(100.0 * count(*) filter (where frequency = 1) / count(*), 2)
                   as one_order_pct,
               round(100.0 * count(*) filter (where frequency > 1) / count(*), 2)
                   as repeat_pct,
               round(sum(monetary), 2) as revenue_brl,
               round(sum(monetary) filter (where frequency = 1), 2) as one_order_revenue_brl,
               round(100.0 * sum(monetary) filter (where frequency = 1) / sum(monetary), 1)
                   as one_order_revenue_pct
        from analytics_marts.mart_rfm
        """,
    )[0]
    return {
        "totals": totals,
        "deliverySummary": {**delivery, **early},
        "repeatSummary": repeat,
        "revenueMonthly": read(
            conn,
            """
            select month, orders, active_customers, round(revenue_brl, 2) as revenue_brl,
                   round(freight_brl, 2) as freight_brl,
                   round(avg_order_value_brl, 2) as avg_order_value_brl
            from analytics_marts.mart_revenue_monthly order by month
            """,
        ),
        "categories": read(
            conn,
            """
            select category, orders, items, round(revenue_brl, 2) as revenue_brl,
                   round(avg_item_price_brl, 2) as avg_item_price_brl
            from analytics_marts.mart_category_revenue order by revenue_brl desc
            """,
        ),
        "deliveryBuckets": read(
            conn,
            """
            select delivery_bucket, bucket_order, orders, pct_of_orders,
                   reviewed_orders, avg_review_score, pct_review_score_le2,
                   avg_delivery_days
            from analytics_marts.mart_delivery_performance order by bucket_order
            """,
        ),
        "states": read(
            conn,
            """
            select customer_state, delivered_orders, late_orders, late_pct,
                   avg_delivery_days, avg_review_score
            from analytics_marts.mart_late_delivery_by_state
            where delivered_orders >= 1000 order by late_pct desc
            """,
        ),
        "lanes": read(
            conn,
            """
            select lane, seller_state, customer_state, is_intrastate,
                   delivered_orders, late_orders, late_pct, avg_handling_days,
                   avg_transit_days, avg_delivery_days, p50_delivery_days,
                   p90_delivery_days, promised_days, avg_days_late_when_late,
                   orders_over_2w_late, late_pct_if_promise_plus3,
                   late_pct_if_promise_plus7
            from analytics_marts.mart_late_delivery_by_lane
            where delivered_orders >= 250 order by late_pct desc
            """,
        ),
        "cohort": read(
            conn,
            """
            select month_offset, count(distinct cohort_month) as cohorts,
                   sum(cohort_customers) as eligible_customers,
                   sum(active_customers) as active_customers,
                   round(100.0 * sum(active_customers) / sum(cohort_customers), 2)
                       as retention_pct
            from analytics_marts.mart_cohort_retention
            group by month_offset order by month_offset
            """,
        ),
        "repeatDistribution": read(
            conn,
            """
            select frequency, count(*) as customers
            from analytics_marts.mart_rfm group by frequency order by frequency
            """,
        ),
        "rfm": read(
            conn,
            """
            select rfm_segment, count(*) as customers,
                   round(100.0 * count(*) / sum(count(*)) over (), 2) as share_pct,
                   round(avg(monetary), 2) as avg_spend_brl,
                   round(avg(recency_days), 0) as avg_recency_days
            from analytics_marts.mart_rfm group by rfm_segment order by customers desc
            """,
        ),
        "orderStatus": read(
            conn,
            """
            select order_status, count(*) as orders, round(sum(order_value), 2) as revenue_brl,
                   round(100.0 * sum(order_value)
                         / (select sum(order_value) from analytics_marts.fct_orders), 2)
                       as share_pct
            from analytics_marts.fct_orders group by order_status order by revenue_brl desc
            """,
        ),
    }


def p02() -> dict:
    metrics = json.loads((P02 / "model_metrics.json").read_text(encoding="utf-8"))
    with (P02 / "feature_importance.csv").open(encoding="utf-8") as handle:
        importance = [
            {"feature": row["feature"], "importance": float(row["importance"])}
            for row in csv.DictReader(handle)
        ]
    return {**metrics, "importance": importance}


def p03() -> dict:
    scope = json.loads((P03 / "review_scope.json").read_text(encoding="utf-8"))
    csvs = {}
    for name in (
        "topic_prevalence",
        "topic_groups",
        "topic_groups_k4",
        "topic_selection",
        "topic_terms",
    ):
        frame = pd.read_csv(P03 / f"{name}.csv")
        csvs[name] = json.loads(frame.to_json(orient="records"))
    return {**scope, "tables": csvs}


def p04() -> dict:
    return json.loads((P04 / "route_vs_period.json").read_text(encoding="utf-8"))


_ORIGINS = ("jan", "apr", "jul", "oct")
_VERDICT = {
    "Focus is better": "focus_better",
    "no evidence of a difference": "no_evidence_of_difference",
    "Focus is worse": "focus_worse",
}


def p05(conn) -> dict:
    """The scorecard artifact, reshaped for the page, plus per-year errors from the mart."""
    report = json.loads((P05 / "focus_scorecard.json").read_text(encoding="utf-8"))
    cells = report["headline"]["cells"]

    def cell(origin: str, bench: str) -> dict:
        return next(c for c in cells if c["origin"] == origin and c["benchmark"] == bench)

    origins = []
    for o in _ORIGINS:
        a, b = cell(o, "bench_last12m"), cell(o, "bench_prev_year")
        origins.append(
            {
                "origin": o,
                "focus_rmse": a["focus"]["rmse"],
                "bench_last12m_rmse": a["bench"]["rmse"],
                "bench_prev_year_rmse": b["bench"]["rmse"],
                "rel_rmse_last12m": a["relative_rmse"],
                "rel_rmse_prev_year": b["relative_rmse"],
                "holm_p_last12m": a["holm_p"],
                "holm_p_prev_year": b["holm_p"],
                "verdict_last12m": _VERDICT[a["verdict"]],
                "verdict_prev_year": _VERDICT[b["verdict"]],
            }
        )
    sensitivities = []
    for name, sens in report["sensitivities"].items():
        sc = sens["cells"]
        low = min(sc, key=lambda c: c["holm_p"])
        sensitivities.append(
            {
                "name": name,
                # Count the effective sample for this scenario, not configured
                # target years that may have no observed forecasts.
                "n_years": sc[0]["test"]["n"],
                "cells_better": sum(c["verdict"] == "Focus is better" for c in sc),
                "cells_worse": sum(c["verdict"] == "Focus is worse" for c in sc),
                "rel_rmse_min": min(c["relative_rmse"] for c in sc),
                "rel_rmse_max": max(c["relative_rmse"] for c in sc),
                "min_holm_p": low["holm_p"],
                "min_holm_origin": low["origin"],
                "min_holm_benchmark": low["benchmark"],
            }
        )
    errors = read(
        conn,
        """
        select target_year,
               case origin_month
                 when 1 then 'jan' when 4 then 'apr' when 7 then 'jul' else 'oct'
               end as origin,
               round(focus_error, 4) as error
        from analytics_marts.fct_ipca_forecast_vs_actual
        where base_calculo = 0 and in_headline_window and focus_error is not null
        order by target_year, origin_month
        """,
    )
    return {"origins": origins, "errors": errors, "sensitivities": sensitivities}


_COVERAGE_KEYS = (
    "n_high",
    "n_low",
    "median_high",
    "median_low",
    "difference",
    "ci_low",
    "ci_high",
    "p_value",
)


def p06() -> dict:
    """The CVM leverage artifact, reshaped for the page. File only: no database needed."""
    report = json.loads((P06 / "cvm_leverage.json").read_text(encoding="utf-8"))
    steps = report["attrition"]["steps"]
    head = report["headline"]
    scenarios = [
        {
            "name": "headline",
            "panel_companies": report["panel_companies"],
            **{k: head[k] for k in _COVERAGE_KEYS},
            "verdict": head["verdict"],
        }
    ]
    for name, sens in report["sensitivities"].items():
        scenarios.append(
            {
                "name": name,
                "panel_companies": sens["panel_companies"],
                **{k: sens[k] for k in _COVERAGE_KEYS},
                "verdict": sens["verdict"],
            }
        )
    placebo = report["placebo"]
    scenarios.append(
        {
            "name": "placebo",
            "panel_companies": None,
            **{k: placebo[k] for k in _COVERAGE_KEYS},
            "verdict": "not significant" if not placebo["significant"] else "significant",
        }
    )
    return {
        "start_year": report["start_year"],
        "end_year": report["end_year"],
        "panel_companies": report["panel_companies"],
        "attrition": {
            "non_financial_with_filing": steps["non_financial_with_filing"],
            "both_years_present": steps["both_years_present"],
            "coverage_defined_both_years": steps["coverage_defined_both_years"],
            "left_panel": steps["non_financial_with_filing"] - steps["coverage_defined_both_years"],
            "missing_filing": steps["non_financial_with_filing"] - steps["both_years_present"],
            "undefined_coverage": steps["both_years_present"]
            - steps["coverage_defined_both_years"],
        },
        "n_middle_unused": head["n_middle_unused"],
        "scenarios": scenarios,
    }


_P07_STAGES = (
    "deps_install",
    "lint",
    "pytest",
    "offline_contract",
    "dbt_ci",
    "backup_verify",
    "fingerprint",
)
_P07_SCENARIOS = (
    "S1_backup_integrity",
    "S2_fixture_schema",
    "S3_freshness_slo",
)


def p07() -> dict:
    """Pipeline reliability study summary, reshaped for the page. File only: no DB needed."""
    report = json.loads((P07 / "reliability_summary.json").read_text(encoding="utf-8"))
    rq1 = report["rq1"]
    rebuild = rq1["rebuild_seconds"]
    first_trial = rq1["trials"][0]

    stages = []
    for stage in _P07_STAGES:
        s = rq1["stage_seconds"][stage]
        stages.append(
            {
                "stage": stage,
                "median_s": s["median"],
                "min_s": s["min"],
                "max_s": s["max"],
                "iqr_s": s["iqr"],
            }
        )

    trials = [
        {
            "trial_id": t["trial_id"],
            "rebuild_seconds": t["rebuild_seconds"],
            "rebuild_success": t["rebuild_success"],
            "os": t["environment"]["os"],
        }
        for t in rq1["trials"]
    ]

    rq2 = []
    for scenario in _P07_SCENARIOS:
        sc = report["rq2"][scenario]
        det = sc["detection_seconds"]
        rec = sc["recovery_seconds"]
        rq2.append(
            {
                "scenario": scenario,
                "n_valid": sc["valid_trials"],
                "n_detected": sc["detected_count"],
                "detection_ci_low": sc["detection_ci95"][0],
                "detection_ci_high": sc["detection_ci95"][1],
                "detection_median_s": det["median"],
                "detection_min_s": det["min"],
                "detection_max_s": det["max"],
                "n_recovered": sc["recovered_count"],
                "recovery_ci_low": sc["recovery_ci95"][0],
                "recovery_ci_high": sc["recovery_ci95"][1],
                "recovery_median_s": rec["median"],
                "recovery_min_s": rec["min"],
                "recovery_max_s": rec["max"],
            }
        )

    return {
        "protocol_version": report["protocol_version"],
        "run_id": first_trial["run_id"],
        "commit_sha": first_trial["commit_sha"],
        "rq1": {
            "n_valid": rq1["valid_trials"],
            "n_invalid": rq1["invalid_trials"],
            "n_success": rq1["rebuild_success_count"],
            "success_rate": rq1["rebuild_success_rate"],
            "ci_low": rq1["rebuild_success_ci95"][0],
            "ci_high": rq1["rebuild_success_ci95"][1],
            "rebuild_median_s": rebuild["median"],
            "rebuild_q25_s": rebuild["q25"],
            "rebuild_q75_s": rebuild["q75"],
            "rebuild_iqr_s": rebuild["iqr"],
            "rebuild_min_s": rebuild["min"],
            "rebuild_max_s": rebuild["max"],
            "fingerprint_unique_count": rq1["fingerprint_unique_count"],
            "artifact_fingerprint": rq1["unique_fingerprints"][0],
            "stages": stages,
            "trials": trials,
        },
        "rq2": rq2,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Export published aggregates for the React site.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify committed web/src/data/*.json match fresh output without writing.",
    )
    parser.add_argument(
        "--offline",
        action="store_true",
        help="Only export/check artifact-backed files (p02, p03, p04, p06, p07); skip PostgreSQL.",
    )
    parser.add_argument(
        "--project",
        action="append",
        choices=("p05", "p06", "p07"),
        dest="projects",
        help="Export/check only the named project export (repeatable).",
    )
    args = parser.parse_args(argv)

    ok = True
    if args.projects:
        for project in args.projects:
            if project == "p05":
                settings = get_settings()
                engine = build_engine(settings)
                with engine.connect() as conn:
                    ok = write("p05.json", p05(conn), check=args.check) and ok
            elif project == "p06":
                ok = write("p06.json", p06(), check=args.check) and ok
            else:
                ok = write("p07.json", p07(), check=args.check) and ok
        return 0 if ok else 1

    if not args.offline:
        settings = get_settings()
        engine = build_engine(settings)
        with engine.connect() as conn:
            ok = write("p01.json", p01(conn), check=args.check) and ok
            ok = write("p05.json", p05(conn), check=args.check) and ok

    for name, builder in (
        ("p02.json", p02),
        ("p03.json", p03),
        ("p04.json", p04),
        ("p06.json", p06),
        ("p07.json", p07),
    ):
        ok = write(name, builder(), check=args.check) and ok

    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
