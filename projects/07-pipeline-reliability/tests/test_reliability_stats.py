"""Offline unit tests for statistical summaries and trial aggregation."""

from __future__ import annotations

import csv
import json
import subprocess
import sys
from pathlib import Path

import pytest
from reliability.stats import (
    PROTOCOL_VERSION,
    RQ2_SCENARIOS,
    clopper_pearson_ci,
    summarize_durations,
    summarize_study,
)


class TestClopperPearsonCI:
    def test_known_values(self) -> None:
        assert clopper_pearson_ci(10, 10) == (0.6915, 1.0)
        assert clopper_pearson_ci(5, 5) == (0.4782, 1.0)
        assert clopper_pearson_ci(0, 5) == (0.0, 0.5218)
        assert clopper_pearson_ci(5, 10) == (0.1871, 0.8129)
        assert clopper_pearson_ci(3, 5) == (0.1466, 0.9473)

    @pytest.mark.parametrize(
        ("k", "n", "alpha"),
        [
            (0, 0, 0.05),
            (1, -5, 0.05),
            (-1, 5, 0.05),
            (6, 5, 0.05),
            (2, 5, 0.0),
            (2, 5, 1.0),
            (True, 5, 0.05),
            (1, True, 0.05),
        ],
    )
    def test_invalid_inputs_raise(self, k: int, n: int, alpha: float) -> None:
        with pytest.raises(ValueError):
            clopper_pearson_ci(k, n, alpha=alpha)


class TestSummarizeDurations:
    def test_empty(self) -> None:
        assert summarize_durations([]) == {
            "n": 0,
            "median": None,
            "q25": None,
            "q75": None,
            "iqr": None,
            "min": None,
            "max": None,
        }

    def test_single_value(self) -> None:
        assert summarize_durations([12.3456]) == {
            "n": 1,
            "median": 12.346,
            "q25": 12.346,
            "q75": 12.346,
            "iqr": 0.0,
            "min": 12.346,
            "max": 12.346,
        }

    def test_multiple_values(self) -> None:
        summary = summarize_durations([50.0, 10.0, 30.0, 20.0, 40.0])
        assert summary == {
            "n": 5,
            "median": 30.0,
            "q25": 20.0,
            "q75": 40.0,
            "iqr": 20.0,
            "min": 10.0,
            "max": 50.0,
        }


