"""Tests for Prometheus metrics emitted by Project 07 scripts and alert coverage."""

from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path
from types import ModuleType

import pytest
from reliability import harness

PROJECT = Path(__file__).resolve().parents[1]
SCRIPTS = PROJECT / "scripts"
ALERTS_PATH = PROJECT / "observability" / "prometheus" / "alerts.yml"
SUMMARY_PATH = PROJECT / "reports" / "reliability_summary.json"


def _load_script(filename: str) -> ModuleType:
    module_name = f"p07_{filename.removesuffix('.py')}"
    spec = importlib.util.spec_from_file_location(module_name, SCRIPTS / filename)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _assert_metric_block(text: str, name: str, sample: str) -> None:
    assert f"# HELP {name} " in text
    assert f"# TYPE {name} gauge" in text
    assert sample in text


def test_fingerprint_match_metric_is_honest_about_missing_reference() -> None:
    trial = {
        "mode": "rq1",
        "trial_id": "rq1-01",
        "valid": True,
        "rebuild_success": True,
        "artifact_fingerprint": "a" * 64,
    }

    matching = harness.format_prometheus_metrics(trial, reference_fingerprint="a" * 64)
    _assert_metric_block(
        matching,
        "pipeline_fingerprint_match",
        'pipeline_fingerprint_match{trial_id="rq1-01"} 1',
    )

    mismatch = harness.format_prometheus_metrics(trial, reference_fingerprint="b" * 64)
    _assert_metric_block(
        mismatch,
        "pipeline_fingerprint_match",
        'pipeline_fingerprint_match{trial_id="rq1-01"} 0',
    )

    assert "pipeline_fingerprint_match" not in harness.format_prometheus_metrics(trial)

    no_fingerprint = harness.format_prometheus_metrics(
        {**trial, "artifact_fingerprint": None}, reference_fingerprint="a" * 64
    )
    assert "pipeline_fingerprint_match" not in no_fingerprint

    rq2 = {
        "mode": "rq2",
        "scenario": "S2_fixture_schema",
        "trial_id": "s2-01",
        "valid": True,
        "detected": True,
        "recovered": True,
    }
    assert "pipeline_fingerprint_match" not in harness.format_prometheus_metrics(
        rq2, reference_fingerprint="a" * 64
    )


