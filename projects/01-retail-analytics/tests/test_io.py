"""Tests for lazy TLS setup and CSV loading in `retail.io`."""

from __future__ import annotations

import csv
import importlib.util
import sys
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import pytest
from retail import io as retail_io
from retail.config import Settings
from retail.datasets import OlistFile
from sqlalchemy import create_engine, text


def _write_csv(path: Path, header: list[str], rows: list[list[str]]) -> OlistFile:
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(header)
        writer.writerows(rows)
    return OlistFile(
        filename=path.name,
        table=path.stem,
        size_bytes=path.stat().st_size,
        min_rows=len(rows),
        description="test fixture",
    )


# ---------------------------------------------------------------------------
# Lazy OS certificate store setup
# ---------------------------------------------------------------------------
def test_import_does_not_inject_os_certificate_store(monkeypatch: pytest.MonkeyPatch) -> None:
    """Importing `retail.io` must not mutate process-global `ssl` state."""
    calls: list[str] = []

    class _FakeTruststore:
        @staticmethod
        def inject_into_ssl() -> None:
            calls.append("injected")

    monkeypatch.setitem(sys.modules, "truststore", _FakeTruststore)
    spec = importlib.util.spec_from_file_location("_retail_io_import_check", retail_io.__file__)
    assert spec is not None and spec.loader is not None
    fresh_module = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, "_retail_io_import_check", fresh_module)
    spec.loader.exec_module(fresh_module)

    assert calls == []
    assert fresh_module.USING_OS_CERTIFICATE_STORE is False