class TestSummarizeStudy:
    def test_rq1_and_rq2_aggregation(self) -> None:
        rq1_trials = [
            {
                "mode": "rq1",
                "trial_id": "rq1-01",
                "valid": True,
                "rebuild_success": True,
                "rebuild_seconds": 60.0,
                "stage_seconds": {"lint": 5.0, "pytest": 10.0},
                "artifact_fingerprint": "abc123",
            },
            {
                "mode": "rq1",
                "trial_id": "rq1-02",
                "valid": True,
                "rebuild_success": False,
                "rebuild_seconds": 40.0,
                "stage_seconds": {"lint": 7.0, "pytest": None},
                "artifact_fingerprint": None,
            },
            {
                "mode": "rq1",
                "trial_id": "rq1-03",
                "valid": False,
                "invalid_reason": "deps_install failed",
                "rebuild_success": False,
                "rebuild_seconds": 3.0,
                "stage_seconds": {"deps_install": 3.0},
                "artifact_fingerprint": None,
            },
        ]
        rq2_trials = [
            {
                "mode": "rq2",
                "scenario": "S1_backup_integrity",
                "trial_id": "s1-01",
                "valid": True,
                "detected": True,
                "detection_seconds": 1.5,
                "recovered": True,
                "recovery_seconds": 4.0,
            },
            {
                "mode": "rq2",
                "scenario": "S1_backup_integrity",
                "trial_id": "s1-02",
                "valid": True,
                "detected": False,
                "detection_seconds": 99.0,
                "recovered": True,
                "recovery_seconds": 6.0,
            },
            {
                "mode": "rq2",
                "scenario": "S2_fixture_schema",
                "trial_id": "s2-01",
                "valid": True,
                "detected": True,
                "detection_seconds": 8.0,
                "recovered": True,
                "recovery_seconds": 9.0,
            },
        ]

        summary = summarize_study(rq1_trials, rq2_trials)
        assert summary["protocol_version"] == PROTOCOL_VERSION

        rq1 = summary["rq1"]
        assert rq1["total_trials"] == 3
        assert rq1["valid_trials"] == 2
        assert rq1["invalid_trials"] == 1
        assert rq1["rebuild_success_count"] == 1
        assert rq1["rebuild_success_rate"] == 0.5
        assert rq1["rebuild_success_ci95"] == list(clopper_pearson_ci(1, 2))
        assert rq1["rebuild_seconds"]["n"] == 2
        assert rq1["stage_seconds"]["lint"]["median"] == 6.0
        assert rq1["stage_seconds"]["pytest"]["n"] == 1
        assert rq1["fingerprint_unique_count"] == 1
        assert rq1["all_fingerprints_match"] is False

        assert set(RQ2_SCENARIOS).issubset(summary["rq2"].keys())
        s1 = summary["rq2"]["S1_backup_integrity"]
        assert s1["valid_trials"] == 2
        assert s1["detected_count"] == 1
        # Detection duration only includes trials where detected is True
        assert s1["detection_seconds"]["n"] == 1
        assert s1["detection_seconds"]["median"] == 1.5
        assert s1["recovered_count"] == 2
        assert s1["recovery_seconds"]["median"] == 5.0

        s3 = summary["rq2"]["S3_freshness_slo"]
        assert s3["valid_trials"] == 0
        assert s3["detection_rate"] is None
        assert s3["detection_ci95"] == [None, None]


def test_analyze_trials_cli(tmp_path: Path) -> None:
    trials_dir = tmp_path / "raw"
    (trials_dir / "nested").mkdir(parents=True)

    (trials_dir / "rq1-01.json").write_text(
        json.dumps(
            {
                "mode": "rq1",
                "trial_id": "rq1-01",
                "commit_sha": "deadbeef",
                "run_id": "100",
                "valid": True,
                "rebuild_success": True,
                "rebuild_seconds": 55.2,
                "stage_seconds": {"lint": 2.1},
                "artifact_fingerprint": "ff00",
            }
        ),
        encoding="utf-8",
    )
    (trials_dir / "nested" / "s3-01.json").write_text(
        json.dumps(
            {
                "mode": "rq2",
                "scenario": "S3_freshness_slo",
                "trial_id": "s3-01",
                "commit_sha": "deadbeef",
                "run_id": "101",
                "valid": True,
                "detected": True,
                "detection_seconds": 0.4,
                "recovered": True,
                "recovery_seconds": 0.5,
            }
        ),
        encoding="utf-8",
    )

    out_json = tmp_path / "out" / "summary.json"
    out_csv = tmp_path / "out" / "trials.csv"
    out_md = tmp_path / "out" / "summary.md"
    script = Path(__file__).resolve().parents[1] / "scripts" / "analyze_trials.py"

    proc = subprocess.run(
        [
            sys.executable,
            str(script),
            "--input-dir",
            str(trials_dir),
            "--out-json",
            str(out_json),
            "--out-csv",
            str(out_csv),
            "--summary-md",
            str(out_md),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc.returncode == 0, proc.stderr

    summary = json.loads(out_json.read_text(encoding="utf-8"))
    assert summary["rq1"]["rebuild_success_count"] == 1
    assert summary["rq2"]["S3_freshness_slo"]["detected_count"] == 1

    with out_csv.open(encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    assert len(rows) == 2
    assert {r["trial_id"] for r in rows} == {"rq1-01", "s3-01"}

    md_text = out_md.read_text(encoding="utf-8")
    assert "Protocol 0016" in md_text
    assert "S3_freshness_slo" in md_text
