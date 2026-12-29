"""Pure offline unit tests for `scripts/verify_backup_restore.py`."""

from __future__ import annotations

import hashlib
import importlib.util
import sys
from pathlib import Path
from types import ModuleType

import pytest

_SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "verify_backup_restore.py"


def _load_script() -> ModuleType:
    spec = importlib.util.spec_from_file_location("verify_backup_restore", _SCRIPT_PATH)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


vbr = _load_script()


def test_sha256_file_matches_hashlib(tmp_path: Path) -> None:
    payload = b"olist-backup-drill-" * 10_000
    target = tmp_path / "sample.pg"
    target.write_bytes(payload)

    expected = hashlib.sha256(payload).hexdigest()
    assert vbr.sha256_file(target) == expected


@pytest.mark.parametrize(
    ("source_db", "expected"),
    [
        ("olist", "olist_restore_verify"),
        ("olist_ci", "olist_ci_restore_verify"),
        ("Analytics_DB_2026", "Analytics_DB_2026_restore_verify"),
    ],
)
def test_verify_target_db_name_accepts_valid_names(source_db: str, expected: str) -> None:
    assert vbr.verify_target_db_name(source_db) == expected


@pytest.mark.parametrize("bad_name", ["", "olist; drop", "olist-db", "olist db", 'a"b'])
def test_verify_target_db_name_rejects_unsafe_names(bad_name: str) -> None:
    with pytest.raises(ValueError):
        vbr.verify_target_db_name(bad_name)


def test_compare_table_counts_exact_match() -> None:
    counts = {"fct_orders": 99441, "dim_customers": 96096}
    assert vbr.compare_table_counts(counts, dict(counts)) == []


def test_compare_table_counts_reports_all_mismatch_types() -> None:
    source = {"fct_orders": 100, "dim_customers": 50, "mart_missing": 10}
    restored = {"fct_orders": 99, "dim_customers": 50, "mart_extra": 5}

    mismatches = vbr.compare_table_counts(source, restored)
    assert len(mismatches) == 3
    assert any("missing" in msg and "mart_missing" in msg for msg in mismatches)
    assert any("extra" in msg and "mart_extra" in msg for msg in mismatches)
    assert any("fct_orders" in msg and "100" in msg and "99" in msg for msg in mismatches)


def test_build_manifest_ok_status() -> None:
    manifest = vbr.build_manifest(
        source_db="olist",
        verify_db="olist_restore_verify",
        dump_size_bytes=4096,
        sha256="abc123",
        dump_seconds=1.2345,
        restore_seconds=2.3456,
        table_counts={"fct_orders": 10, "dim_customers": 5},
        mismatches=[],
    )

    assert manifest == {
        "source_db": "olist",
        "verify_db": "olist_restore_verify",
        "dump_size_bytes": 4096,
        "sha256": "abc123",
        "dump_seconds": 1.234,
        "restore_seconds": 2.346,
        "verified_tables": 2,
        "table_counts": {"dim_customers": 5, "fct_orders": 10},
        "status": "ok",
    }


def test_build_manifest_mismatch_status() -> None:
    manifest = vbr.build_manifest(
        source_db="olist",
        verify_db="olist_restore_verify",
        dump_size_bytes=4096,
        sha256="abc123",
        dump_seconds=1.0,
        restore_seconds=2.0,
        table_counts={"fct_orders": 10},
        mismatches=["row count mismatch for fct_orders: source=10, restored=9"],
    )

    assert manifest["status"] == "mismatch"
    assert manifest["verified_tables"] == 1
