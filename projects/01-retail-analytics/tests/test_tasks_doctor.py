"""Tests for `tasks.py doctor --strict` without touching the environment."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from subprocess import CompletedProcess

import pytest

REPO = Path(__file__).resolve().parents[3]


def _load_tasks():
    spec = importlib.util.spec_from_file_location("tasks_module", REPO / "tasks.py")
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_doctor_default_succeeds_with_missing_tools(monkeypatch: pytest.MonkeyPatch) -> None:
    tasks = _load_tasks()
    monkeypatch.setattr(tasks.shutil, "which", lambda _name: None)
    assert tasks.task_doctor() is None


def test_doctor_strict_fails_when_required_tool_is_missing(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    tasks = _load_tasks()
    monkeypatch.setattr(
        tasks.shutil,
        "which",
        lambda name: None if name == "docker" else f"/fake/{name}",
    )
    monkeypatch.setattr(
        tasks.subprocess,
        "run",
        lambda cmd, **kwargs: CompletedProcess(cmd, 0, stdout="fake 1.0\n", stderr=""),
    )
    with pytest.raises(SystemExit) as excinfo:
        tasks.task_doctor(["--strict"])
    assert excinfo.value.code == 1


def test_doctor_strict_passes_when_required_tools_exist(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    tasks = _load_tasks()
    monkeypatch.setattr(tasks.shutil, "which", lambda name: f"/fake/{name}")
    monkeypatch.setattr(
        tasks.subprocess,
        "run",
        lambda cmd, **kwargs: CompletedProcess(cmd, 0, stdout="fake 1.0\n", stderr=""),
    )
    assert tasks.task_doctor(["--strict"]) is None


def test_doctor_strict_ignores_optional_quarto(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    tasks = _load_tasks()
    monkeypatch.setattr(
        tasks.shutil,
        "which",
        lambda name: None if name == "quarto" else f"/fake/{name}",
    )
    monkeypatch.setattr(
        tasks.subprocess,
        "run",
        lambda cmd, **kwargs: CompletedProcess(cmd, 0, stdout="fake 1.0\n", stderr=""),
    )
    assert tasks.task_doctor(["--strict"]) is None


def test_doctor_rejects_unknown_option(monkeypatch: pytest.MonkeyPatch) -> None:
    tasks = _load_tasks()
    with pytest.raises(SystemExit) as excinfo:
        tasks.task_doctor(["--bogus"])
    assert excinfo.value.code == 2
