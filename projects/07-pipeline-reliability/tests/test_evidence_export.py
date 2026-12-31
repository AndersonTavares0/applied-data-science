"""Tests for the repository-derived engineering evidence exporter."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from typing import Any

import yaml

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "web" / "scripts" / "export_evidence.py"
COMMITTED = REPO / "web" / "src" / "data" / "evidence.json"


def _load_module() -> Any:
    spec = importlib.util.spec_from_file_location("export_evidence", SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


export_evidence = _load_module()


def test_on_key_is_parsed_through_yaml_true_boolean(tmp_path: Path) -> None:
    workflows = tmp_path / "workflows"
    workflows.mkdir()
    (workflows / "weekly.yml").write_text(
        """name: Weekly refresh
on:
  schedule:
    - cron: "17 6 * * 1"
    - cron: "0 0 1 * *"
  workflow_dispatch:
""",
        encoding="utf-8",
    )
    (workflows / "manual.yml").write_text(
        """name: Manual only
on:
  workflow_dispatch:
""",
        encoding="utf-8",
    )

    raw = yaml.safe_load((workflows / "weekly.yml").read_text(encoding="utf-8"))
    assert True in raw
    assert "on" not in raw

    scheduled = export_evidence.read_scheduled_workflows(workflows)
    assert scheduled == [
        {
            "name": "Weekly refresh",
            "file": "weekly.yml",
            "crons": ["17 6 * * 1", "0 0 1 * *"],
        }
    ]


def test_generic_test_counting_on_small_schema(tmp_path: Path) -> None:
    models_dir = tmp_path / "models"
    models_dir.mkdir()
    (models_dir / "schema.yml").write_text(
        """version: 2
models:
  - name: example_model
    data_tests:
      - not_empty
    tests:
      - model_assertion
    columns:
      - name: id
        data_tests: [unique, not_null]
      - name: status
        data_tests:
          - accepted_values:
              arguments:
                values: [open, closed]
      - name: legacy_count
        tests:
          - not_null
unit_tests:
  - name: example_model_scales
    model: example_model
  - name: example_model_nulls
    model: example_model
""",
        encoding="utf-8",
    )

    generic, unit = export_evidence.count_declared_tests(models_dir)
    assert generic == 6
    assert unit == 2


def test_check_detects_drift_without_writing(monkeypatch: Any, tmp_path: Path, capsys: Any) -> None:
    target = tmp_path / "evidence.json"
    stale = '{"stale": true}\n'
    target.write_text(stale, encoding="utf-8")
    monkeypatch.setattr(export_evidence, "OUT_PATH", target)

    assert export_evidence.main(["--check"]) == 1
    assert target.read_text(encoding="utf-8") == stale
    assert "drifted" in capsys.readouterr().out


def test_committed_evidence_is_current() -> None:
    payload = export_evidence.build_evidence(REPO)
    assert COMMITTED.exists()
    assert COMMITTED.read_text(encoding="utf-8") == export_evidence._serialize(payload)
    assert export_evidence.main(["--check"]) == 0
