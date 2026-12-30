"""Run the full Project 09 SLM Viability & Risk Decision Engine.

Usage:
    PYTHONPATH=projects/09-slm-viability/src .venv/bin/python \
        projects/09-slm-viability/scripts/analyze.py
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from slm_viability.capacity import evaluate_capacity
from slm_viability.decision import evaluate_architectures, evaluate_scenarios
from slm_viability.ingest import DEFAULT_SNAPSHOT_DIR, load_all_snapshots
from slm_viability.pareto import compute_pareto_frontier
from slm_viability.predict import run_predictive_cv
from slm_viability.tco import run_tco_analysis

DEFAULT_OUTPUT_PATH = Path(__file__).resolve().parents[1] / "reports" / "slm_viability.json"


def build_report(snapshot_dir: Path | None = None) -> dict[str, Any]:
    """Execute the full deterministic pipeline and return the report payload."""
    bundle = load_all_snapshots(snapshot_dir)
    models = bundle["models"]
    benchmarks = bundle["benchmarks"]
    sweeps = bundle["sweeps"]
    tariffs = bundle["tariffs"]
    cascade_oracle = bundle["cascade_oracle"]

    pareto = compute_pareto_frontier(models)
    capacity = evaluate_capacity(models, tariffs)
    tco = run_tco_analysis(tariffs, n_simulations=10_000, seed=42)
    predictive_ml = run_predictive_cv(models, sweeps)
    architectures = evaluate_architectures(models, benchmarks)
    scenarios = evaluate_scenarios(pareto, capacity, tco, predictive_ml, benchmarks)

    # Summarize exploratory quantization cascade oracle (Q4_K_M vs Q8_0 on Qwen3-1.7B).
    oracle_summary = {
        "evidence_status": "partial",
        "status": cascade_oracle["status"],
        "arms": cascade_oracle["arms"],
        "host": cascade_oracle["host"],
        "arc_challenge_acc": cascade_oracle["results"]["arc_challenge"]["acc"]["accuracy"],
        "arc_challenge_agreement_pct": cascade_oracle["results"]["arc_challenge"]["acc"][
            "agreement_pct"
        ],
        "hellaswag_acc": cascade_oracle["results"]["hellaswag"]["acc"]["accuracy"],
        "hellaswag_agreement_pct": cascade_oracle["results"]["hellaswag"]["acc"]["agreement_pct"],
    }

    evidence_counts: dict[str, int] = {}
    for bm in benchmarks:
        status = bm["evidence_status"]
        evidence_counts[status] = evidence_counts.get(status, 0) + 1

    return {
        "study": {
            "id": "09-slm-viability",
            "title": "Edge SLM Viability & Risk Decision Study",
            "adr": "docs/decisions/0017-slm-viability-study.md",
        },
        "provenance": bundle["provenance"],
        "evidence_inventory": {
            "models_measured": len(models),
            "sweeps_measured": len(sweeps),
            "benchmarks_by_status": evidence_counts,
            "benchmarks": benchmarks,
        },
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
    args = parser.parse_args(argv)

    report = build_report(args.snapshot_dir)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(report, indent=2, ensure_ascii=False) + "\n"
    args.output.write_text(payload, encoding="utf-8")
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