def test_download_file_lazily_initializes_os_certificate_store(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """OS certificate store setup runs once on the first actual download."""
    calls: list[str] = []

    def _fake_use_os_store() -> bool:
        calls.append("called")
        return True

    payload = b"id,value\n1,ok\n"

    class _FakeResponse:
        def __enter__(self) -> _FakeResponse:
            return self

        def __exit__(self, *_: object) -> None:
            return None

        def raise_for_status(self) -> None:
            return None

        def iter_content(self, chunk_size: int = 1024):  # noqa: ARG002
            yield payload

    monkeypatch.setattr(retail_io, "_OS_CERT_STORE_INITIALIZED", False)
    monkeypatch.setattr(retail_io, "USING_OS_CERTIFICATE_STORE", False)
    monkeypatch.setattr(retail_io, "_use_os_certificate_store", _fake_use_os_store)
    monkeypatch.setattr(retail_io.requests, "get", lambda *a, **kw: _FakeResponse())

    spec = OlistFile("sample.csv", "sample", len(payload), 1, "sample")
    dest = retail_io.download_file(spec, tmp_path, "rev1")
    assert dest.read_bytes() == payload
    assert calls == ["called"]
    assert retail_io.USING_OS_CERTIFICATE_STORE is True

    # A second download must not re-inject.
    retail_io.download_file(spec, tmp_path, "rev1", force=True)
    assert calls == ["called"]


# ---------------------------------------------------------------------------
# SQLite fallback path (empty strings preserved, leading zeros preserved)
# ---------------------------------------------------------------------------
def test_load_raw_schema_sqlite_fallback_preserves_empty_strings_and_leading_zeros(
    tmp_path: Path,
) -> None:
    csv_path = tmp_path / "orders.csv"
    spec = _write_csv(
        csv_path,
        ["order_id", "zip_code_prefix", "delivered_at", "comment"],
        [
            ["o1", "01001", "", "first line\nsecond line"],
            ["o2", "00540", "2018-01-02 10:00:00", ""],
        ],
    )

    engine = create_engine("sqlite:///:memory:", future=True)
    loaded = retail_io.load_raw_schema(
        Settings(data_dir=tmp_path),
        files=[spec],
        engine=engine,
    )
    assert loaded == {"orders": 2}

    with engine.connect() as conn:
        rows = conn.execute(
            text("SELECT order_id, zip_code_prefix, delivered_at, comment FROM orders ORDER BY 1")
        ).fetchall()

    assert rows == [
        ("o1", "01001", "", "first line\nsecond line"),
        ("o2", "00540", "2018-01-02 10:00:00", ""),
    ]
    engine.dispose()


# ---------------------------------------------------------------------------
# PostgreSQL COPY path (TRUNCATE vs CREATE, empty-string NULL guard)
# ---------------------------------------------------------------------------
class _FakeCopyContext:
    def __init__(self, buffer: bytearray) -> None:
        self._buffer = buffer

    def __enter__(self) -> _FakeCopyContext:
        return self

    def __exit__(self, *_: object) -> None:
        return None

    def write(self, data: bytes) -> None:
        self._buffer.extend(data)


class _FakePsycopgCursor:
    def __init__(self, state: dict[str, Any]) -> None:
        self._state = state
        self.rowcount = -1

    def __enter__(self) -> _FakePsycopgCursor:
        return self

    def __exit__(self, *_: object) -> None:
        return None

    def copy(self, sql: str) -> _FakeCopyContext:
        self._state["copy_sqls"].append(sql)
        buf = bytearray()
        self._state["copy_payloads"].append(buf)
        self.rowcount = self._state["rowcount"]
        return _FakeCopyContext(buf)


class _FakeDriverConnection:
    def __init__(self, state: dict[str, Any]) -> None:
        self._state = state

    def cursor(self) -> _FakePsycopgCursor:
        return _FakePsycopgCursor(self._state)


class _FakeConnectionFairy:
    def __init__(self, state: dict[str, Any]) -> None:
        self.driver_connection = _FakeDriverConnection(state)


class _FakeResult:
    def __init__(self, rows: list[tuple[str, str]]) -> None:
        self._rows = rows

    def fetchall(self) -> list[tuple[str, str]]:
        return self._rows


class _FakePgConnection:
    def __init__(self, state: dict[str, Any]) -> None:
        self._state = state
        self.connection = _FakeConnectionFairy(state)

    def execute(self, statement: Any, params: dict[str, Any] | None = None) -> _FakeResult:
        sql = str(statement)
        self._state["executed"].append((sql, params))
        if "information_schema.columns" in sql:
            return _FakeResult(self._state["existing_columns"])
        return _FakeResult([])


class _FakePgEngine:
    class _Dialect:
        name = "postgresql"

    dialect = _Dialect()

    def __init__(self, state: dict[str, Any]) -> None:
        self._state = state

    @contextmanager
    def begin(self):
        yield _FakePgConnection(self._state)

    def dispose(self) -> None:
        return None


def test_load_raw_schema_postgres_copy_creates_new_table_and_preserves_empty_strings(
    tmp_path: Path,
) -> None:
    csv_path = tmp_path / "orders.csv"
    spec = _write_csv(
        csv_path,
        ["order_id", "delivered_at"],
        [["o1", ""], ["o2", "2018-01-01 00:00:00"]],
    )
    state: dict[str, Any] = {
        "existing_columns": [],
        "executed": [],
        "copy_sqls": [],
        "copy_payloads": [],
        "rowcount": 2,
    }
    engine = _FakePgEngine(state)

    loaded = retail_io.load_raw_schema(
        Settings(data_dir=tmp_path),
        files=[spec],
        schema="raw",
        engine=engine,  # type: ignore[arg-type]
    )

    assert loaded == {"orders": 2}
    executed_sql = [sql for sql, _ in state["executed"]]
    assert any('CREATE SCHEMA IF NOT EXISTS "raw"' in sql for sql in executed_sql)
    assert any(
        'CREATE TABLE "raw"."orders" ("order_id" TEXT, "delivered_at" TEXT)' in sql
        for sql in executed_sql
    )
    assert not any("DROP TABLE" in sql for sql in executed_sql)
    assert not any("TRUNCATE TABLE" in sql for sql in executed_sql)

    assert len(state["copy_sqls"]) == 1
    copy_sql = state["copy_sqls"][0]
    assert 'COPY "raw"."orders" ("order_id", "delivered_at") FROM STDIN' in copy_sql
    assert "FORMAT csv" in copy_sql
    assert "HEADER true" in copy_sql
    # Empty cells must NOT become NULL (AGENTS.md Rule 3).
    assert "NULL E'\\x01'" in copy_sql
    assert bytes(state["copy_payloads"][0]) == csv_path.read_bytes()


def test_load_raw_schema_postgres_copy_truncates_matching_table_without_dropping_views(
    tmp_path: Path,
) -> None:
    csv_path = tmp_path / "orders.csv"
    spec = _write_csv(csv_path, ["order_id", "delivered_at"], [["o1", ""]])
    state: dict[str, Any] = {
        "existing_columns": [("order_id", "text"), ("delivered_at", "text")],
        "executed": [],
        "copy_sqls": [],
        "copy_payloads": [],
        "rowcount": 1,
    }
    engine = _FakePgEngine(state)

    loaded = retail_io.load_raw_schema(
        Settings(data_dir=tmp_path),
        files=[spec],
        schema="raw",
        engine=engine,  # type: ignore[arg-type]
    )

    assert loaded == {"orders": 1}
    executed_sql = [sql for sql, _ in state["executed"]]
    assert any('TRUNCATE TABLE "raw"."orders"' in sql for sql in executed_sql)
    assert not any("DROP TABLE" in sql for sql in executed_sql)
    assert not any("CREATE TABLE" in sql for sql in executed_sql)
