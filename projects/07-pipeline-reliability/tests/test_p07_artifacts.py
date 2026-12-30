"""Contract tests for Project 07 reliability artifacts and web data export."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
SUMMARY_PATH = (
    REPO / "projects" / "07-pipeline-reliability" / "reports" / "reliability_summary.json"
)
WEB_EXPORT_PATH = REPO / "web" / "src" / "data" / "p07.json"

EXPECTED_STAGES = [
    "deps_install",
    "lint",
    "pytest",
    "offline_contract",
    "dbt_ci",
    "backup_verify",
    "fingerprint",
]
EXPECTED_SCENARIOS = [
    "S1_backup_integrity",
    "S2_fixture_schema",
    "S3_freshness_slo",
]


def _load_artifacts() -> tuple[dict, dict]:
    assert SUMMARY_PATH.exists(), f"missing reliability summary: {SUMMARY_PATH}"
    assert WEB_EXPORT_PATH.exists(), f"missing web export: {WEB_EXPORT_PATH}"
    summary = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    exported = json.loads(WEB_EXPORT_PATH.read_text(encoding="utf-8"))
    return summary, exported


def _clopper_pearson_all_success_low(n: int, alpha: float = 0.05) -> float:
    """Exact lower bound of the two-sided Clopper-Pearson interval when k == n."""
    return round((alpha / 2.0) ** (1.0 / n), 4)


def test_rq1_trials_and_fingerprint_match() -> None:
    summary, exported = _load_artifacts()
    s_rq1 = summary["rq1"]
    e_rq1 = exported["rq1"]

    assert exported["protocol_version"] == summary["protocol_version"] == "0016"
    assert exported["run_id"] == s_rq1["trials"][0]["run_id"]
    assert exported["commit_sha"] == s_rq1["trials"][0]["commit_sha"]

    assert s_rq1["valid_trials"] == 10
    assert s_rq1["invalid_trials"] == 0
    assert s_rq1["rebuild_success_count"] == 10
    assert s_rq1["rebuild_success_rate"] == 1.0

    assert e_rq1["n_valid"] == s_rq1["valid_trials"] == 10
    assert e_rq1["n_invalid"] == s_rq1["invalid_trials"] == 0
    assert e_rq1["n_success"] == s_rq1["rebuild_success_count"] == 10
    assert e_rq1["success_rate"] == s_rq1["rebuild_success_rate"] == 1.0

    assert s_rq1["fingerprint_unique_count"] == 1
    assert s_rq1["all_fingerprints_match"] is True
    assert e_rq1["fingerprint_unique_count"] == 1
    assert e_rq1["artifact_fingerprint"] == s_rq1["unique_fingerprints"][0]
    assert re.fullmatch(r"[0-9a-f]{64}", e_rq1["artifact_fingerprint"])

    assert len(e_rq1["trials"]) == 10
    assert [t["trial_id"] for t in e_rq1["trials"]] == [t["trial_id"] for t in s_rq1["trials"]]

    assert [s["stage"] for s in e_rq1["stages"]] == EXPECTED_STAGES
    for stage_row in e_rq1["stages"]:
        ref = s_rq1["stage_seconds"][stage_row["stage"]]
        assert stage_row["median_s"] == ref["median"]
        assert stage_row["min_s"] == ref["min"]
        assert stage_row["max_s"] == ref["max"]
        assert stage_row["iqr_s"] == ref["iqr"]

    rebuild = s_rq1["rebuild_seconds"]
    assert e_rq1["rebuild_median_s"] == rebuild["median"]
    assert e_rq1["rebuild_q25_s"] == rebuild["q25"]
    assert e_rq1["rebuild_q75_s"] == rebuild["q75"]
    assert e_rq1["rebuild_iqr_s"] == rebuild["iqr"]
    assert e_rq1["rebuild_min_s"] == rebuild["min"]
    assert e_rq1["rebuild_max_s"] == rebuild["max"]


def test_rq2_scenarios_match() -> None:
    summary, exported = _load_artifacts()
    s_rq2 = summary["rq2"]
    e_rq2 = exported["rq2"]

    assert [row["scenario"] for row in e_rq2] == EXPECTED_SCENARIOS
    total_valid = sum(row["n_valid"] for row in e_rq2)
    assert total_valid == 15

    for row in e_rq2:
        ref = s_rq2[row["scenario"]]
        assert ref["valid_trials"] == 5
        assert ref["invalid_trials"] == 0
        assert row["n_valid"] == ref["valid_trials"] == 5
        assert row["n_detected"] == ref["detected_count"] == 5
        assert row["n_recovered"] == ref["recovered_count"] == 5

        assert row["detection_median_s"] == ref["detection_seconds"]["median"]
        assert row["detection_min_s"] == ref["detection_seconds"]["min"]
        assert row["detection_max_s"] == ref["detection_seconds"]["max"]

        assert row["recovery_median_s"] == ref["recovery_seconds"]["median"]
        assert row["recovery_min_s"] == ref["recovery_seconds"]["min"]
        assert row["recovery_max_s"] == ref["recovery_seconds"]["max"]


def test_clopper_pearson_intervals_are_valid() -> None:
    summary, exported = _load_artifacts()
    e_rq1 = exported["rq1"]
    s_rq1 = summary["rq1"]

    expected_rq1_low = _clopper_pearson_all_success_low(10)
    assert e_rq1["ci_low"] == s_rq1["rebuild_success_ci95"][0] == pytest.approx(expected_rq1_low)
    assert e_rq1["ci_high"] == s_rq1["rebuild_success_ci95"][1] == 1.0
    assert 0.0 <= e_rq1["ci_low"] <= e_rq1["success_rate"] <= e_rq1["ci_high"] <= 1.0

    expected_rq2_low = _clopper_pearson_all_success_low(5)
    for row in exported["rq2"]:
        ref = summary["rq2"][row["scenario"]]
        assert (
            row["detection_ci_low"] == ref["detection_ci95"][0] == pytest.approx(expected_rq2_low)
        )
        assert row["detection_ci_high"] == ref["detection_ci95"][1] == 1.0
        assert 0.0 <= row["detection_ci_low"] <= 1.0 <= row["detection_ci_high"] <= 1.0

        assert row["recovery_ci_low"] == ref["recovery_ci95"][0] == pytest.approx(expected_rq2_low)
        assert row["recovery_ci_high"] == ref["recovery_ci95"][1] == 1.0
        assert 0.0 <= row["recovery_ci_low"] <= 1.0 <= row["recovery_ci_high"] <= 1.0
