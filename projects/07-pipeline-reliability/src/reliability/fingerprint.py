"""Deterministic artifact fingerprinting for RQ1 reproducibility checks.

Produces a SHA-256 digest over the canonicalised contents of `analytics_marts`
base tables and the committed `web/src/data/*.json` files. Non-deterministic
metadata (timestamps, run IDs, local file paths, physical row order) is excluded
by construction.
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
from decimal import Decimal
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, text

MARTS_SCHEMA = "analytics_marts"


def _quote_ident(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'


def _canonical_value(value: Any) -> Any:
    """Convert a database cell value into a canonical JSON-serialisable scalar."""
    if value is None or isinstance(value, (bool, int, str)):
        return value
    if isinstance(value, float):
        if value == 0.0:
            return 0.0
        return repr(value)
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, (dt.datetime, dt.date, dt.time)):
        return value.isoformat()
    if isinstance(value, (bytes, bytearray, memoryview)):
        return bytes(value).hex()
    return str(value)


def canonical_fingerprint(
    table_rows: dict[str, tuple[list[str], list[tuple[Any, ...]]]],
    json_files: dict[str, bytes],
) -> str:
    """Compute a deterministic SHA-256 over mart tables and JSON artifacts.

    Sorting table names, column names, serialised row strings, and relative
    filenames makes the digest invariant to physical storage order or dict
    insertion order.
    """
    digest = hashlib.sha256()

    for table_name in sorted(table_rows):
        columns, rows = table_rows[table_name]
        col_order = sorted(range(len(columns)), key=lambda idx: columns[idx])
        sorted_cols = [columns[idx] for idx in col_order]

        digest.update(f"TABLE:{table_name}\n".encode())
        digest.update(
            json.dumps(sorted_cols, ensure_ascii=False, separators=(",", ":")).encode() + b"\n"
        )

        serialised_rows = sorted(
            json.dumps(
                [_canonical_value(row[idx]) for idx in col_order],
                ensure_ascii=False,
                separators=(",", ":"),
            )
            for row in rows
        )
        for row_json in serialised_rows:
            digest.update(row_json.encode() + b"\n")

    for rel_name in sorted(json_files):
        payload = json_files[rel_name]
        digest.update(f"JSON:{rel_name}:{len(payload)}\n".encode())
        digest.update(payload)
        digest.update(b"\n")

    return digest.hexdigest()


def compute_marts_fingerprint(engine: Engine, web_data_dir: Path) -> dict[str, Any]:
    """Read all `analytics_marts` base tables and `web/src/data/*.json`, then hash."""
    table_rows: dict[str, tuple[list[str], list[tuple[Any, ...]]]] = {}
    quoted_schema = _quote_ident(MARTS_SCHEMA)

    with engine.connect() as conn:
        tables = conn.execute(
            text(
                "SELECT table_name FROM information_schema.tables "
                "WHERE table_schema = :schema AND table_type = 'BASE TABLE' "
                "ORDER BY table_name"
            ),
            {"schema": MARTS_SCHEMA},
        ).fetchall()

        for (table_name,) in tables:
            quoted_table = _quote_ident(table_name)
            result = conn.execute(text(f"SELECT * FROM {quoted_schema}.{quoted_table}"))
            columns = list(result.keys())
            rows = [tuple(row) for row in result.fetchall()]
            table_rows[table_name] = (columns, rows)

    json_files: dict[str, bytes] = {}
    if web_data_dir.exists():
        for path in sorted(web_data_dir.glob("*.json")):
            if path.is_file():
                json_files[path.relative_to(web_data_dir).as_posix()] = path.read_bytes()

    sha256 = canonical_fingerprint(table_rows, json_files)
    return {
        "sha256": sha256,
        "mart_tables": sorted(table_rows),
        "web_data_files": sorted(json_files),
    }
