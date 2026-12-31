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


# ---------------------------------------------------------------------------
# Recompute the committed summary from the committed CSV (offline)
# ---------------------------------------------------------------------------

ANALYZE_SCRIPT = REPO / "projects" / "07-pipeline-reliability" / "scripts" / "analyze_trials.py"
TRIALS_CSV_PATH = (
    REPO / "projects" / "07-pipeline-reliability" / "reports" / "reliability_trials.csv"
)


def _load_analyze_module():
    import importlib.util

    spec = importlib.util.spec_from_file_location("p07_analyze_trials", ANALYZE_SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _parse_bool(value: str) -> bool | None:
    if value == "":
        return None
    assert value in {"True", "False"}, value
    return value == "True"


def _parse_float(value: str) -> float | None:
    return None if value == "" else float(value)


def _trials_from_csv() -> tuple[list[dict], list[dict]]:
    import csv

    with TRIALS_CSV_PATH.open(encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))
    assert rows, "reliability_trials.csv must not be empty"
    trials = []
    for row in rows:
        trial: dict = {}
        for key, value in row.items():
            if key in {"valid", "rebuild_success", "detected", "recovered"}:
                trial[key] = _parse_bool(value)
            elif key in {"rebuild_seconds", "detection_seconds", "recovery_seconds"}:
                trial[key] = _parse_float(value)
            else:
                trial[key] = value if value != "" else None
        trials.append(trial)
    rq1 = [trial for trial in trials if trial["mode"] == "rq1"]
    rq2 = [trial for trial in trials if trial["mode"] == "rq2"]
    return rq1, rq2


def test_summary_json_recomputes_from_trials_csv_offline() -> None:
    from reliability.stats import summarize_study

    module = _load_analyze_module()
    rq1_trials, rq2_trials = _trials_from_csv()
    summary = summarize_study(rq1_trials, rq2_trials)
    committed = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))

    assert summary["protocol_version"] == committed["protocol_version"]
    rq1_keys = {
        "total_trials",
        "valid_trials",
        "invalid_trials",
        "rebuild_success_count",
        "rebuild_success_rate",
        "rebuild_success_ci95",
        "rebuild_seconds",
        "unique_fingerprints",
        "fingerprint_unique_count",
        "all_fingerprints_match",
    }
    for key in sorted(rq1_keys):
        assert summary["rq1"][key] == committed["rq1"][key], f"rq1.{key}"
    assert [t["trial_id"] for t in rq1_trials] == [
        t["trial_id"] for t in committed["rq1"]["trials"]
    ]

    rq2_keys = {
        "total_trials",
        "valid_trials",
        "invalid_trials",
        "detected_count",
        "detection_rate",
        "detection_ci95",
        "detection_seconds",
        "recovered_count",
        "recovery_rate",
        "recovery_ci95",
        "recovery_seconds",
    }
    assert set(summary["rq2"]) == set(committed["rq2"]) == set(EXPECTED_SCENARIOS)
    for scenario in EXPECTED_SCENARIOS:
        for key in sorted(rq2_keys):
            assert summary["rq2"][scenario][key] == committed["rq2"][scenario][key], (
                f"rq2.{scenario}.{key}"
            )

    assert module.trial_count_mismatches(rq1_trials, rq2_trials) == []
    module.validate_trial_counts(rq1_trials, rq2_trials)


def test_web_export_p07_recomputes_from_trials_csv_offline() -> None:
    from reliability.stats import summarize_study

    rq1_trials, rq2_trials = _trials_from_csv()
    summary = summarize_study(rq1_trials, rq2_trials)
    exported = json.loads(WEB_EXPORT_PATH.read_text(encoding="utf-8"))

    assert exported["protocol_version"] == summary["protocol_version"]
    e_rq1 = exported["rq1"]
    s_rq1 = summary["rq1"]
    assert e_rq1["n_valid"] == s_rq1["valid_trials"]
    assert e_rq1["n_invalid"] == s_rq1["invalid_trials"]
    assert e_rq1["n_success"] == s_rq1["rebuild_success_count"]
    assert e_rq1["success_rate"] == s_rq1["rebuild_success_rate"]
    assert e_rq1["ci_low"] == s_rq1["rebuild_success_ci95"][0]
    assert e_rq1["ci_high"] == s_rq1["rebuild_success_ci95"][1]
    assert e_rq1["rebuild_median_s"] == s_rq1["rebuild_seconds"]["median"]
    assert e_rq1["rebuild_q25_s"] == s_rq1["rebuild_seconds"]["q25"]
    assert e_rq1["rebuild_q75_s"] == s_rq1["rebuild_seconds"]["q75"]
    assert e_rq1["rebuild_iqr_s"] == s_rq1["rebuild_seconds"]["iqr"]
    assert e_rq1["rebuild_min_s"] == s_rq1["rebuild_seconds"]["min"]
    assert e_rq1["rebuild_max_s"] == s_rq1["rebuild_seconds"]["max"]
    assert e_rq1["fingerprint_unique_count"] == s_rq1["fingerprint_unique_count"]
    assert e_rq1["artifact_fingerprint"] == s_rq1["unique_fingerprints"][0]

    for row in exported["rq2"]:
        scenario = row["scenario"]
        ref = summary["rq2"][scenario]
        assert row["n_valid"] == ref["valid_trials"]
        assert row["n_detected"] == ref["detected_count"]
        assert row["n_recovered"] == ref["recovered_count"]
        assert row["detection_ci_low"] == ref["detection_ci95"][0]
        assert row["detection_ci_high"] == ref["detection_ci95"][1]
        assert row["recovery_ci_low"] == ref["recovery_ci95"][0]
        assert row["recovery_ci_high"] == ref["recovery_ci95"][1]
        assert row["detection_median_s"] == ref["detection_seconds"]["median"]
        assert row["detection_min_s"] == ref["detection_seconds"]["min"]
        assert row["detection_max_s"] == ref["detection_seconds"]["max"]
        assert row["recovery_median_s"] == ref["recovery_seconds"]["median"]
        assert row["recovery_min_s"] == ref["recovery_seconds"]["min"]
        assert row["recovery_max_s"] == ref["recovery_seconds"]["max"]


