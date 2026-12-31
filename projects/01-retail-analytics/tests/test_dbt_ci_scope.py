"""Offline contract tests for the SLM dbt CI task and its raw loader.

No network or database is used. These tests pin the `_ci` database guard, the
exact loader + dbt command, the `raw.slm_*` column contracts, and the fact that
the SLM dbt lineage depends only on the pinned SLM snapshots (no Olist/other
raw tables and no extra fixture).
"""

from __future__ import annotations

import fnmatch
import importlib.util
import re
import sys
from pathlib import Path
from types import ModuleType

import pytest

REPO = Path(__file__).resolve().parents[3]
TASKS_PY = REPO / "tasks.py"
DBT_DIR = REPO / "projects" / "01-retail-analytics" / "dbt_project"
SLM_PROJECT = REPO / "projects" / "09-slm-viability"


def _load_tasks() -> ModuleType:
    spec = importlib.util.spec_from_file_location("tasks_under_ci_scope_test", TASKS_PY)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


tasks = _load_tasks()


def _capture_run(monkeypatch: pytest.MonkeyPatch) -> list[list[str]]:
    calls: list[list[str]] = []

    def fake_run(cmd: list[str], **kwargs: object) -> int:
        calls.append([str(part) for part in cmd])
        return 0

    monkeypatch.setattr(tasks, "run", fake_run)
    return calls


@pytest.mark.parametrize("task_name", ["task_dbt_ci", "task_ci_exports", "task_slm_dbt_ci"])
@pytest.mark.parametrize("database", ["olist", "", "olist_ci_backup", "CI"])
def test_ci_tasks_refuse_database_not_ending_in_ci(
    monkeypatch: pytest.MonkeyPatch, task_name: str, database: str
) -> None:
    calls = _capture_run(monkeypatch)
    monkeypatch.setenv("POSTGRES_DB", database)

    with pytest.raises(SystemExit, match="_ci"):
        getattr(tasks, task_name)()

    assert calls == []


@pytest.mark.parametrize("task_name", ["task_dbt_ci", "task_ci_exports", "task_slm_dbt_ci"])
def test_ci_tasks_refuse_when_postgres_db_is_missing(
    monkeypatch: pytest.MonkeyPatch, task_name: str
) -> None:
    calls = _capture_run(monkeypatch)
    monkeypatch.delenv("POSTGRES_DB", raising=False)

    with pytest.raises(SystemExit, match="_ci"):
        getattr(tasks, task_name)()

    assert calls == []


