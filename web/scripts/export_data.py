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
P09 = REPO / "projects" / "09-slm-viability" / "reports"

# Fewest delivered orders a state or lane needs to be published. Constants so the CI
# export check can lower them: its fixture has eight orders.
MIN_STATE_ORDERS = 1000
MIN_LANE_ORDERS = 250


def read(conn, sql: str) -> list[dict]:
    """Rows as JSON-safe primitives, with numpy scalars unwrapped."""
    frame = pd.read_sql(text(sql), conn)
    return json.loads(frame.to_json(orient="records", date_format="iso"))


def _serialize(payload: dict) -> str:
    return json.dumps(payload, ensure_ascii=False, indent=1) + "\n"


def write(name: str, payload: dict, *, check: bool = False, out_dir: Path | None = None) -> bool:
    """Write a JSON export, or compare it against the committed file when `check=True`.

    Returns True when the committed file matches (or was written), False on drift.
    """
    serialized = _serialize(payload)
    path = (out_dir or OUT) / name
    rel = path.relative_to(REPO) if path.is_relative_to(REPO) else path
    if check:
        if not path.exists():
            print(f"missing {rel}")
            return False
        if path.read_text(encoding="utf-8") != serialized:
            print(f"drifted {rel}")
            return False
        print(f"ok {rel}")
        return True
    path.parent.mkdir(parents=True, exist_ok=True)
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
            f"""
            select customer_state, delivered_orders, late_orders, late_pct,
                   avg_delivery_days, avg_review_score
            from analytics_marts.mart_late_delivery_by_state
            where delivered_orders >= {MIN_STATE_ORDERS} order by late_pct desc
            """,
        ),
        "lanes": read(
            conn,
            f"""
            select lane, seller_state, customer_state, is_intrastate,
                   delivered_orders, late_orders, late_pct, avg_handling_days,
                   avg_transit_days, avg_delivery_days, p50_delivery_days,
                   p90_delivery_days, promised_days, avg_days_late_when_late,
                   orders_over_2w_late, late_pct_if_promise_plus3,
                   late_pct_if_promise_plus7
            from analytics_marts.mart_late_delivery_by_lane
            where delivered_orders >= {MIN_LANE_ORDERS} order by late_pct desc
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
            "group_high_label": placebo.get("placebo_group_high", "A-M"),
            "group_low_label": placebo.get("placebo_group_low", "N-Z"),
            "n_excluded_non_letter": placebo.get("n_excluded_non_letter", 0),
            "excluded_non_letter_names": placebo.get("excluded_non_letter_names", []),
        }
    )
    stages = (
        "non_financial_with_filing",
        "both_years_present",
        "coverage_defined_both_years",
        "leverage_defined_panel",
    )
    by_group = {
        group: {stage: report["attrition"]["by_group"][group][stage] for stage in stages}
        for group in ("low", "middle", "high", "no_baseline_leverage")
    }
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
            "by_group": by_group,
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


def p09() -> dict:
    """Edge SLM viability & risk decision study, reshaped for the page. File only: no DB needed."""
    report = json.loads((P09 / "slm_viability.json").read_text(encoding="utf-8"))
    prov = report["provenance"]
    pareto = report["pareto"]
    capacity = report["capacity"]
    tco = report["tco"]
    ml = report["predictive_ml"]
    inventory = report["evidence_inventory"]

    knee_id = pareto["knee_model_id"]
    knee_cap = next(m for m in capacity["models"] if m["model_id"] == knee_id)

    models = [
        {
            "model_id": m["model_id"],
            "name": m["name"],
            "parameters_b": m["parameters_b"],
            "quantization": m["quantization"],
            "vram_peak_mib": m["vram_peak_mib"],
            "vram_headroom_mib": m["vram_headroom_mib"],
            "generation_tok_s": m["generation_tok_s"],
            "effective_pt_words_s": m["effective_pt_words_s"],
            "pt_br_fertility": m["pt_br_fertility"],
            "pt_br_token_tax_pct": m["pt_br_token_tax_pct"],
            "ttft_ms": m["ttft_ms"],
            "composite_quality": m["composite_quality"],
            "is_within_safe_ceiling": m["is_within_safe_ceiling"],
            "is_pareto_optimal": m["is_pareto_optimal"],
            "pareto_rank": m["pareto_rank"],
        }
        for m in pareto["models"]
    ]

    vs = tco["varejosul_ops_21_75m"]
    vs_cloud = vs["cloud_apis_usd"]
    varejosul_ops = {
        "tickets_per_month": capacity["workload"]["tickets_per_month"],
        "volume_m_tokens": vs["volume_m_tokens"],
        "local_edge_0h_usd": vs["local_edge_0h_usd"],
        "local_edge_4h_usd": vs["local_edge_4h_usd"],
        "cascade_2tier_4h_usd": vs["cascade_2tier_4h_usd"],
        "gemini_flash_lite_usd": vs_cloud["gemini-2.5-flash-lite"],
        "claude_haiku_55_usd": vs_cloud["claude-haiku-5-5"],
        "gpt_4o_mini_usd": vs_cloud["gpt-4o-mini"],
        "gpt_54_mini_usd": vs_cloud["gpt-5.4-mini"],
        "daemon_ceiling_m_tokens": knee_cap["monthly_tokens_m_daemon_70pct"],
        "business_ceiling_m_tokens": knee_cap["monthly_tokens_m_business_70pct"],
        "edge_utilization": vs.get("edge_utilization"),
    }

    mc = tco["monte_carlo"]
    mc_by_vol = {row["volume_m_tokens"]: row for row in mc["by_volume"]}
    tco_curve = []
    for row in tco["deterministic_curve"]:
        vol = row["volume_m_tokens"]
        mc_row = mc_by_vol[vol]
        cloud = row["cloud_apis_usd"]
        tco_curve.append(
            {
                "volume_m_tokens": vol,
                "local_edge_0h_usd": row["local_edge_0h_usd"],
                "local_edge_4h_usd": row["local_edge_4h_usd"],
                "local_mc_p10_usd": mc_row["local_edge_p10_usd"],
                "local_mc_p50_usd": mc_row["local_edge_p50_usd"],
                "local_mc_p90_usd": mc_row["local_edge_p90_usd"],
                "gemini_flash_lite_usd": cloud["gemini-2.5-flash-lite"],
                "claude_haiku_55_usd": cloud["claude-haiku-5-5"],
                "gpt_4o_mini_usd": cloud["gpt-4o-mini"],
                "gpt_54_mini_usd": cloud["gpt-5.4-mini"],
                "cascade_2tier_0h_usd": row["cascade_2tier_0h_usd"],
                "cascade_2tier_4h_usd": row["cascade_2tier_4h_usd"],
                "edge_nodes": row["edge_nodes"],
                "cascade_nodes": row["cascade_nodes"],
                "edge_utilization": row.get("edge_utilization"),
            }
        )

    be = tco["breakeven_m_tokens"]
    breakeven_m_tokens = {
        "gemini_0h": be["gemini-2.5-flash-lite"]["breakeven_m_0h_ops"],
        "gemini_4h": be["gemini-2.5-flash-lite"]["breakeven_m_4h_ops"],
        "claude_0h": be["claude-haiku-5-5"]["breakeven_m_0h_ops"],
        "claude_4h": be["claude-haiku-5-5"]["breakeven_m_4h_ops"],
        "gpt4o_mini_0h": be["gpt-4o-mini"]["breakeven_m_0h_ops"],
        "gpt4o_mini_4h": be["gpt-4o-mini"]["breakeven_m_4h_ops"],
        "gpt54_mini_0h": be["gpt-5.4-mini"]["breakeven_m_0h_ops"],
        "gpt54_mini_4h": be["gpt-5.4-mini"]["breakeven_m_4h_ops"],
    }
    breakeven_multi_node_estimates = {
        model_key: {
            "scope": row["multi_node_estimate_scope"],
            "estimate_0h_ops_m": row["multi_node_estimate_0h_ops_m"],
            "estimate_4h_ops_m": row["multi_node_estimate_4h_ops_m"],
        }
        for model_key, row in be.items()
    }

    mc_q = mc["local_edge_overall_quantiles_usd"]
    mc_cp = mc["p_edge_wins_checkpoints"]
    monte_carlo = {
        "n_simulations": mc["n_simulations"],
        "seed": mc["seed"],
        "p10_usd": mc_q["p10"],
        "p50_usd": mc_q["p50"],
        "p90_usd": mc_q["p90"],
        "p_edge_wins_21_75m_gemini": mc_cp["21.75"]["gemini-2.5-flash-lite"],
        "p_edge_wins_21_75m_gpt4o_mini": mc_cp["21.75"]["gpt-4o-mini"],
        "p_edge_wins_100m_gpt4o_mini": mc_cp["100.0"]["gpt-4o-mini"],
        "p_edge_wins_250m_gpt4o_mini": mc_cp["250.0"]["gpt-4o-mini"],
        "p_edge_wins_100m_gpt54_mini": mc_cp["100.0"]["gpt-5.4-mini"],
        "p_edge_wins_250m_gpt54_mini": mc_cp["250.0"]["gpt-5.4-mini"],
        "utilization_basis": mc.get("utilization_basis"),
    }

    vram_loo = ml["vram_peak_mib_loo"]
    vram_logo = ml["vram_peak_mib_logo"]
    decode_loo = ml["generation_tok_s_log_loo"]
    decode_logo = ml["generation_tok_s_log_logo"]
    predictive_ml = {
        "vram_r2": vram_loo["ridge_oof"]["r2"],
        "vram_mae_mib": round(vram_loo["ridge_oof"]["mae"], 2),
        "vram_logo_r2": vram_logo["ridge_oof"]["r2"],
        "vram_logo_mae_mib": round(vram_logo["ridge_oof"]["mae"], 2),
        "vram_delta_oom_mib": ml["recommended_delta_oom_mib"],
        "vram_delta_oom_q95_mib": vram_loo["delta_oom_mib_q95"],
        "decode_r2": decode_loo["ridge_oof"]["r2"],
        "decode_mae_tok_s": round(decode_loo["ridge_oof"]["mae"], 2),
        "decode_logo_r2": decode_logo["ridge_oof"]["r2"],
        "decode_logo_mae_tok_s": round(decode_logo["ridge_oof"]["mae"], 2),
        "n_models": vram_loo["n_samples"],
        "n_sweeps": ml["n_sweeps"],
        "constant_model_features": ml["constant_model_features"],
        "varying_model_features": ml["varying_model_features"],
        "estimator_qualification": ml["estimator_qualification"],
        "small_sample_caveat": ml["small_sample_caveat"],
        "vram_bootstrap_ci95": vram_loo["ridge_oof"].get("bootstrap_ci95"),
        "decode_bootstrap_ci95": decode_loo["ridge_oof"].get("bootstrap_ci95"),
    }

    empirical = inventory["empirical_benchmark_trials"]
    empirical_compact = {
        "label": empirical["label"],
        "source_file": empirical["source_file"],
        "source_sha256": empirical["source_sha256"],
        "n_trials_per_model": empirical["n_trials_per_model"],
        "description": empirical["description"],
        "caveats": empirical["caveats"],
        "primary_vs_empirical_vram": empirical["primary_vs_empirical_vram"],
        "models": {
            model_id: {
                "empirical_model_id": row["empirical_model_id"],
                "n_trials": row["n_trials"],
                "vram_mib": {
                    "mean": row["vram_mib"]["mean"],
                    "median": row["vram_mib"]["median"],
                    "ci95": row["vram_mib"]["median_ci95"],
                },
                "decode_tok_per_s": {
                    "mean": row["decode_tok_per_s"]["mean"],
                    "median": row["decode_tok_per_s"]["median"],
                    "mean_ci95": row["decode_tok_per_s"]["mean_ci95"],
                    "median_ci95": row["decode_tok_per_s"]["median_ci95"],
                },
                "prompt_tok_per_s": {
                    "mean": row["prompt_tok_per_s"]["mean"],
                    "median": row["prompt_tok_per_s"]["median"],
                    "median_ci95": row["prompt_tok_per_s"]["median_ci95"],
                },
                "ttft_ms": {
                    "mean": row["ttft_ms"]["mean"],
                    "median": row["ttft_ms"]["median"],
                    "median_ci95": row["ttft_ms"]["median_ci95"],
                },
            }
            for model_id, row in empirical["models"].items()
        },
    }

    benchmarks_compact = [
        {
            "benchmark_id": bm["benchmark_id"],
            "title": bm["title"],
            "track": bm["track"],
            "evidence_status": bm["evidence_status"],
            "sample_size": bm["sample_size"],
            "metric_name": bm["metric_name"],
            "results_summary": bm["results_summary"],
            "limitations": bm["limitations"],
            "source_doc": bm.get("source_doc"),
        }
        for bm in inventory["benchmarks"]
    ]

    assumptions = tco["assumptions"]
    tariff_inputs = assumptions["tariff_inputs"]
    hw_inputs = tariff_inputs["edge_hardware"]
    simulator_assumptions = {
        "capex_usd": hw_inputs["capex_usd"],
        "capex_range_usd": hw_inputs["capex_range_usd"],
        "amortization_months": hw_inputs["amortization_months"],
        "idle_watts": hw_inputs["idle_watts"],
        "load_watts": hw_inputs["load_watts"],
        "electricity_usd_per_kwh": assumptions["electricity_usd_per_kwh"],
        "electricity_tariff_key": assumptions["electricity_tariff_key"],
        "hours_per_month": 720.0,
        "ops_rate_usd_per_hr": assumptions["r_eng_base_usd_per_hr"],
        "ops_hours_per_month_base": assumptions["ops_hours_base"],
        "multi_node_ops_amortization": assumptions["multi_node_ops_amortization_factor"],
        "daemon_ceiling_m_tokens": assumptions["daemon_ceiling_m_tokens"],
        "physical_capacity_100pct_m_tokens": assumptions["physical_capacity_100pct_m_tokens"],
        "utilization_cap": 0.70,
        "input_share": assumptions["input_share"],
        "output_share": assumptions["output_share"],
        "cascade_local_share": assumptions["cascade_local_share"],
        "cascade_cloud_model": assumptions["cascade_cloud_model"],
        "service_time_s_knee": knee_cap["service_time_s"],
        "interactive_sla_s": 4.0,
        "tariffs_as_of_date": prov.get("tariffs_as_of_date"),
        "cloud_blended_usd_per_1m": {
            model_key: row["blended_usd_per_1m"] for model_key, row in be.items()
        },
        "cloud_raw_usd_per_1m": {
            model_key: {
                "input_usd_per_1m": cfg["input_usd_per_1m"],
                "output_usd_per_1m": cfg["output_usd_per_1m"],
                "batch_discount": cfg["batch_discount"],
                "zdr_prompt_caching_discount": cfg["zdr_prompt_caching_discount"],
                "batch_zdr": cfg["batch_zdr"],
            }
            for model_key, cfg in tariff_inputs["cloud_apis"].items()
        },
        "business_case": tariff_inputs["business_case"],
        "labor": tariff_inputs["labor"],
    }

    return {
        "provenance": {
            "upstream_repo": prov["upstream_repo"],
            "upstream_license": prov["upstream_license"],
            "upstream_commit": prov["upstream_commit"],
            "research_data_sha256": prov["research_data_sha256"],
            "cascade_oracle_sha256": prov.get("cascade_oracle_sha256"),
            "system_metrics_sha256": prov.get("system_metrics_sha256"),
            "empirical_benchmark_sha256": prov.get("empirical_benchmark_sha256"),
            "quant_comparison_sha256": prov.get("quant_comparison_sha256"),
            "mtp_ablation_sha256": prov.get("mtp_ablation_sha256"),
            "tariffs_as_of_date": prov["tariffs_as_of_date"],
            "primary_hardware": prov["primary_hardware"],
            "telemetry_conditions": {
                "primary_system_performance": prov["primary_system_performance"],
                "empirical_benchmark_trials": prov["empirical_benchmark_trials"],
                "controlled_experiments": prov["controlled_experiments"],
            },
        },
        "safe_ceiling_mib": int(pareto["safe_ceiling_mib"]),
        "knee_model_id": knee_id,
        "models": models,
        "varejosul_ops": varejosul_ops,
        "tco_curve": tco_curve,
        "breakeven_m_tokens": breakeven_m_tokens,
        "breakeven_multi_node_estimates": breakeven_multi_node_estimates,
        "monte_carlo": monte_carlo,
        "predictive_ml": predictive_ml,
        "architectures": report["architectures"],
        "scenarios": report["scenarios"],
        "evidence_inventory": {
            "models_measured": inventory["models_measured"],
            "sweeps_measured": inventory["sweeps_measured"],
            "benchmarks_by_status": inventory["benchmarks_by_status"],
            "benchmarks": benchmarks_compact,
            "benchmark_limitations": inventory["benchmark_limitations"],
            "empirical_benchmark_trials": empirical_compact,
            "controlled_experiments": inventory["controlled_experiments"],
            "sweep_sensitivity": inventory["sweep_sensitivity"],
            "tool_calling_context_caveat": inventory["tool_calling_context_caveat"],
        },
        "reliability": report["reliability"],
        "cascade_oracle_exploratory": report["cascade_oracle_exploratory"],
        "tco_model_scenarios": {
            "quality_rework_scenario": tco["quality_rework_scenario"],
            "cloud_discount_scenarios": tco["cloud_discount_scenarios"],
            "cascade_sensitivity": tco["cascade_sensitivity"],
            "volume_utilization_consequence": tco["volume_utilization_consequence"],
        },
        "simulator_assumptions": simulator_assumptions,
        "limitations": report["limitations"],
        "study": report["study"],
    }


def main(argv: list[str] | None = None) -> int:
    database_exports = {"p01": p01, "p05": p05}
    artifact_exports = {
        "p02": p02,
        "p03": p03,
        "p04": p04,
        "p06": p06,
        "p07": p07,
        "p09": p09,
    }
    parser = argparse.ArgumentParser(description="Export published aggregates for the React site.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify committed web/src/data/*.json match fresh output without writing.",
    )
    parser.add_argument(
        "--offline",
        action="store_true",
        help=(
            "Only export/check artifact-backed files (p02, p03, p04, p06, p07, p09); "
            "skip PostgreSQL."
        ),
    )
    parser.add_argument(
        "--project",
        action="append",
        choices=sorted(database_exports.keys() | artifact_exports.keys()),
        dest="projects",
        help="Export/check only the named project export (repeatable).",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        help="Write to (or, with --check, compare against) this directory, not web/src/data.",
    )
    args = parser.parse_args(argv)

    selected = set(args.projects or artifact_exports)
    if args.offline and selected.intersection(database_exports):
        parser.error("--offline cannot be used with a database-backed project")
    if not args.projects and not args.offline:
        selected.update(database_exports)

    ok = True
    if selected.intersection(database_exports):
        settings = get_settings()
        engine = build_engine(settings)
        with engine.connect() as conn:
            for project, build in database_exports.items():
                if project in selected:
                    ok = (
                        write(
                            f"{project}.json", build(conn), check=args.check, out_dir=args.out_dir
                        )
                        and ok
                    )

    for project, build in artifact_exports.items():
        if project in selected:
            ok = write(f"{project}.json", build(), check=args.check, out_dir=args.out_dir) and ok

    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
