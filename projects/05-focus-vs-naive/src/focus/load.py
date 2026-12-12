"""Load the collected JSON into the PostgreSQL `raw` schema, every column TEXT.

Same contract as `retail.io`: the raw table is a faithful copy and casting
belongs to dbt staging. Missing values become empty strings, not NULL, which is
exactly why staging goes through `safe_cast.sql`.
"""

from __future__ import annotations

import json
import re
from collections.abc import Mapping
from pathlib import Path

import pandas as pd
from retail.config import get_settings
from retail.io import build_engine
from sqlalchemy import Text, text

# table -> (file name, source column names). Raw column names are the source's
# own, lower-cased. A key the source adds later fails the load instead of
# disappearing silently.
_FOCUS = (
    "indicador",
    "data",
    "datareferencia",
    "media",
    "mediana",
    "desviopadrao",
    "minimo",
    "maximo",
    "numerorespondentes",
    "basecalculo",
)
TABLES: dict[str, tuple[str, tuple[str, ...]]] = {
    "focus_annual": ("focus_annual.json", (*_FOCUS, "indicadordetalhe")),
    "focus_monthly": ("focus_monthly.json", _FOCUS),
    "sgs_433": ("sgs_433.json", ("data", "valor")),
    "ibge_calendar_9256": (
        "ibge_calendar_9256.json",
        (
            "id",
            "titulo",
            "descricao",
            "data_divulgacao",
            "tipo_id",
            "tipo",
            "produto_id",
            "nome_produto",
            "alias_produto",
            "descricao_produto",
            "ano_referencia_inicio",
            "mes_referencia_inicio",
            "ano_referencia_fim",
            "mes_referencia_fim",
            "link",
        ),
    ),
}


def to_frame(table: str, rows: list[dict]) -> pd.DataFrame:
    columns = TABLES[table][1]
    frame_rows = []
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError(f"{table}: expected JSON objects, got {type(row).__name__}")
        lowered = {key.lower(): value for key, value in row.items()}
        unexpected = set(lowered) - set(columns)
        if unexpected:
            raise ValueError(f"{table}: unexpected column(s) {sorted(unexpected)}")
        frame_rows.append(
            {c: "" if lowered.get(c) is None else str(lowered[c]) for c in columns},
        )
    return pd.DataFrame(frame_rows, columns=list(columns), dtype=str)


def read_frames(
    source_dir: Path | None = None, *, files: Mapping[str, Path] | None = None
) -> dict[str, pd.DataFrame]:
    """Read the JSON for every table; `files` overrides paths per table (tests)."""
    source = source_dir or get_settings().data_dir.parent / "focus"
    frames = {}
    for table, (filename, _) in TABLES.items():
        path = (files or {}).get(table) or source / filename
        if not path.exists():
            raise FileNotFoundError(f"{path} missing; run `uv run python tasks.py focus` first")
        frames[table] = to_frame(table, json.loads(path.read_text(encoding="utf-8")))
    return frames


def load_raw(
    source_dir: Path | None = None,
    *,
    files: Mapping[str, Path] | None = None,
    schema: str = "raw",
) -> dict[str, int]:
    if not re.fullmatch(r"[a-z_][a-z0-9_]*", schema):  # interpolated into DDL below
        raise ValueError(f"invalid schema name {schema!r}")
    frames = read_frames(source_dir, files=files)  # read everything before touching the DB
    engine = build_engine()
    with engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))
    loaded = {}
    for table, frame in frames.items():
        # dbt views depend on these tables, so drop with CASCADE like retail.io does.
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