def test_analyze_trials_fails_on_missing_or_corrupt_inputs(tmp_path: Path) -> None:
    module = _load_analyze_module()

    with pytest.raises(module.TrialInputError, match="does not exist"):
        module._load_trials(tmp_path / "absent")

    empty = tmp_path / "empty"
    empty.mkdir()
    with pytest.raises(module.TrialInputError, match="no trial JSON"):
        module._load_trials(empty)

    corrupt = tmp_path / "corrupt"
    corrupt.mkdir()
    (corrupt / "rq1-01.json").write_text("{not valid json", encoding="utf-8")
    with pytest.raises(module.TrialInputError, match="invalid JSON"):
        module._load_trials(corrupt)

    non_object = tmp_path / "non_object"
    non_object.mkdir()
    (non_object / "rq1-01.json").write_text("[]", encoding="utf-8")
    with pytest.raises(module.TrialInputError, match="JSON object"):
        module._load_trials(non_object)

    unknown_mode = tmp_path / "unknown_mode"
    unknown_mode.mkdir()
    (unknown_mode / "x.json").write_text(json.dumps({"mode": "other"}), encoding="utf-8")
    with pytest.raises(module.TrialInputError, match="unknown or missing mode"):
        module._load_trials(unknown_mode)


def test_analyze_trials_strict_count_validation() -> None:
    module = _load_analyze_module()
    rq1 = [{"mode": "rq1", "trial_id": f"rq1-{i:02d}"} for i in range(10)]
    rq2 = [
        {
            "mode": "rq2",
            "scenario": scenario,
            "trial_id": f"rq2-{scenario}-{i:02d}",
        }
        for scenario in EXPECTED_SCENARIOS
        for i in range(1, 6)
    ]
    module.validate_trial_counts(rq1, rq2)

    with pytest.raises(module.TrialInputError, match="rq1 expected 10"):
        module.validate_trial_counts(rq1[:-1], rq2)
    missing_s2 = [trial for trial in rq2 if trial["scenario"] != "S2_fixture_schema"] + [
        trial for trial in rq2 if trial["scenario"] == "S2_fixture_schema"
    ][:-1]
    with pytest.raises(module.TrialInputError, match="S2_fixture_schema"):
        module.validate_trial_counts(rq1, missing_s2)
    with pytest.raises(module.TrialInputError, match="unexpected scenario"):
        module.validate_trial_counts(rq1, [*rq2, {"mode": "rq2", "scenario": "S4_extra"}])


def test_check_rebuilds_committed_reports() -> None:
    assert _load_analyze_module().main(["--check"]) == 0


@pytest.mark.parametrize("drift", ["stage", "trial", "duplicate", "mode", "csv", "missing"])
def test_check_rejects_drift_without_rewriting_reports(tmp_path: Path, drift: str) -> None:
    module = _load_analyze_module()
    summary_path = tmp_path / SUMMARY_PATH.name
    csv_path = tmp_path / TRIALS_CSV_PATH.name
    summary = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    csv = TRIALS_CSV_PATH.read_text(encoding="utf-8")
    if drift == "stage":
        # The flat CSV omits stage times, so comparing it alone misses this.
        summary["rq1"]["stage_seconds"]["lint"]["median"] += 1
    elif drift == "trial":
        summary["rq2"][EXPECTED_SCENARIOS[0]]["trials"].pop()
    elif drift == "duplicate":
        # Matching JSON and CSV can still count a trial ID twice.
        summary["rq1"]["trials"][1]["trial_id"] = "rq1-01"
        csv = csv.replace("rq1-02", "rq1-01")
    elif drift == "mode":
        summary["rq1"]["trials"][0]["mode"] = "rq2"
    elif drift == "csv":
        # A changed ID need not move any aggregate.
        csv = csv.replace("rq1-01", "rq1-00")
    summary_path.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    if drift != "missing":
        csv_path.write_text(csv, encoding="utf-8")

    before = {path: path.read_bytes() for path in tmp_path.iterdir()}
    assert module.main(["--check", str(tmp_path)]) == 1
    assert {path: path.read_bytes() for path in tmp_path.iterdir()} == before


def test_check_refuses_to_mix_verification_and_generation(tmp_path: Path) -> None:
    module = _load_analyze_module()
    with pytest.raises(SystemExit) as error:
        module.main(["--check", "--out-json", str(tmp_path / "out.json")])
    assert error.value.code == 2
    assert not list(tmp_path.iterdir())
