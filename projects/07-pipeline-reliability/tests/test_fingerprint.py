"""Offline unit tests for deterministic artifact fingerprinting."""

from __future__ import annotations

import datetime as dt
from decimal import Decimal
from pathlib import Path
from typing import Any

from reliability.fingerprint import canonical_fingerprint, compute_marts_fingerprint


class _FakeResult:
    def __init__(self, columns: list[str], rows: list[tuple[Any, ...]]) -> None:
        self._columns = columns
        self._rows = rows

    def keys(self) -> list[str]:
        return self._columns

    def fetchall(self) -> list[tuple[Any, ...]]:
        return self._rows


class _FakeConnection:
    def __init__(self, tables: dict[str, tuple[list[str], list[tuple[Any, ...]]]]) -> None:
        self._tables = tables

    def __enter__(self) -> _FakeConnection:
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def execute(self, statement: Any, params: dict[str, Any] | None = None) -> _FakeResult:
        sql = str(statement)
        if "information_schema.tables" in sql:
            return _FakeResult(["table_name"], [(name,) for name in sorted(self._tables)])
        for name, (cols, rows) in self._tables.items():
            if f'"{name}"' in sql:
                return _FakeResult(cols, rows)
        raise AssertionError(f"Unexpected SQL: {sql}")


class _FakeEngine:
    def __init__(self, tables: dict[str, tuple[list[str], list[tuple[Any, ...]]]]) -> None:
        self._tables = tables

    def connect(self) -> _FakeConnection:
        return _FakeConnection(self._tables)


def test_canonical_fingerprint_order_invariance() -> None:
    tables_a = {
        "fct_orders": (
            ["order_id", "amount", "delivered_at"],
            [
                ("o-2", Decimal("25.50"), dt.date(2018, 1, 2)),
                ("o-1", Decimal("10.00"), dt.date(2018, 1, 1)),
            ],
        ),
        "dim_customers": (
            ["customer_unique_id", "state"],
            [("c-1", "SP")],
        ),
    }
    tables_b = {
        "dim_customers": (
            ["state", "customer_unique_id"],
            [("SP", "c-1")],
        ),
        "fct_orders": (
            ["delivered_at", "order_id", "amount"],
            [
                (dt.date(2018, 1, 1), "o-1", Decimal("10.00")),
                (dt.date(2018, 1, 2), "o-2", Decimal("25.50")),
            ],
        ),
    }
    json_a = {"b.json": b'{"x":2}', "a.json": b'{"x":1}'}
    json_b = {"a.json": b'{"x":1}', "b.json": b'{"x":2}'}

    fp_a = canonical_fingerprint(tables_a, json_a)
    fp_b = canonical_fingerprint(tables_b, json_b)
    assert fp_a == fp_b
    assert len(fp_a) == 64


def test_canonical_fingerprint_detects_mutations() -> None:
    base_tables = {"t": (["id", "val"], [(1, "a"), (2, None)])}
    base_json = {"p01.json": b"{}"}
    base_fp = canonical_fingerprint(base_tables, base_json)

    assert (
        canonical_fingerprint({"t": (["id", "val"], [(1, "b"), (2, None)])}, base_json) != base_fp
    )
    assert canonical_fingerprint(base_tables, {"p01.json": b'{"k":1}'}) != base_fp
    assert canonical_fingerprint(base_tables, {"p02.json": b"{}"}) != base_fp


def test_canonical_fingerprint_normalizes_negative_zero_and_bytes() -> None:
    fp1 = canonical_fingerprint({"t": (["x", "b"], [(-0.0, b"\x00\xff")])}, {})
    fp2 = canonical_fingerprint({"t": (["x", "b"], [(0.0, memoryview(b"\x00\xff"))])}, {})
    assert fp1 == fp2


def test_compute_marts_fingerprint_offline(tmp_path: Path) -> None:
    (tmp_path / "p01.json").write_text('{"ok": true}\n', encoding="utf-8")
    (tmp_path / "p02.json").write_text('{"ok": true}\n', encoding="utf-8")
    (tmp_path / "ignore.txt").write_text("not json", encoding="utf-8")

    engine = _FakeEngine(
        {
            "mart_b": (["id", "score"], [(2, 5), (1, 4)]),
            "mart_a": (["k"], [("v",)]),
        }
    )

    result = compute_marts_fingerprint(engine, tmp_path)  # type: ignore[arg-type]
    assert len(result["sha256"]) == 64
    assert result["mart_tables"] == ["mart_a", "mart_b"]
    assert result["web_data_files"] == ["p01.json", "p02.json"]
