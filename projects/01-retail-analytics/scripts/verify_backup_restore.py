#!/usr/bin/env python3
"""Verify PostgreSQL backup and restore integrity for the `analytics_marts` schema.

    uv run python projects/01-retail-analytics/scripts/verify_backup_restore.py
    uv run python projects/01-retail-analytics/scripts/verify_backup_restore.py \
        --via-docker --manifest /tmp/backup_manifest.json

Dumps the live source database in custom format (`pg_dump -Fc`), computes a
SHA-256 checksum, restores into an isolated `*_restore_verify` database,
compares schema metadata, row counts and canonical row digests for `raw`,
`analytics_marts` and critical `analytics_staging` views, and always drops the
temporary verification database on exit.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import URL

TARGET_SCHEMA = "analytics_marts"
STAGING_SCHEMA = "analytics_staging"
RAW_SCHEMA = "raw"
VERIFY_SCHEMAS = (RAW_SCHEMA, STAGING_SCHEMA, TARGET_SCHEMA)
HASH_TABLE_SCHEMAS = (RAW_SCHEMA, TARGET_SCHEMA)
CRITICAL_VIEWS = (
    "stg_customers",
    "stg_geolocation",
    "stg_order_items",
    "stg_order_payments",
    "stg_order_reviews",
    "stg_orders",
    "stg_product_category_translation",
    "stg_products",
    "stg_sellers",
)
VERIFY_SUFFIX = "_restore_verify"
_SAFE_DB_NAME = re.compile(r"^[a-zA-Z0-9_]+$")
_DOCKER_IMAGE = "postgres:18"
_HASH_CHUNK_BYTES = 65_536


@dataclass(frozen=True)
class DbConfig:
    """Connection settings read from environment variables."""

    host: str
    port: int
    user: str
    password: str
    database: str


def sha256_file(path: Path) -> str:
    """Return the hex SHA-256 digest of a file without loading it all into memory."""
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(_HASH_CHUNK_BYTES), b""):
            digest.update(chunk)
    return digest.hexdigest()


def verify_target_db_name(source_db: str) -> str:
    """Derive and validate the disposable verification database name.

    Refuses anything outside `[a-zA-Z0-9_]+` so that interpolated DDL
    (`DROP DATABASE` / `CREATE DATABASE`) can never target a real database.
    """
    if not source_db or not _SAFE_DB_NAME.fullmatch(source_db):
        raise ValueError(f"Unsafe source database name: {source_db!r}")
    target = f"{source_db}{VERIFY_SUFFIX}"
    if not (_SAFE_DB_NAME.fullmatch(target) and target.endswith(VERIFY_SUFFIX)):
        raise ValueError(f"Invalid verification database name: {target!r}")
    return target


def compare_table_counts(source: dict[str, int], restored: dict[str, int]) -> list[str]:
    """Compare table row counts and return human-readable mismatch descriptions."""
    mismatches: list[str] = []
    source_tables = set(source)
    restored_tables = set(restored)

    for table in sorted(source_tables - restored_tables):
        mismatches.append(f"missing table in restored database: {table}")
    for table in sorted(restored_tables - source_tables):
        mismatches.append(f"extra table in restored database: {table}")
    for table in sorted(source_tables & restored_tables):
        if source[table] != restored[table]:
            mismatches.append(
                f"row count mismatch for {table}: source={source[table]}, "
                f"restored={restored[table]}"
            )
    return mismatches


def canonical_row_bytes(values: Sequence[Any]) -> bytes:
    """Encode one row unambiguously so NULL, empty strings and delimiters differ."""
    parts: list[bytes] = []
    for value in values:
        if value is None:
            parts.append(b"N;")
            continue
        encoded = str(value).encode("utf-8")
        parts.append(b"V" + str(len(encoded)).encode("ascii") + b":" + encoded + b";")
    return b"".join(parts)


def hash_canonical_rows(rows: Iterable[Sequence[Any]]) -> str:
    """Return a SHA-256 digest over rows in the exact order supplied."""
    digest = hashlib.sha256()
    for row in rows:
        digest.update(canonical_row_bytes(tuple(row)))
        digest.update(b"\n")
    return digest.hexdigest()


def compare_table_hashes(source: dict[str, str], restored: dict[str, str]) -> list[str]:
    """Compare canonical table digests and describe missing, extra or changed tables."""
    mismatches: list[str] = []
    source_tables = set(source)
    restored_tables = set(restored)

    for table in sorted(source_tables - restored_tables):
        mismatches.append(f"missing table in restored database: {table}")
    for table in sorted(restored_tables - source_tables):
        mismatches.append(f"extra table in restored database: {table}")
    for table in sorted(source_tables & restored_tables):
        if source[table] != restored[table]:
            mismatches.append(
                f"row digest mismatch for {table}: source={source[table]}, "
                f"restored={restored[table]}"
            )
    return mismatches


def _compare_name_lists(
    label: str,
    source: dict[str, list[str]],
    restored: dict[str, list[str]],
) -> list[str]:
    mismatches: list[str] = []
    source_keys = set(source)
    restored_keys = set(restored)
    for key in sorted(source_keys - restored_keys):
        mismatches.append(f"missing {label} in restored database: {key}")
    for key in sorted(restored_keys - source_keys):
        mismatches.append(f"extra {label} in restored database: {key}")
    for key in sorted(source_keys & restored_keys):
        source_items = source[key]
        restored_items = restored[key]
        for item in sorted(set(source_items) - set(restored_items)):
            mismatches.append(f"missing {label} in restored {key}: {item}")
        for item in sorted(set(restored_items) - set(source_items)):
            mismatches.append(f"extra {label} in restored {key}: {item}")
        if sorted(source_items) != sorted(restored_items) and set(source_items) == set(
            restored_items
        ):
            mismatches.append(f"duplicate {label} entries differ for {key}")
    return mismatches


def compare_metadata(source: dict[str, Any], restored: dict[str, Any]) -> list[str]:
    """Compare schema/table/view/column/constraint/index snapshots."""
    mismatches: list[str] = []
    for section, label in (
        ("tables", "table"),
        ("views", "view"),
        ("columns", "column"),
        ("constraints", "constraint"),
        ("indexes", "index"),
    ):
        mismatches.extend(
            _compare_name_lists(label, source.get(section, {}), restored.get(section, {}))
        )

    source_defs = source.get("view_definitions", {})
    restored_defs = restored.get("view_definitions", {})
    for key in sorted(set(source_defs) - set(restored_defs)):
        mismatches.append(f"missing view definition in restored database: {key}")
    for key in sorted(set(restored_defs) - set(source_defs)):
        mismatches.append(f"extra view definition in restored database: {key}")
    for key in sorted(set(source_defs) & set(restored_defs)):
        if source_defs[key] != restored_defs[key]:
            mismatches.append(f"view definition mismatch for {key}")
    return mismatches


def relations_to_verify(metadata: dict[str, Any]) -> list[tuple[str, str]]:
    """Select raw/marts base tables and critical staging views to verify."""
    relations: set[tuple[str, str]] = set()
    tables = metadata.get("tables", {})
    for schema in HASH_TABLE_SCHEMAS:
        for table in tables.get(schema, []):
            relations.add((schema, str(table)))
    staging_views = set(metadata.get("views", {}).get(STAGING_SCHEMA, []))
    for view in CRITICAL_VIEWS:
        if view in staging_views:
            relations.add((STAGING_SCHEMA, view))
    return sorted(relations)


def build_manifest(
    source_db: str,
    verify_db: str,
    dump_size_bytes: int,
    sha256: str,
    dump_seconds: float,
    restore_seconds: float,
    table_counts: dict[str, int],
    mismatches: list[str],
    *,
    metadata: dict[str, Any] | None = None,
    relation_counts: dict[str, int] | None = None,
    row_hashes: dict[str, str] | None = None,
    metadata_mismatches: list[str] | None = None,
) -> dict[str, Any]:
    """Build the JSON-serialisable verification manifest."""
    status = "ok" if (not mismatches and table_counts) else "mismatch"
    manifest: dict[str, Any] = {
        "source_db": source_db,
        "verify_db": verify_db,
        "dump_size_bytes": dump_size_bytes,
        "sha256": sha256,
        "dump_seconds": round(dump_seconds, 3),
        "restore_seconds": round(restore_seconds, 3),
        "verified_tables": len(table_counts),
        "table_counts": dict(sorted(table_counts.items())),
        "status": status,
    }
    if metadata is not None:
        manifest["schema_metadata"] = metadata
    if relation_counts is not None:
        manifest["relation_counts"] = dict(sorted(relation_counts.items()))
    if row_hashes is not None:
        manifest["table_row_hashes"] = dict(sorted(row_hashes.items()))
    if metadata_mismatches is not None:
        manifest["metadata_mismatches"] = metadata_mismatches
    return manifest


def _load_db_config() -> DbConfig:
    return DbConfig(
        host=os.environ.get("POSTGRES_HOST", "localhost"),
        port=int(os.environ.get("POSTGRES_PORT", "5433")),
        user=os.environ.get("POSTGRES_USER", "portfolio"),
        password=os.environ.get("POSTGRES_PASSWORD", "portfolio"),
        database=os.environ.get("POSTGRES_DB", "olist"),
    )


def _make_engine(config: DbConfig, database: str, *, autocommit: bool = False) -> Engine:
    url = URL.create(
        drivername="postgresql+psycopg",
        username=config.user,
        password=config.password,
        host=config.host,
        port=config.port,
        database=database,
    )
    isolation_level = "AUTOCOMMIT" if autocommit else None
    if isolation_level is not None:
        return create_engine(url, isolation_level=isolation_level)
    return create_engine(url)


def _quote_ident(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'


def _query_table_counts(engine: Engine, schema: str = TARGET_SCHEMA) -> dict[str, int]:
    counts: dict[str, int] = {}
    with engine.connect() as conn:
        rows = conn.execute(
            text(
                "SELECT table_name FROM information_schema.tables "
                "WHERE table_schema = :schema AND table_type = 'BASE TABLE' "
                "ORDER BY table_name"
            ),
            {"schema": schema},
        ).fetchall()
        quoted_schema = _quote_ident(schema)
        for (table_name,) in rows:
            quoted_table = _quote_ident(table_name)
            row_count = conn.execute(
                text(f"SELECT count(*) FROM {quoted_schema}.{quoted_table}")
            ).scalar_one()
            counts[table_name] = int(row_count)
    return counts


def _in_schemas(schemas: Sequence[str]) -> str:
    return ", ".join("'" + schema.replace("'", "''") + "'" for schema in schemas)


def _query_schema_metadata(
    engine: Engine, schemas: Sequence[str] = VERIFY_SCHEMAS
) -> dict[str, Any]:
    """Read schema, table, view, column, constraint and index definitions."""
    metadata: dict[str, Any] = {
        "tables": {},
        "views": {},
        "columns": {},
        "constraints": {},
        "indexes": {},
        "view_definitions": {},
    }
    for schema in schemas:
        metadata["tables"][schema] = []
        metadata["views"][schema] = []

    schema_list = _in_schemas(schemas)
    with engine.connect() as conn:
        relations = conn.execute(
            text(
                "SELECT table_schema, table_name, table_type "
                "FROM information_schema.tables "
                f"WHERE table_schema IN ({schema_list}) "
                "ORDER BY table_schema, table_name"
            )
        ).fetchall()
        for schema, table, relation_type in relations:
            target = "tables" if relation_type == "BASE TABLE" else "views"
            if relation_type in {"BASE TABLE", "VIEW"}:
                metadata[target].setdefault(schema, []).append(table)

        columns = conn.execute(
            text(
                "SELECT table_schema, table_name, column_name, data_type, "
                "is_nullable, column_default "
                "FROM information_schema.columns "
                f"WHERE table_schema IN ({schema_list}) "
                "ORDER BY table_schema, table_name, ordinal_position"
            )
        ).fetchall()
        for schema, table, column, data_type, nullable, default in columns:
            key = f"{schema}.{table}"
            metadata["columns"].setdefault(key, []).append(
                f"{column}:{data_type}:nullable={nullable}:default={default}"
            )

        constraints = conn.execute(
            text(
                "SELECT n.nspname, c.relname, con.conname, con.contype, "
                "pg_get_constraintdef(con.oid) "
                "FROM pg_constraint con "
                "JOIN pg_class c ON c.oid = con.conrelid "
                "JOIN pg_namespace n ON n.oid = c.relnamespace "
                f"WHERE n.nspname IN ({schema_list}) "
                "ORDER BY n.nspname, c.relname, con.conname"
            )
        ).fetchall()
        for schema, table, name, constraint_type, definition in constraints:
            key = f"{schema}.{table}"
            metadata["constraints"].setdefault(key, []).append(
                f"{name}:{constraint_type}:{definition}"
            )

        indexes = conn.execute(
            text(
                "SELECT schemaname, tablename, indexname, indexdef "
                "FROM pg_indexes "
                f"WHERE schemaname IN ({schema_list}) "
                "ORDER BY schemaname, tablename, indexname"
            )
        ).fetchall()
        for schema, table, name, definition in indexes:
            key = f"{schema}.{table}"
            metadata["indexes"].setdefault(key, []).append(f"{name}:{definition}")

        view_definitions = conn.execute(
            text(
                "SELECT schemaname, viewname, definition "
                "FROM pg_views "
                f"WHERE schemaname IN ({schema_list}) "
                "ORDER BY schemaname, viewname"
            )
        ).fetchall()
        for schema, view, definition in view_definitions:
            metadata["view_definitions"][f"{schema}.{view}"] = definition
    return metadata


def hash_relation_rows(
    engine: Engine, schema: str, relation: str, *, chunk_size: int = 2_000
) -> str:
    """Hash every row of a relation in a canonical full-column order."""
    quoted_schema = _quote_ident(schema)
    quoted_relation = _quote_ident(relation)
    with engine.connect() as conn:
        columns = [
            row[0]
            for row in conn.execute(
                text(
                    "SELECT column_name FROM information_schema.columns "
                    "WHERE table_schema = :schema AND table_name = :relation "
                    "ORDER BY ordinal_position"
                ),
                {"schema": schema, "relation": relation},
            ).fetchall()
        ]
        if not columns:
            return ""
        column_sql = ", ".join(_quote_ident(str(column)) for column in columns)
        order_sql = ", ".join(str(index) for index in range(1, len(columns) + 1))
        result = conn.execution_options(stream_results=True).execute(
            text(f"SELECT {column_sql} FROM {quoted_schema}.{quoted_relation} ORDER BY {order_sql}")
        )
        digest = hashlib.sha256()
        while True:
            batch = result.fetchmany(chunk_size)
            if not batch:
                break
            for row in batch:
                digest.update(canonical_row_bytes(tuple(row)))
                digest.update(b"\n")
        return digest.hexdigest()


def _query_relation_counts(engine: Engine, relations: Sequence[tuple[str, str]]) -> dict[str, int]:
    counts: dict[str, int] = {}
    with engine.connect() as conn:
        for schema, relation in relations:
            row_count = conn.execute(
                text(f"SELECT count(*) FROM {_quote_ident(schema)}.{_quote_ident(relation)}")
            ).scalar_one()
            counts[f"{schema}.{relation}"] = int(row_count)
    return counts


def _query_relation_hashes(engine: Engine, relations: Sequence[tuple[str, str]]) -> dict[str, str]:
    hashes: dict[str, str] = {}
    for schema, relation in relations:
        hashes[f"{schema}.{relation}"] = hash_relation_rows(engine, schema, relation)
    return hashes


def _pg_command(
    tool: str,
    args: list[str],
    config: DbConfig,
    backup_dir: Path,
    *,
    via_docker: bool,
) -> list[str]:
    base_args = [
        tool,
        "-h",
        config.host,
        "-p",
        str(config.port),
        "-U",
        config.user,
        *args,
    ]
    if not via_docker:
        return base_args
    # Pass PGPASSWORD by name (not value) so it is read from subprocess env
    # instead of appearing in the process argv.
    user_args = (
        ["--user", f"{os.getuid()}:{os.getgid()}"]
        if hasattr(os, "getuid") and hasattr(os, "getgid")
        else []
    )
    return [
        "docker",
        "run",
        "--rm",
        *user_args,
        "--network",
        "host",
        "-e",
        "PGPASSWORD",
        "-v",
        f"{backup_dir}:/backup",
        _DOCKER_IMAGE,
        *base_args,
    ]


def _run_pg_tool(
    tool: str,
    args: list[str],
    config: DbConfig,
    backup_dir: Path,
    *,
    via_docker: bool,
) -> None:
    cmd = _pg_command(tool, args, config, backup_dir, via_docker=via_docker)
    env = {**os.environ, "PGPASSWORD": config.password}
    subprocess.run(cmd, env=env, check=True)


def _create_verify_db(admin_engine: Engine, verify_db: str) -> None:
    with admin_engine.connect() as conn:
        conn.execute(text(f"DROP DATABASE IF EXISTS {_quote_ident(verify_db)} WITH (FORCE)"))
        conn.execute(text(f"CREATE DATABASE {_quote_ident(verify_db)}"))


def _drop_verify_db(admin_engine: Engine, verify_db: str) -> None:
    with admin_engine.connect() as conn:
        conn.execute(text(f"DROP DATABASE IF EXISTS {_quote_ident(verify_db)} WITH (FORCE)"))


def _parse_args(argv: list[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--via-docker",
        action="store_true",
        help=f"run pg_dump/pg_restore inside {_DOCKER_IMAGE} to match server version",
    )
    parser.add_argument(
        "--manifest",
        type=Path,
        default=None,
        help="optional path to write the JSON verification manifest",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """Execute a full dump-restore-compare drill against `analytics_marts`."""
    args = _parse_args(argv)
    config = _load_db_config()
    verify_db = verify_target_db_name(config.database)

    admin_engine = _make_engine(config, "postgres", autocommit=True)
    source_engine = _make_engine(config, config.database)
    verify_engine = _make_engine(config, verify_db)

    try:
        source_counts = _query_table_counts(source_engine)
        if not source_counts:
            print(
                f"[FAILED] schema '{TARGET_SCHEMA}' has no base tables in '{config.database}'",
                file=sys.stderr,
            )
            return 1
        source_metadata = _query_schema_metadata(source_engine)

        with tempfile.TemporaryDirectory(prefix="backup_drill_") as tmp_dir:
            backup_dir = Path(tmp_dir)
            dump_host_path = backup_dir / "dump.pg"
            dump_tool_path = "/backup/dump.pg" if args.via_docker else str(dump_host_path)

            _create_verify_db(admin_engine, verify_db)
            try:
                dump_start = time.monotonic()
                _run_pg_tool(
                    "pg_dump",
                    ["-Fc", "-f", dump_tool_path, config.database],
                    config,
                    backup_dir,
                    via_docker=args.via_docker,
                )
                dump_seconds = time.monotonic() - dump_start

                dump_size_bytes = dump_host_path.stat().st_size
                dump_sha256 = sha256_file(dump_host_path)

                restore_start = time.monotonic()
                _run_pg_tool(
                    "pg_restore",
                    ["--no-owner", "--no-privileges", "-d", verify_db, dump_tool_path],
                    config,
                    backup_dir,
                    via_docker=args.via_docker,
                )
                restore_seconds = time.monotonic() - restore_start

                restored_counts = _query_table_counts(verify_engine)
                restored_metadata = _query_schema_metadata(verify_engine)
                source_relations = relations_to_verify(source_metadata)
                restored_relations = relations_to_verify(restored_metadata)
                source_relation_counts = _query_relation_counts(source_engine, source_relations)
                restored_relation_counts = _query_relation_counts(verify_engine, restored_relations)
                source_hashes = _query_relation_hashes(source_engine, source_relations)
                restored_hashes = _query_relation_hashes(verify_engine, restored_relations)
            finally:
                verify_engine.dispose()
                _drop_verify_db(admin_engine, verify_db)

        metadata_mismatches = compare_metadata(source_metadata, restored_metadata)
        relation_count_mismatches = compare_table_counts(
            source_relation_counts, restored_relation_counts
        )
        hash_mismatches = compare_table_hashes(source_hashes, restored_hashes)
        mismatches = [
            *compare_table_counts(source_counts, restored_counts),
            *metadata_mismatches,
            *relation_count_mismatches,
            *hash_mismatches,
        ]
        manifest = build_manifest(
            source_db=config.database,
            verify_db=verify_db,
            dump_size_bytes=dump_size_bytes,
            sha256=dump_sha256,
            dump_seconds=dump_seconds,
            restore_seconds=restore_seconds,
            table_counts=source_counts,
            mismatches=mismatches,
            metadata=source_metadata,
            relation_counts=source_relation_counts,
            row_hashes=source_hashes,
            metadata_mismatches=metadata_mismatches,
        )

        if args.manifest is not None:
            args.manifest.parent.mkdir(parents=True, exist_ok=True)
            args.manifest.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

        print(
            f"Backup/restore drill status={manifest['status']} "
            f"tables={manifest['verified_tables']} "
            f"size={dump_size_bytes:,}B sha256={dump_sha256[:12]}..."
        )
        for mismatch in mismatches:
            print(f"  [MISMATCH] {mismatch}", file=sys.stderr)

        return 0 if manifest["status"] == "ok" else 1
    finally:
        source_engine.dispose()
        verify_engine.dispose()
        admin_engine.dispose()


if __name__ == "__main__":
    raise SystemExit(main())
