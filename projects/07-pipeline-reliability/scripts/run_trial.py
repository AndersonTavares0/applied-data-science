#!/usr/bin/env python3
"""Run a single RQ1 reproducibility or RQ2 fault-injection trial.

Always writes the JSON trial record (and optional Prometheus textfile) before
exiting. Exits 0 whenever the trial completed as a valid observation — even if
a rebuild, detection, or recovery failed — so CI matrices collect failure
outcomes as study data. Exits non-zero only on CLI or pre-verification setup
crashes (`valid=False`).
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from reliability.harness import (  # noqa: E402
    SCENARIOS,
    format_prometheus_metrics,
    run_rq1_trial,
    run_rq2_trial,
)


def _parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=("rq1", "rq2"), required=True)
    parser.add_argument("--scenario", choices=SCENARIOS, default=None)
    parser.add_argument("--trial-id", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--prom-out", type=Path, default=None)
    parser.add_argument(
        "--reference-fingerprint",
        default=None,
        help="optional reference SHA-256 used to emit pipeline_fingerprint_match",
    )
    parser.add_argument("--commit-sha", default=os.environ.get("GITHUB_SHA", "unknown"))
    parser.add_argument("--run-id", default=os.environ.get("GITHUB_RUN_ID", "local"))
    parser.add_argument("--skip-install", action="store_true")
    args = parser.parse_args(argv)
    if args.mode == "rq2" and not args.scenario:
        parser.error("--scenario is required when --mode rq2")
    return args


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)

    if args.mode == "rq1":
        trial = run_rq1_trial(
            REPO_ROOT,
            trial_id=args.trial_id,
            commit_sha=args.commit_sha,
            run_id=args.run_id,
            skip_install=args.skip_install,
        )
    else:
        trial = run_rq2_trial(
            REPO_ROOT,
            scenario=args.scenario,
            trial_id=args.trial_id,
            commit_sha=args.commit_sha,
            run_id=args.run_id,
        )

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(trial, indent=2) + "\n", encoding="utf-8")

    if args.prom_out is not None:
        args.prom_out.parent.mkdir(parents=True, exist_ok=True)
        args.prom_out.write_text(
            format_prometheus_metrics(trial, args.reference_fingerprint),
            encoding="utf-8",
        )

    return 0 if trial.get("valid", False) else 1


if __name__ == "__main__":
    raise SystemExit(main())
