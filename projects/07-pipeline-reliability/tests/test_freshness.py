"""Offline unit tests for the Focus freshness SLO check."""

from __future__ import annotations

import datetime as dt
from typing import Any

import pytest
from reliability.freshness import check_focus_freshness


class _FakeResult:
    def __init__(self, value: Any) -> None:
        self._value = value

    def one(self) -> Any:
        return self._value

    def scalar_one(self) -> Any:
        return self._value


class _FakeConnection:
    def __init__(self, latest_date: Any, stg_rows: int, mart_rows: int) -> None:
        self._latest_date = latest_date
        self._stg_rows = stg_rows
        self._mart_rows = mart_rows

    def __enter__(self) -> _FakeConnection:
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def execute(self, statement: Any) -> _FakeResult:
        sql = str(statement).lower()
        if "stg_focus_annual" in sql:
            return _FakeResult((self._latest_date, self._stg_rows))
        if "fct_ipca_forecast_vs_actual" in sql:
            return _FakeResult(self._mart_rows)
        raise AssertionError(f"Unexpected SQL: {sql}")


class _FakeEngine:
    def __init__(self, latest_date: Any, stg_rows: int, mart_rows: int) -> None:
        self._latest_date = latest_date
        self._stg_rows = stg_rows
        self._mart_rows = mart_rows

    def connect(self) -> _FakeConnection:
        return _FakeConnection(self._latest_date, self._stg_rows, self._mart_rows)


def test_fresh_within_slo() -> None:
    today = dt.date(2026, 12, 30)
    engine = _FakeEngine(dt.date(2026, 12, 28), 120, 40)
    result = check_focus_freshness(engine, max_age_days=14, today=today)  # type: ignore[arg-type]

    assert result["latest_survey_date"] == "2026-12-28"
    assert result["age_days"] == 2
    assert result["slo_max_age_days"] == 14
    assert result["stg_focus_annual_rows"] == 120
    assert result["fct_ipca_forecast_vs_actual_rows"] == 40
    assert result["breached"] is False


def test_exact_boundary_is_not_breached() -> None:
    today = dt.date(2026, 12, 30)
    engine = _FakeEngine(dt.date(2026, 12, 16), 10, 5)
    result = check_focus_freshness(engine, max_age_days=14, today=today)  # type: ignore[arg-type]

    assert result["age_days"] == 14
    assert result["breached"] is False


def test_stale_breaches_slo() -> None:
    today = dt.date(2026, 12, 30)
    engine = _FakeEngine(dt.date(2026, 12, 9), 10, 5)
    result = check_focus_freshness(engine, max_age_days=14, today=today)  # type: ignore[arg-type]

    assert result["age_days"] == 21
    assert result["breached"] is True


def test_empty_table_breaches_slo() -> None:
    today = dt.date(2026, 12, 30)
    engine = _FakeEngine(None, 0, 0)
    result = check_focus_freshness(engine, max_age_days=14, today=today)  # type: ignore[arg-type]

    assert result["latest_survey_date"] is None
    assert result["age_days"] is None
    assert result["breached"] is True


def test_coerces_datetime_and_iso_string() -> None:
    today = dt.date(2026, 12, 30)
    dt_engine = _FakeEngine(dt.datetime(2026, 12, 25, 10, 30), 1, 1)
    str_engine = _FakeEngine("2026-12-25", 1, 1)

    res_dt = check_focus_freshness(dt_engine, today=today)  # type: ignore[arg-type]
    res_str = check_focus_freshness(str_engine, today=today)  # type: ignore[arg-type]
    assert res_dt["age_days"] == 5
    assert res_str["age_days"] == 5


def test_negative_max_age_raises() -> None:
    engine = _FakeEngine(dt.date(2026, 12, 28), 1, 1)
    with pytest.raises(ValueError):
        check_focus_freshness(engine, max_age_days=-1)  # type: ignore[arg-type]
