#!/usr/bin/env python3
"""Aggregate raw RQ1 and RQ2 trial JSON files into study summary artifacts."""

from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path
from typing import Any

SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from reliability.stats import summarize_study  # noqa: E402

CSV_COLUMNS = [
    "mode",
    "scenario",
    "trial_id",
    "commit_sha",
    "run_id",
    "started_at_utc",
    "finished_at_utc",
    "valid",
    "invalid_reason",
    "rebuild_success",
    "rebuild_seconds",
    "artifact_fingerprint",
    "detected",
    "detection_seconds",
    "recovered",
    "recovery_seconds",
]


def _load_trials(input_dir: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    rq1: list[dict[str, Any]] = []
    rq2: list[dict[str, Any]] = []
    for path in sorted(input_dir.rglob("*.json")):
        if not path.is_file():
            continue
        try:
            payload = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if not isinstance(payload, dict):
            continue
        mode = payload.get("mode")
        if mode == "rq1":
            rq1.append(payload)
        elif mode == "rq2":
            rq2.append(payload)
    return rq1, rq2


def _write_csv(out_csv: Path, trials: list[dict[str, Any]]) -> None:
    out_csv.parent.mkdir(parents=True, exist_ok=True)
    ordered = sorted(
        trials,
        key=lambda t: (
            str(t.get("mode", "")),
            str(t.get("scenario", "")),
            str(t.get("trial_id", "")),
        ),
    )
    with out_csv.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=CSV_COLUMNS)
        writer.writeheader()
        for trial in ordered:
            writer.writerow({col: trial.get(col) for col in CSV_COLUMNS})


def _fmt_dur(summary: dict[str, Any]) -> str:
    if not summary or summary.get("n", 0) == 0:
        return "n/a"
    return (
        f"{summary['median']:.2f}s "
        f"(IQR {summary['iqr']:.2f}s, range {summary['min']:.2f}–{summary['max']:.2f}s)"
    )


def _fmt_ci(ci: list[float | None]) -> str:
    if not ci or ci[0] is None or ci[1] is None:
        return "n/a"
    return f"[{ci[0]:.4f}, {ci[1]:.4f}]"


def _render_markdown(summary: dict[str, Any]) -> str:
    rq1 = summary["rq1"]
    lines = [
        "# Project 07 — Reliability & Reproducibility Summary "
        f"(Protocol {summary['protocol_version']})",
        "",
        "## RQ1 — Clean-checkout Reproducibility",
        "",
        f"- Valid trials: `{rq1['valid_trials']}` / `{rq1['total_trials']}` "
        f"(invalid: `{rq1['invalid_trials']}`)",
        f"- Rebuild success: `{rq1['rebuild_success_count']}/{rq1['valid_trials']}` "
        f"(95% Clopper-Pearson CI: `{_fmt_ci(rq1['rebuild_success_ci95'])}`)",
        f"- Rebuild duration: {_fmt_dur(rq1['rebuild_seconds'])}",
        f"- Unique fingerprints: `{rq1['fingerprint_unique_count']}` "
        f"(all match: `{rq1['all_fingerprints_match']}`)",
        "",
        "## RQ2 — Controlled Fault Detection & Recovery",
        "",
        "| Scenario | Valid | Detected (95% CI) | Detection time "
        "| Recovered (95% CI) | Recovery time |",
        "|---|---:|---|---|---|---|",
    ]
    for scenario, data in summary["rq2"].items():
        det_ci = _fmt_ci(data["detection_ci95"])
        rec_ci = _fmt_ci(data["recovery_ci95"])
        det_cell = f"{data['detected_count']}/{data['valid_trials']} {det_ci}"
        rec_cell = f"{data['recovered_count']}/{data['valid_trials']} {rec_ci}"
        lines.append(
            f"| `{scenario}` | {data['valid_trials']} | {det_cell} | "
            f"{_fmt_dur(data['detection_seconds'])} | {rec_cell} | "
            f"{_fmt_dur(data['recovery_seconds'])} |"
        )
    lines.append("")
    return "\n".join(lines)


def _parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--out-json", type=Path, required=True)
    parser.add_argument("--out-csv", type=Path, required=True)
    parser.add_argument("--summary-md", type=Path, default=None)
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)
    rq1_trials, rq2_trials = _load_trials(args.input_dir)
    summary = summarize_study(rq1_trials, rq2_trials)

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")

    _write_csv(args.out_csv, [*rq1_trials, *rq2_trials])

    if args.summary_md is not None:
        args.summary_md.parent.mkdir(parents=True, exist_ok=True)
        args.summary_md.write_text(_render_markdown(summary), encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
