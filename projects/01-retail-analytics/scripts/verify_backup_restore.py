#!/usr/bin/env python3
"""Verify PostgreSQL backup and restore integrity for the `analytics_marts` schema.

    uv run python projects/01-retail-analytics/scripts/verify_backup_restore.py
    uv run python projects/01-retail-analytics/scripts/verify_backup_restore.py \
        --via-docker --manifest /tmp/backup_manifest.json

Dumps the live source database in custom format (`pg_dump -Fc`), computes a
SHA-256 checksum, restores into an isolated `*_restore_verify` database,
compares every table row count in `analytics_marts`, and always drops the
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
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import URL

TARGET_SCHEMA = "analytics_marts"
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


def build_manifest(
    source_db: str,
    verify_db: str,
    dump_size_bytes: int,
    sha256: str,
    dump_seconds: float,
    restore_seconds: float,
    table_counts: dict[str, int],
    mismatches: list[str],
) -> dict[str, Any]:
    """Build the JSON-serialisable verification manifest."""
    status = "ok" if (not mismatches and table_counts) else "mismatch"
    return {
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
    return [
        "docker",
        "run",
        "--rm",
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
            finally:
                verify_engine.dispose()
                _drop_verify_db(admin_engine, verify_db)

        mismatches = compare_table_counts(source_counts, restored_counts)
        manifest = build_manifest(
            source_db=config.database,
            verify_db=verify_db,
            dump_size_bytes=dump_size_bytes,
            sha256=dump_sha256,
            dump_seconds=dump_seconds,
            restore_seconds=restore_seconds,
            table_counts=source_counts,
            mismatches=mismatches,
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
