"""Load the CVM files into the PostgreSQL `raw` schema, every column TEXT.

Same contract as `retail.io`: the raw table is a faithful copy and casting belongs to
dbt staging. Two deliberate narrowings, both to keep the load and the database small:
only the six accounts the project uses are kept from the statements, and the registry
keeps company-level columns only (the responsible-person columns are personal data and
are not needed). Rows are streamed from the zips (never extracted) into COPY.
"""

from __future__ import annotations

import csv
import io
import re
import zipfile
from collections.abc import Iterator, Mapping
from pathlib import Path

from retail.config import get_settings
from retail.io import build_engine
from sqlalchemy import text

from cvm.collect import YEARS, CollectError, safe_member_names

MAX_MEMBER_BYTES = 256 * 1024 * 1024  # the biggest member we read is ~30 MB
ENCODING = "iso-8859-1"  # CVM files are ISO-8859-1, ';' delimited, CRLF

DFP_COLUMNS = (
    "CNPJ_CIA",
    "DT_REFER",
    "VERSAO",
    "DENOM_CIA",
    "CD_CVM",
    "GRUPO_DFP",
    "MOEDA",
    "ESCALA_MOEDA",
    "ORDEM_EXERC",
    "DT_FIM_EXERC",
    "CD_CONTA",
    "DS_CONTA",
    "VL_CONTA",
    "ST_CONTA_FIXA",
)
CAD_COLUMNS = (
    "CNPJ_CIA",
    "DENOM_SOCIAL",
    "DENOM_COMERC",
    "DT_REG",
    "DT_CANCEL",
    "SIT",
    "DT_INI_SIT",
    "CD_CVM",
    "SETOR_ATIV",
    "TP_MERC",
    "CATEG_REG",
    "SIT_EMISSOR",
    "CONTROLE_ACIONARIO",
    "UF",
)
# Raw tables: name -> (statement code in the file name, columns). The source year and the
# file name are kept so every row can be traced to the file it came from.
STATEMENTS = {"cvm_bpa": "BPA", "cvm_bpp": "BPP", "cvm_dre": "DRE"}
SCOPES = ("con", "ind")
KEEP_ACCOUNTS = frozenset({"1", "2", "2.01.04", "2.02.01", "3.05", "3.06.02"})
EXTRA_COLUMNS = ("source_year", "source_file")
CAD_TABLE = "cvm_cad"


def raw_columns(table: str) -> list[str]:
    base = CAD_COLUMNS if table == CAD_TABLE else (*DFP_COLUMNS, *EXTRA_COLUMNS)
    return [c.lower() for c in base]


def member_name(statement: str, scope: str, year: int) -> str:
    return f"dfp_cia_aberta_{statement}_{scope}_{int(year)}.csv"


def _csv_rows(stream: io.BufferedIOBase, expected: tuple[str, ...], label: str) -> Iterator[dict]:
    reader = csv.reader(io.TextIOWrapper(stream, encoding=ENCODING, newline=""), delimiter=";")
    header = next(reader, None)
    if header is None or not set(expected) <= set(header):
        raise ValueError(
            f"{label}: header does not contain {sorted(set(expected) - set(header or []))}"
        )
    for number, row in enumerate(reader, start=2):
        if len(row) != len(header):
            raise ValueError(
                f"{label}: line {number} has {len(row)} fields, expected {len(header)}"
            )
        yield dict(zip(header, row, strict=True))


def dfp_rows(table: str, zips: Mapping[int, Path]) -> Iterator[list[str]]:
    """Rows of one raw table across every year and both scopes, filtered to KEEP_ACCOUNTS."""
    statement = STATEMENTS[table]
    for year, path in sorted(zips.items()):
        with zipfile.ZipFile(path) as archive:
            names = safe_member_names(archive)
            for scope in SCOPES:
                name = member_name(statement, scope, year)
                if name not in names:
                    raise CollectError(f"{path.name}: missing {name}")
                if archive.getinfo(name).file_size > MAX_MEMBER_BYTES:
                    raise CollectError(f"{path.name}: {name} is larger than {MAX_MEMBER_BYTES}")
                with archive.open(name) as member:
                    for row in _csv_rows(member, DFP_COLUMNS, name):
                        if row["CD_CONTA"] in KEEP_ACCOUNTS:
                            yield [*(row[c] for c in DFP_COLUMNS), str(year), name]


def cad_rows(path: Path) -> Iterator[list[str]]:
    with path.open("rb") as stream:
        for row in _csv_rows(stream, CAD_COLUMNS, path.name):
            yield [row[c] for c in CAD_COLUMNS]


def resolve_sources(
    source_dir: Path | None = None, *, files: Mapping[str, Path] | None = None
) -> tuple[dict[int, Path], Path]:
    """Zips by year and the registry path. `files` keys: 'dfp_<year>' and 'cad' (tests)."""
    source = source_dir or get_settings().data_dir.parent / "cvm"
    override = files or {}
    zips = {y: override.get(f"dfp_{y}") or source / f"dfp_cia_aberta_{y}.zip" for y in YEARS}
    cad = override.get("cad") or source / "cad_cia_aberta.csv"
    for path in (*zips.values(), cad):
        if not path.exists():
            raise FileNotFoundError(f"{path} missing; run `uv run python tasks.py cvm` first")
    return zips, cad


def load_raw(
    source_dir: Path | None = None,
    *,
    files: Mapping[str, Path] | None = None,
    schema: str = "raw",
) -> dict[str, int]:
    if not re.fullmatch(r"[a-z_][a-z0-9_]*", schema):  # interpolated into DDL below
        raise ValueError(f"invalid schema name {schema!r}")
    zips, cad = resolve_sources(source_dir, files=files)  # check every file before the DB
    sources = {table: dfp_rows(table, zips) for table in STATEMENTS}
    sources[CAD_TABLE] = cad_rows(cad)
    engine = build_engine()
    loaded = {}
    with engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))
    for table, rows in sources.items():
        columns = raw_columns(table)
        definition = ", ".join(f'"{c}" TEXT' for c in columns)
        names = ", ".join(f'"{c}"' for c in columns)
        count = 0
        # One transaction per table: a failure mid-stream rolls the table back.
        # dbt views depend on these tables, so drop with CASCADE like retail.io does.
        with engine.connect() as connection:
            raw = connection.connection.driver_connection
            with raw.cursor() as cursor:
                cursor.execute(f'DROP TABLE IF EXISTS "{schema}"."{table}" CASCADE')
                cursor.execute(f'CREATE TABLE "{schema}"."{table}" ({definition})')
                with cursor.copy(f'COPY "{schema}"."{table}" ({names}) FROM STDIN') as copy:
                    for row in rows:
                        copy.write_row(row)
                        count += 1
            raw.commit()
        loaded[table] = count
    return loaded
