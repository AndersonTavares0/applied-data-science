#!/usr/bin/env python3
"""Aggregate raw trials, or replay the committed trial records offline with --check."""

from __future__ import annotations

import argparse
import csv
import io
import json
import sys
from pathlib import Path
from typing import Any

SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from reliability.stats import summarize_study  # noqa: E402

EXPECTED_RQ1_TRIALS = 10
EXPECTED_RQ2_TRIALS_PER_SCENARIO = 5
RQ2_SCENARIOS = (
    "S1_backup_integrity",
    "S2_fixture_schema",
    "S3_freshness_slo",
)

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


class TrialInputError(ValueError):
    """Raised when a trial input directory or JSON artifact is unusable."""


def _load_trials(input_dir: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Load every raw trial JSON, failing loudly on missing or corrupt inputs."""
    if not input_dir.exists():
        raise TrialInputError(f"trial input directory does not exist: {input_dir}")
    if not input_dir.is_dir():
        raise TrialInputError(f"trial input path is not a directory: {input_dir}")

    paths = sorted(path for path in input_dir.rglob("*.json") if path.is_file())
    if not paths:
        raise TrialInputError(f"no trial JSON files found under: {input_dir}")

    rq1: list[dict[str, Any]] = []
    rq2: list[dict[str, Any]] = []
    for path in paths:
        try:
            raw = path.read_text(encoding="utf-8")
        except OSError as error:
            raise TrialInputError(f"could not read trial file {path}: {error}") from error
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError as error:
            raise TrialInputError(f"invalid JSON in trial file {path}: {error}") from error
        if not isinstance(payload, dict):
            raise TrialInputError(
                f"trial file {path} must contain a JSON object, got {type(payload).__name__}"
            )
        mode = payload.get("mode")
        if mode == "rq1":
            rq1.append(payload)
        elif mode == "rq2":
            rq2.append(payload)
        else:
            raise TrialInputError(f"trial file {path} has unknown or missing mode: {mode!r}")
    return rq1, rq2


def trial_count_mismatches(
    rq1_trials: list[dict[str, Any]],
    rq2_trials: list[dict[str, Any]],
    *,
    expected_rq1: int = EXPECTED_RQ1_TRIALS,
    expected_rq2_per_scenario: int = EXPECTED_RQ2_TRIALS_PER_SCENARIO,
) -> list[str]:
    """Return protocol-count violations without mutating the trials."""
    mismatches: list[str] = []
    if len(rq1_trials) != expected_rq1:
        mismatches.append(f"rq1 expected {expected_rq1} trials, found {len(rq1_trials)}")

    counts: dict[str, int] = {}
    for trial in rq2_trials:
        scenario = str(trial.get("scenario", ""))
        counts[scenario] = counts.get(scenario, 0) + 1

    for scenario in RQ2_SCENARIOS:
        found = counts.get(scenario, 0)
        if found != expected_rq2_per_scenario:
            mismatches.append(
                f"rq2 scenario {scenario!r} expected {expected_rq2_per_scenario} trials, "
                f"found {found}"
            )
    for scenario in sorted(set(counts) - set(RQ2_SCENARIOS)):
        mismatches.append(f"rq2 unexpected scenario {scenario!r} with {counts[scenario]} trials")
    return mismatches


def validate_trial_counts(
    rq1_trials: list[dict[str, Any]],
    rq2_trials: list[dict[str, Any]],
    *,
    expected_rq1: int = EXPECTED_RQ1_TRIALS,
    expected_rq2_per_scenario: int = EXPECTED_RQ2_TRIALS_PER_SCENARIO,
) -> None:
    """Enforce the protocol sample sizes (10 RQ1; 5 per RQ2 scenario)."""
    mismatches = trial_count_mismatches(
        rq1_trials,
        rq2_trials,
        expected_rq1=expected_rq1,
        expected_rq2_per_scenario=expected_rq2_per_scenario,
    )
    if mismatches:
        raise TrialInputError("trial count validation failed: " + "; ".join(mismatches))


def _render_csv(trials: list[dict[str, Any]]) -> str:
    ordered = sorted(
        trials,
        key=lambda t: (
            str(t.get("mode", "")),
            str(t.get("scenario", "")),
            str(t.get("trial_id", "")),
        ),
    )
    # Normalize CSV's CRLF records just like Git and Path.read_text on checkout.
    handle = io.StringIO(newline=None)
    writer = csv.DictWriter(handle, fieldnames=CSV_COLUMNS)
    writer.writeheader()
    for trial in ordered:
        writer.writerow({col: trial.get(col) for col in CSV_COLUMNS})
    return handle.getvalue()


def _render_json(summary: dict[str, Any]) -> str:
    return json.dumps(summary, indent=2) + "\n"


def format_prometheus_metrics(summary: dict[str, Any]) -> str:
    """Render aggregate study metrics in Prometheus textfile exposition format."""
    unique_count = summary["rq1"]["fingerprint_unique_count"]
    return (
        "# HELP pipeline_fingerprint_unique_count Number of distinct deterministic "
        "artifact fingerprints observed across RQ1 trials.\n"
        "# TYPE pipeline_fingerprint_unique_count gauge\n"
        f"pipeline_fingerprint_unique_count {unique_count}\n"
    )


def _check_reports(reports: Path) -> int:
    """Only the nested trial records retain stage timings. Ignore all saved aggregates."""
    summary_path = reports / "reliability_summary.json"
    csv_path = reports / "reliability_trials.csv"
    try:
        original = summary_path.read_text(encoding="utf-8")
        saved = json.loads(original)
        rq1 = saved["rq1"]["trials"]
        rq2 = [trial for scenario in saved["rq2"].values() for trial in scenario["trials"]]
        if any(t["mode"] != "rq1" for t in rq1) or any(t["mode"] != "rq2" for t in rq2):
            raise TrialInputError("trial stored under the wrong mode")
        validate_trial_counts(rq1, rq2)
        trials = [*rq1, *rq2]
        if len({t["trial_id"] for t in trials}) != len(trials):
            raise TrialInputError("duplicate trial ID")
        if _render_json(summarize_study(rq1, rq2)) != original:
            raise TrialInputError(f"drifted {summary_path}")
        if _render_csv(trials) != csv_path.read_text(encoding="utf-8"):
            raise TrialInputError(f"drifted {csv_path}")
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        print(f"Cannot reproduce reliability reports in {reports}: {error}", file=sys.stderr)
        return 1
    print(f"ok {summary_path} and {csv_path} ({len(trials)} trials)")
    return 0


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
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--input-dir", type=Path)
    source.add_argument(
        "--check",
        type=Path,
        nargs="?",
        const=Path(__file__).resolve().parents[1] / "reports",
        metavar="REPORTS_DIR",
        help="recompute the full study and compare JSON and CSV without writing",
    )
    parser.add_argument("--out-json", type=Path)
    parser.add_argument("--out-csv", type=Path)
    parser.add_argument("--summary-md", type=Path, default=None)
    parser.add_argument(
        "--out-prom",
        type=Path,
        default=None,
        help="optional Prometheus textfile with aggregate RQ1 fingerprint metrics",
    )
    parser.add_argument(
        "--strict",
        "--strict-counts",
        dest="strict",
        action="store_true",
        help="require 10 RQ1 trials and 5 trials for each RQ2 scenario",
    )
    args = parser.parse_args(argv)
    if args.check:
        if args.out_json or args.out_csv or args.summary_md or args.out_prom:
            parser.error("--check cannot be combined with output options")
    elif not (args.out_json and args.out_csv):
        parser.error("--input-dir requires --out-json and --out-csv")
    return args


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)
    if args.check:
        return _check_reports(args.check)
    rq1_trials, rq2_trials = _load_trials(args.input_dir)
    if args.strict:
        validate_trial_counts(rq1_trials, rq2_trials)
    summary = summarize_study(rq1_trials, rq2_trials)

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(_render_json(summary), encoding="utf-8")
    args.out_csv.parent.mkdir(parents=True, exist_ok=True)
    args.out_csv.write_text(_render_csv([*rq1_trials, *rq2_trials]), encoding="utf-8")

    if args.summary_md is not None:
        args.summary_md.parent.mkdir(parents=True, exist_ok=True)
        args.summary_md.write_text(_render_markdown(summary), encoding="utf-8")

    if args.out_prom is not None:
        args.out_prom.parent.mkdir(parents=True, exist_ok=True)
        args.out_prom.write_text(format_prometheus_metrics(summary), encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
