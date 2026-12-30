"""Run the full Project 09 SLM Viability & Risk Decision Engine.

Usage:
    uv run python tasks.py slm-analyze
    uv run python tasks.py slm-analyze --check
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from slm_viability.capacity import evaluate_capacity  # noqa: E402
from slm_viability.decision import evaluate_architectures, evaluate_scenarios  # noqa: E402
from slm_viability.ingest import DEFAULT_SNAPSHOT_DIR, load_all_snapshots  # noqa: E402
from slm_viability.pareto import compute_pareto_frontier  # noqa: E402
from slm_viability.predict import run_predictive_cv  # noqa: E402
from slm_viability.reliability import parse_benchmark_reliability  # noqa: E402
from slm_viability.sensitivity import analyze_sweep_sensitivity  # noqa: E402
from slm_viability.tco import run_tco_analysis  # noqa: E402

DEFAULT_OUTPUT_PATH = Path(__file__).resolve().parents[1] / "reports" / "slm_viability.json"


def build_report(snapshot_dir: Path | None = None) -> dict[str, Any]:
    """Execute the full deterministic pipeline and return the report payload."""
    bundle = load_all_snapshots(snapshot_dir)
    models = bundle["models"]
    benchmarks = bundle["benchmarks"]
    sweeps = bundle["sweeps"]
    tariffs = bundle["tariffs"]
    cascade_oracle = bundle["cascade_oracle"]

    reliability = parse_benchmark_reliability(benchmarks)
    sweep_sensitivity = analyze_sweep_sensitivity(sweeps)

    pareto = compute_pareto_frontier(models)
    capacity = evaluate_capacity(models, tariffs)
    gemma_cap = next(m for m in capacity["models"] if m["model_id"] == "gemma4-e2b")
    daemon_ceiling_m = float(gemma_cap["monthly_tokens_m_daemon_70pct"])
    tco = run_tco_analysis(
        tariffs,
        daemon_ceiling_m=daemon_ceiling_m,
        n_simulations=10_000,
        seed=42,
        quality_rates=reliability,
    )
    predictive_ml = run_predictive_cv(models, sweeps)
    architectures = evaluate_architectures(models, benchmarks, reliability=reliability)
    scenarios = evaluate_scenarios(
        pareto,
        capacity,
        tco,
        predictive_ml,
        benchmarks,
        reliability=reliability,
        empirical_summary=bundle["empirical_summary"],
        sweep_sensitivity=sweep_sensitivity,
    )

    # Summarize exploratory quantization cascade oracle (Q4_K_M vs Q8_0 on
    # Qwen3-1.7B on a separate RTX 3060 Ti 8 GiB host, not the GTX 1050 Ti).
    oracle_results: dict[str, Any] = {}
    for dataset, metrics in cascade_oracle["results"].items():
        oracle_results[dataset] = {}
        for metric_name, payload in metrics.items():
            oracle_results[dataset][metric_name] = {
                "n": payload["n"],
                "cells": payload["cells"],
                "accuracy": payload["accuracy"],
                "ci95_clopper_pearson": payload["ci95_clopper_pearson"],
                "agreement_pct": payload["agreement_pct"],
                "mcnemar_exact_p": payload["mcnemar_exact_p"],
            }
    oracle_summary = {
        "evidence_status": "partial",
        "status": cascade_oracle["status"],
        "analysis": cascade_oracle.get("analysis"),
        "arms": cascade_oracle["arms"],
        "host": cascade_oracle["host"],
        "host_limitation": (
            "Measured on a separate RTX 3060 Ti 8 GiB host (`local-rtx3060ti-8gib`), "
            "not the GTX 1050 Ti primary testbed; one greedy run per arm, no technical "
            "replicates, and arms differ in packaging as well as precision."
        ),
        "n_per_dataset": {
            dataset: cascade_oracle["results"][dataset]["acc"]["n"]
            for dataset in cascade_oracle["results"]
        },
        "datasets": oracle_results,
        "arc_challenge_acc": cascade_oracle["results"]["arc_challenge"]["acc"]["accuracy"],
        "arc_challenge_agreement_pct": cascade_oracle["results"]["arc_challenge"]["acc"][
            "agreement_pct"
        ],
        "arc_challenge_mcnemar_exact_p": cascade_oracle["results"]["arc_challenge"]["acc"][
            "mcnemar_exact_p"
        ],
        "hellaswag_acc": cascade_oracle["results"]["hellaswag"]["acc"]["accuracy"],
        "hellaswag_agreement_pct": cascade_oracle["results"]["hellaswag"]["acc"]["agreement_pct"],
        "hellaswag_mcnemar_exact_p": cascade_oracle["results"]["hellaswag"]["acc"][
            "mcnemar_exact_p"
        ],
        "claims": cascade_oracle.get("claims", {}),
        "limitations": cascade_oracle.get("limitations", []),
        "blocked": cascade_oracle.get("blocked", {}),
    }

    evidence_counts: dict[str, int] = {}
    for bm in benchmarks:
        status = bm["evidence_status"]
        evidence_counts[status] = evidence_counts.get(status, 0) + 1

    benchmark_limitations = [
        {
            "benchmark_id": bm["benchmark_id"],
            "evidence_status": bm["evidence_status"],
            "sample_size": bm["sample_size"],
            "results_summary": bm["results_summary"],
            "limitations": bm["limitations"],
        }
        for bm in benchmarks
    ]

    limitations = [
        "Single physical GPU testbed for primary telemetry: one NVIDIA GeForce GTX 1050 Ti "
        "(4096 MiB GDDR5, 112 GB/s, llama.cpp b12024).",
        "Primary top-level telemetry and empirical 10-trial benchmark are separate "
        "measurement conditions (e.g. Gemma-4:E2B peak VRAM 1510 MiB vs 2036.69 MiB) and "
        "are never mixed in the same field.",
        "system_metrics.json directly covers 4 of the 7 models; the other 3 top-level "
        "records come from researchData.json without a matching system_metrics row.",
        "Predictive ML is a small-sample estimator: n=7 models across 4 families, n=6 "
        "ctxkv2 sweep points, and ctx_kv_mbit is constant across the 7 model rows.",
        "KV-cache slopes (113.0 vs 60.3 KiB/tok) come from a single-model sweep campaign "
        "and are transferred to all models as a labelled scenario assumption, not per-model "
        "measurements.",
        "Chatbot 5-user latency is a deterministic service_time x users approximation with "
        "no p95; concurrency evidence is partial (n=3 leases, non-equal context).",
        "Multi-node TCO above the single-node 330.4 M tok/mo daemon ceiling is a scenario "
        "extrapolation and has not been benchmarked on a two-node cluster.",
        "Quality-rework costs and cloud batch/cache discounts are explicit separate "
        "scenarios using measured failure rates and dated tariff discounts; batch APIs are "
        "non-ZDR for PII.",
        "The exploratory quant cascade oracle runs on a separate RTX 3060 Ti 8 GiB host "
        "with n=100 fixed first-item subsets, one run per arm, non-significant McNemar "
        "(p>=0.289), and is not a deployable router measurement.",
        "Defensive CWE/CVE/chatbot suites are ready but unmeasured; partial concurrency "
        "(n=3) and HotpotQA (n=15) are directional pilots only.",
    ]

    return {
        "study": {
            "id": "09-slm-viability",
            "title": "Edge SLM Viability & Risk Decision Study",
            "adr": "docs/decisions/0017-slm-viability-study.md",
            "corrections_adr": "docs/decisions/0018-p09-critical-review-corrections.md",
        },
        "provenance": bundle["provenance"],
        "evidence_inventory": {
            "models_measured": len(models),
            "sweeps_measured": len(sweeps),
            "benchmarks_by_status": evidence_counts,
            "benchmarks": benchmarks,
            "benchmark_limitations": benchmark_limitations,
            "empirical_benchmark_trials": bundle["empirical_summary"],
            "controlled_experiments": bundle["controlled_experiments"],
            "sweep_sensitivity": sweep_sensitivity,
            "tool_calling_context_caveat": reliability["benchmarks"]["bm-tool-calling"][
                "context_caveat"
            ],
        },
        "reliability": reliability,
        "limitations": limitations,
        "pareto": pareto,
        "capacity": capacity,
        "tco": tco,
        "predictive_ml": predictive_ml,
        "cascade_oracle_exploratory": oracle_summary,
        "architectures": architectures,
        "scenarios": scenarios,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run Project 09 SLM Viability analysis.")
    parser.add_argument(
        "--snapshot-dir",
        type=Path,
        default=DEFAULT_SNAPSHOT_DIR,
        help="Directory containing pinned JSON snapshots.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT_PATH,
        help="Path to write slm_viability.json.",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify the committed output matches freshly generated output without writing.",
    )
    args = parser.parse_args(argv)

    report = build_report(args.snapshot_dir)
    payload = json.dumps(report, indent=2, ensure_ascii=False) + "\n"

    if args.check:
        if not args.output.exists():
            print(f"missing {args.output}", file=sys.stderr)
            return 1
        if args.output.read_text(encoding="utf-8") != payload:
            print(f"drifted {args.output}", file=sys.stderr)
            return 1
        print(f"ok {args.output}")
        return 0

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(payload, encoding="utf-8")
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