def test_run_trial_cli_passes_reference_fingerprint_to_prom_output(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    module = _load_script("run_trial.py")
    monkeypatch.setattr(
        module,
        "run_rq1_trial",
        lambda *a, **kw: {
            "mode": "rq1",
            "trial_id": "rq1-01",
            "valid": True,
            "rebuild_success": True,
            "rebuild_seconds": 1.0,
            "stage_seconds": {"lint": 0.1},
            "artifact_fingerprint": "a" * 64,
        },
    )

    out_json = tmp_path / "trial.json"
    out_prom = tmp_path / "trial.prom"
    rc = module.main(
        [
            "--mode",
            "rq1",
            "--trial-id",
            "rq1-01",
            "--out",
            str(out_json),
            "--prom-out",
            str(out_prom),
            "--reference-fingerprint",
            "b" * 64,
        ]
    )
    assert rc == 0
    prom = out_prom.read_text(encoding="utf-8")
    _assert_metric_block(
        prom,
        "pipeline_fingerprint_match",
        'pipeline_fingerprint_match{trial_id="rq1-01"} 0',
    )

    out_no_ref = tmp_path / "trial-no-ref.prom"
    module.main(
        [
            "--mode",
            "rq1",
            "--trial-id",
            "rq1-01",
            "--out",
            str(tmp_path / "trial-no-ref.json"),
            "--prom-out",
            str(out_no_ref),
        ]
    )
    assert "pipeline_fingerprint_match" not in out_no_ref.read_text(encoding="utf-8")


def test_analyze_trials_out_prom_writes_unique_fingerprint_count(tmp_path: Path) -> None:
    module = _load_script("analyze_trials.py")

    committed = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    text = module.format_prometheus_metrics(committed)
    _assert_metric_block(
        text,
        "pipeline_fingerprint_unique_count",
        "pipeline_fingerprint_unique_count 1",
    )

    input_dir = tmp_path / "trials"
    input_dir.mkdir()
    for index, fingerprint in enumerate(("a" * 64, "b" * 64), start=1):
        (input_dir / f"rq1-{index:02d}.json").write_text(
            json.dumps(
                {
                    "mode": "rq1",
                    "trial_id": f"rq1-{index:02d}",
                    "valid": True,
                    "rebuild_success": True,
                    "rebuild_seconds": 1.0,
                    "artifact_fingerprint": fingerprint,
                }
            ),
            encoding="utf-8",
        )

    out_prom = tmp_path / "out" / "metrics.prom"
    rc = module.main(
        [
            "--input-dir",
            str(input_dir),
            "--out-json",
            str(tmp_path / "out" / "summary.json"),
            "--out-csv",
            str(tmp_path / "out" / "trials.csv"),
            "--out-prom",
            str(out_prom),
        ]
    )
    assert rc == 0
    _assert_metric_block(
        out_prom.read_text(encoding="utf-8"),
        "pipeline_fingerprint_unique_count",
        "pipeline_fingerprint_unique_count 2",
    )


def test_analyze_trials_check_rejects_out_prom_without_writing(tmp_path: Path) -> None:
    module = _load_script("analyze_trials.py")
    with pytest.raises(SystemExit) as error:
        module.main(["--check", "--out-prom", str(tmp_path / "metrics.prom")])
    assert error.value.code == 2
    assert not list(tmp_path.iterdir())


def test_focus_freshness_prom_metric_and_unknown_age(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    module = _load_script("check_focus_freshness.py")

    known = module.format_prometheus_metrics({"age_days": 21})
    _assert_metric_block(
        known,
        "pipeline_focus_freshness_age_days",
        "pipeline_focus_freshness_age_days 21",
    )
    assert "pipeline_focus_freshness_age_days" not in module.format_prometheus_metrics(
        {"age_days": None}
    )

    class _Engine:
        def dispose(self) -> None:
            return None

    monkeypatch.setattr(module, "create_engine", lambda *a, **kw: _Engine())
    stale = {
        "latest_survey_date": "2026-12-09",
        "age_days": 21,
        "slo_max_age_days": 14,
        "breached": True,
    }
    monkeypatch.setattr(module, "check_focus_freshness", lambda *a, **kw: stale)
    out_prom = tmp_path / "fresh" / "freshness.prom"
    rc = module.main(["--out-prom", str(out_prom)])
    assert rc == 1
    _assert_metric_block(
        out_prom.read_text(encoding="utf-8"),
        "pipeline_focus_freshness_age_days",
        "pipeline_focus_freshness_age_days 21",
    )

    monkeypatch.setattr(
        module,
        "check_focus_freshness",
        lambda *a, **kw: {**stale, "latest_survey_date": None, "age_days": None},
    )
    unknown_prom = tmp_path / "fresh" / "unknown.prom"
    rc = module.main(["--out-prom", str(unknown_prom)])
    assert rc == 1
    assert unknown_prom.read_text(encoding="utf-8") == ""


def _alert_metric_names() -> set[str]:
    names: set[str] = set()
    for line in ALERTS_PATH.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith("expr:"):
            expression = stripped.removeprefix("expr:")
            names.update(re.findall(r"\bpipeline_[a-z0-9_]+\b", expression))
    return names


def _emitted_metric_names() -> set[str]:
    rq1 = harness.format_prometheus_metrics(
        {
            "mode": "rq1",
            "trial_id": "rq1-01",
            "valid": True,
            "rebuild_success": True,
            "rebuild_seconds": 1.0,
            "stage_seconds": {"lint": 0.1},
            "artifact_fingerprint": "a" * 64,
        },
        reference_fingerprint="a" * 64,
    )
    rq2 = harness.format_prometheus_metrics(
        {
            "mode": "rq2",
            "scenario": "S1_backup_integrity",
            "trial_id": "s1-01",
            "valid": True,
            "detected": True,
            "detection_seconds": 0.1,
            "recovered": True,
            "recovery_seconds": 0.2,
        }
    )
    analyze = _load_script("analyze_trials.py")
    aggregate = analyze.format_prometheus_metrics({"rq1": {"fingerprint_unique_count": 1}})
    freshness = _load_script("check_focus_freshness.py")
    fresh = freshness.format_prometheus_metrics({"age_days": 3})

    emitted: set[str] = set()
    for text in (rq1, rq2, aggregate, fresh):
        for line in text.splitlines():
            if not line or line.startswith("#"):
                continue
            match = re.match(r"([a-zA-Z_:][a-zA-Z0-9_:]*)", line)
            if match:
                emitted.add(match.group(1))
    return emitted


def test_every_metric_used_in_alerts_is_emitted_by_a_writer() -> None:
    alert_metrics = _alert_metric_names()
    assert alert_metrics == {
        "pipeline_rebuild_success",
        "pipeline_fingerprint_unique_count",
        "pipeline_fingerprint_match",
        "pipeline_fault_detected",
        "pipeline_focus_freshness_age_days",
    }
    assert alert_metrics <= _emitted_metric_names()
