"""Load collected Pix JSON into the PostgreSQL `raw` schema, every column TEXT.

Same contract as `retail.io` and `focus.load`: raw tables store faithful string
copies and all casting happens in dbt staging via `safe_cast.sql`. Missing values
become empty strings, never SQL NULL.
"""

from __future__ import annotations

import json
import re
from collections.abc import Mapping
from pathlib import Path

import pandas as pd
from retail.config import get_settings
from sqlalchemy import Text, text
from sqlalchemy.engine import Engine

_IDENTIFIER_RE = re.compile(r"[a-z_][a-z0-9_]*")

# table -> (file name, expected lower-cased source column names).
# Unexpected columns from upstream schema drift fail loudly instead of being dropped.
TABLES: dict[str, tuple[str, tuple[str, ...]]] = {
    "pix_national": (
        "pix_national.json",
        (
            "anomes",
            "pag_pfpj",
            "rec_pfpj",
            "pag_regiao",
            "rec_regiao",
            "pag_idade",
            "rec_idade",
            "formainiciacao",
            "natureza",
            "finalidade",
            "valor",
            "quantidade",
        ),
    ),
    "pix_municipality": (
        "pix_municipality.json",
        (
            "anomes",
            "municipio_ibge",
            "municipio",
            "estado_ibge",
            "estado",
            "sigla_regiao",
            "regiao",
            "vl_pagadorpf",
            "qt_pagadorpf",
            "vl_pagadorpj",
            "qt_pagadorpj",
            "vl_recebedorpf",
            "qt_recebedorpf",
            "vl_recebedorpj",
            "qt_recebedorpj",
            "qt_pes_pagadorpf",
            "qt_pes_pagadorpj",
            "qt_pes_recebedorpf",
            "qt_pes_recebedorpj",
        ),
    ),
}


def to_frame(rows: list[dict], columns: tuple[str, ...]) -> pd.DataFrame:
    """Convert raw JSON rows to an all-string DataFrame with schema-drift protection."""
    allowed = set(columns)
    frame_rows: list[dict[str, str]] = []
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError(f"expected JSON objects, got {type(row).__name__}")
        lowered = {key.lower(): value for key, value in row.items()}
        unexpected = set(lowered) - allowed
        if unexpected:
            raise ValueError(f"unexpected column(s) {sorted(unexpected)}")
        frame_rows.append(
            {col: "" if lowered.get(col) is None else str(lowered[col]) for col in columns}
        )
    return pd.DataFrame(frame_rows, columns=list(columns), dtype=str)


def read_frames(
    source_dir: Path | None = None,
    *,
    files: Mapping[str, Path] | None = None,
) -> dict[str, pd.DataFrame]:
    """Read the JSON for every Pix table; `files` overrides paths per table (for tests)."""
    source = source_dir or get_settings().data_dir.parent / "pix"
    frames: dict[str, pd.DataFrame] = {}
    for table, (filename, columns) in TABLES.items():
        path = (files or {}).get(table) or source / filename
        if not path.exists():
            raise FileNotFoundError(
                f"{path} missing; run projects/08-pix-descriptive/scripts/collect_and_load.py first"
            )
        raw_rows = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(raw_rows, list):
            raise ValueError(f"{table}: expected a JSON list in {path}")
        frames[table] = to_frame(raw_rows, columns)
    return frames


def load_raw(
    engine: Engine,
    frames: Mapping[str, pd.DataFrame],
    *,
    schema: str = "raw",
) -> dict[str, int]:
    """Replace each table in `schema` with all-TEXT columns using `DROP ... CASCADE`."""
    if not _IDENTIFIER_RE.fullmatch(schema):
        raise ValueError(f"invalid schema name {schema!r}")
    for table in frames:
        if not _IDENTIFIER_RE.fullmatch(table):
            raise ValueError(f"invalid table name {table!r}")

    with engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))

    loaded: dict[str, int] = {}
    for table, frame in frames.items():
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
