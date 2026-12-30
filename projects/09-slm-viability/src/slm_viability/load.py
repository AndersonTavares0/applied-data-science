"""Load Project 09 snapshots into PostgreSQL `raw.slm_*` as all-TEXT tables.

Why this module exists:
    The dbt staging views read `raw.slm_models`, `raw.slm_benchmarks`,
    `raw.slm_sweeps`, and `raw.slm_cost_tariffs` with exact column contracts.
    Centralising the DataFrame build here keeps the loader, the contract
    constants in `ingest.py`, and the dbt staging models in lockstep.
"""

from __future__ import annotations

import re
from collections.abc import Mapping
from pathlib import Path

import pandas as pd
from sqlalchemy import Text, text
from sqlalchemy.engine import Engine

from slm_viability.ingest import (
    RAW_SLM_BENCHMARKS_COLUMNS,
    RAW_SLM_COST_TARIFFS_COLUMNS,
    RAW_SLM_MODELS_COLUMNS,
    RAW_SLM_SWEEPS_COLUMNS,
    to_raw_tables,
)

RAW_COLUMN_CONTRACTS: dict[str, tuple[str, ...]] = {
    "slm_models": RAW_SLM_MODELS_COLUMNS,
    "slm_benchmarks": RAW_SLM_BENCHMARKS_COLUMNS,
    "slm_sweeps": RAW_SLM_SWEEPS_COLUMNS,
    "slm_cost_tariffs": RAW_SLM_COST_TARIFFS_COLUMNS,
}

_IDENTIFIER_RE = re.compile(r"[a-z_][a-z0-9_]*")


def to_frames(snapshot_dir: Path | None = None) -> dict[str, pd.DataFrame]:
    """Build all-string DataFrames with the exact dbt raw column contracts."""
    tables = to_raw_tables(snapshot_dir)
    frames: dict[str, pd.DataFrame] = {}
    for table, columns in RAW_COLUMN_CONTRACTS.items():
        rows = tables[table]
        for row in rows:
            if set(row) != set(columns):
                raise ValueError(
                    f"{table}: columns {sorted(row)} do not match contract {sorted(columns)}"
                )
        frames[table] = pd.DataFrame(
            [{column: row[column] for column in columns} for row in rows],
            columns=list(columns),
            dtype=str,
        )
    return frames


def load_raw(
    engine: Engine,
    frames: Mapping[str, pd.DataFrame] | None = None,
    *,
    snapshot_dir: Path | None = None,
    schema: str = "raw",
) -> dict[str, int]:
    """Replace every `raw.slm_*` table with TEXT columns; returns row counts."""
    if not _IDENTIFIER_RE.fullmatch(schema):
        raise ValueError(f"invalid schema name {schema!r}")
    payload = dict(frames) if frames is not None else to_frames(snapshot_dir)
    for table, frame in payload.items():
        if not _IDENTIFIER_RE.fullmatch(table):
            raise ValueError(f"invalid table name {table!r}")
        if list(frame.columns) != list(RAW_COLUMN_CONTRACTS.get(table, ())):
            raise ValueError(f"{table}: DataFrame columns do not match dbt raw contract")

    with engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))

    loaded: dict[str, int] = {}
    for table, frame in payload.items():
        with engine.begin() as connection:
            connection.execute(text(f'DROP TABLE IF EXISTS "{schema}"."{table}" CASCADE'))
        frame.to_sql(
            table,
            engine,
            schema=schema,
            index=False,
            chunksize=5_000,
            method="multi",
            dtype={column: Text() for column in frame.columns},
        )
        loaded[table] = len(frame)
    return loaded