def test_slm_dbt_ci_loads_snapshots_then_builds_only_slm_scope(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = _capture_run(monkeypatch)
    monkeypatch.setenv("POSTGRES_DB", "olist_ci")

    tasks.task_slm_dbt_ci()

    assert tasks.SLM_DBT_SELECTOR == "stg_slm_*+"
    assert calls == [
        [sys.executable, str(SLM_PROJECT / "scripts" / "load_slm.py")],
        [
            "dbt",
            *tasks.CI_WARNINGS,
            "build",
            "--project-dir",
            str(DBT_DIR),
            "--profiles-dir",
            str(DBT_DIR),
            "--select",
            "stg_slm_*+",
        ],
    ]


def test_slm_dbt_ci_task_is_registered_without_extra_args() -> None:
    assert "slm-dbt-ci" in tasks.TASKS
    assert "slm-dbt-ci" not in tasks.TASKS_ACCEPTING_EXTRA_ARGS


def test_olist_fixture_build_still_excludes_slm_models() -> None:
    assert {
        "stg_slm_models+",
        "stg_slm_benchmarks+",
        "stg_slm_sweeps+",
        "stg_slm_cost_tariffs+",
    }.issubset(set(tasks.CI_EXCLUDE))


def test_dbt_ci_excludes_only_slm_while_the_olist_build_excludes_every_other_project(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = _capture_run(monkeypatch)
    monkeypatch.setenv("POSTGRES_DB", "olist_ci")

    tasks.task_dbt_ci()
    loads = [Path(call[1]).name for call in calls if call[0] == sys.executable]
    assert loads == ["load_raw.py", "load_ci_fixtures.py"]
    for call in calls[2:]:
        assert call[call.index("--exclude") + 1 :] == tasks.CI_EXCLUDE
    assert all(name.startswith("stg_slm_") for name in tasks.CI_EXCLUDE)

    calls.clear()
    tasks.task_dbt_build(["--olist"])
    assert calls[0][calls[0].index("--exclude") + 1 :] == tasks.OLIST_EXCLUDE
    staging = {path.stem for path in (DBT_DIR / "models" / "staging").glob("stg_*.sql")}
    other = ("stg_slm_", "stg_cvm_", "stg_focus_", "stg_pix_", "stg_sgs_", "stg_ibge_")
    assert set(tasks.OLIST_EXCLUDE) == {f"{name}+" for name in staging if name.startswith(other)}


def test_slm_frames_match_dbt_raw_contracts() -> None:
    from slm_viability.ingest import (
        RAW_SLM_BENCHMARKS_COLUMNS,
        RAW_SLM_COST_TARIFFS_COLUMNS,
        RAW_SLM_MODELS_COLUMNS,
        RAW_SLM_SWEEPS_COLUMNS,
    )
    from slm_viability.load import RAW_COLUMN_CONTRACTS, to_frames

    expected = {
        "slm_models": RAW_SLM_MODELS_COLUMNS,
        "slm_benchmarks": RAW_SLM_BENCHMARKS_COLUMNS,
        "slm_sweeps": RAW_SLM_SWEEPS_COLUMNS,
        "slm_cost_tariffs": RAW_SLM_COST_TARIFFS_COLUMNS,
    }
    assert expected == RAW_COLUMN_CONTRACTS

    frames = to_frames()
    assert set(frames) == set(expected)
    for table, columns in expected.items():
        assert list(frames[table].columns) == list(columns)
        assert len(frames[table]) > 0


@pytest.mark.parametrize("schema", ["", "raw; drop schema analytics", "Raw"])
def test_load_raw_rejects_unsafe_schema_before_connecting(schema: str) -> None:
    from slm_viability.load import load_raw

    with pytest.raises(ValueError, match="invalid schema"):
        load_raw(None, {}, schema=schema)  # type: ignore[arg-type]


def test_load_raw_rejects_columns_outside_contract_before_connecting() -> None:
    import pandas as pd
    from slm_viability.load import load_raw

    frames = {"slm_models": pd.DataFrame({"model_id": ["only-one-column"]})}
    with pytest.raises(ValueError, match="DataFrame columns do not match"):
        load_raw(None, frames)  # type: ignore[arg-type]


def test_slm_dbt_lineage_uses_only_slm_tables_and_models() -> None:
    from slm_viability.load import RAW_COLUMN_CONTRACTS

    model_dir = DBT_DIR / "models"
    slm_models = sorted(
        path for path in model_dir.rglob("*.sql") if path.name.startswith(("stg_slm_", "mart_slm_"))
    )
    model_names = {path.stem for path in slm_models}
    assert model_names == {
        "stg_slm_models",
        "stg_slm_benchmarks",
        "stg_slm_sweeps",
        "stg_slm_cost_tariffs",
        "mart_slm_pareto_frontier",
        "mart_slm_sweep_envelope",
        "mart_slm_tco_baseline",
    }
    staging_names = {name for name in model_names if name.startswith("stg_slm_")}
    assert all(fnmatch.fnmatchcase(name, "stg_slm_*") for name in staging_names)

    slm_tests = sorted((DBT_DIR / "tests").glob("assert_slm_*.sql"))
    assert {path.stem for path in slm_tests} == {
        "assert_slm_positive_throughput",
        "assert_slm_provenance_sha256_valid",
        "assert_slm_tco_tariff_costs_consistent",
        "assert_slm_vram_within_physical_ceiling",
    }

    slm_sources = [
        *slm_models,
        *slm_tests,
        DBT_DIR / "models" / "staging" / "_slm__unit_tests.yml",
    ]
    source_re = re.compile(r"source\(\s*['\"]([^'\"]+)['\"]\s*,\s*['\"]([^'\"]+)['\"]\s*\)")
    ref_re = re.compile(r"ref\(\s*['\"]([^'\"]+)['\"]\s*\)")
    for path in slm_sources:
        text = path.read_text(encoding="utf-8")
        for schema, table in source_re.findall(text):
            assert schema == "slm_raw", path
            assert table in RAW_COLUMN_CONTRACTS, (path, table)
        for ref in ref_re.findall(text):
            assert ref in model_names, (path, ref)
