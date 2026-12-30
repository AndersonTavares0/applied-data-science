"""The Project 05/06/08 CI fixtures and the export structure check, offline."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import ModuleType

import pytest

PROJECTS = Path(__file__).resolve().parents[2]
SCRIPTS = PROJECTS / "01-retail-analytics" / "scripts"


def _load(name: str) -> ModuleType:
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / f"{name}.py")
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


fixtures = _load("load_ci_fixtures")
exports = _load("check_ci_exports")


@pytest.mark.parametrize("module", [fixtures, exports])
def test_scripts_refuse_a_database_not_ending_in_ci(
    module: ModuleType, monkeypatch: pytest.MonkeyPatch
) -> None:
    from retail.config import Settings

    def fail(*args: object, **kwargs: object) -> None:
        raise AssertionError("touched the database")

    monkeypatch.setattr(module, "get_settings", lambda: Settings(postgres_db="olist"))
    monkeypatch.setattr(module, "build_engine", fail)
    if module is fixtures:
        monkeypatch.setattr(module, "load_focus", fail)
    assert module.main() == 1


def test_fixtures_are_small_and_marked_synthetic() -> None:
    folders = (fixtures.FOCUS_FIXTURE, fixtures.CVM_FIXTURE, fixtures.PIX_FIXTURE)
    files = [path for folder in folders for path in folder.iterdir()]
    assert len(files) == 10
    assert all(len(path.read_text(encoding="utf-8").splitlines()) < 100 for path in files)

    for path in fixtures.CVM_FIXTURE.glob("*.csv"):
        assert all("SYNTHETIC" in line for line in path.read_text("utf-8").splitlines()[1:]), path
    cities = json.loads((fixtures.PIX_FIXTURE / "pix_municipality.json").read_text("utf-8"))
    assert all((row["Municipio"] or "SYNTHETIC").startswith("SYNTHETIC") for row in cities)


def test_pack_cvm_round_trips_through_the_project_loader(tmp_path: Path) -> None:
    from cvm.load import STATEMENTS, cad_rows, dfp_rows, resolve_sources

    fixtures.pack_cvm(fixtures.CVM_FIXTURE, tmp_path)
    zips, cad = resolve_sources(tmp_path)

    for table, statement in STATEMENTS.items():
        source = (fixtures.CVM_FIXTURE / f"{statement}.csv").read_text("utf-8").splitlines()[1:]
        kept = [line for line in source if ";1.01;" not in line]  # the loader drops other accounts
        assert sorted(";".join(row[:-2]) for row in dfp_rows(table, zips)) == sorted(kept)
    assert "Crédito Imobiliário" in {row[8] for row in cad_rows(cad)}


def test_shape_check_ignores_values_and_accepts_partial_nulls() -> None:
    committed = {"rows": [{"n": 1, "month": "2018-01"}], "total": 2}
    fresh = {"rows": [{"n": None, "month": "x"}, {"n": 0.5, "month": "y"}], "total": 9}
    assert exports.shape_errors(fresh, committed) == []


@pytest.mark.parametrize(
    "fresh",
    [
        {"rows": []},
        {"rows": [{}]},
        {"rows": [{"n": None}]},
        {"rows": [{"n": "1"}]},
        {"rows": [{"n": True}]},
        {"rows": [{"n": 1, "extra": 1}]},
        {},
    ],
)
def test_shape_check_reports_structural_drift(fresh: dict) -> None:
    assert exports.shape_errors(fresh, {"rows": [{"n": 1}]})
