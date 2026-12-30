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


# ---------------------------------------------------------------------------
# Schema metadata, canonical row hashes and richer manifest
# ---------------------------------------------------------------------------


def test_canonical_row_bytes_distinguishes_null_empty_and_delimiters() -> None:
    assert vbr.canonical_row_bytes([None]) != vbr.canonical_row_bytes([""])
    assert vbr.canonical_row_bytes(["a|b"]) != vbr.canonical_row_bytes(["a", "b"])
    assert vbr.canonical_row_bytes(["a;b"]) != vbr.canonical_row_bytes(["a", "b"])


def test_hash_canonical_rows_is_order_sensitive_and_repeatable() -> None:
    rows = [(1, "a"), (2, None), (3, "")]
    first = vbr.hash_canonical_rows(rows)
    assert first == vbr.hash_canonical_rows(list(rows))
    assert first != vbr.hash_canonical_rows(list(reversed(rows)))
    assert len(first) == 64


def test_compare_table_hashes_reports_all_mismatch_types() -> None:
    source = {"raw.orders": "aaa", "analytics_marts.fct_orders": "bbb"}
    restored = {"raw.orders": "ccc", "analytics_marts.extra": "ddd"}
    mismatches = vbr.compare_table_hashes(source, restored)

    assert len(mismatches) == 3
    assert any("missing" in msg and "fct_orders" in msg for msg in mismatches)
    assert any("extra" in msg and "extra" in msg for msg in mismatches)
    assert any("digest mismatch" in msg and "raw.orders" in msg for msg in mismatches)


def _metadata_snapshot() -> dict:
    return {
        "tables": {
            "raw": ["orders"],
            "analytics_staging": [],
            "analytics_marts": ["fct_orders"],
        },
        "views": {
            "raw": [],
            "analytics_staging": ["stg_orders", "stg_customers"],
            "analytics_marts": [],
        },
        "columns": {
            "raw.orders": ["order_id:text:nullable=NO:default=None"],
            "analytics_marts.fct_orders": ["order_id:text:nullable=NO:default=None"],
        },
        "constraints": {
            "analytics_marts.fct_orders": ["fct_orders_pk:p:PRIMARY KEY (order_id)"],
        },
        "indexes": {
            "analytics_marts.fct_orders": [
                "fct_orders_pk:CREATE UNIQUE INDEX fct_orders_pk ON analytics_marts.fct_orders "
                "USING btree (order_id)"
            ],
        },
        "view_definitions": {
            "analytics_staging.stg_orders": " SELECT orders.order_id FROM raw.orders;",
            "analytics_staging.stg_customers": " SELECT customers.customer_id FROM raw.customers;",
        },
    }


def test_compare_metadata_identical_snapshots_have_no_mismatches() -> None:
    assert vbr.compare_metadata(_metadata_snapshot(), _metadata_snapshot()) == []


def test_compare_metadata_detects_schema_table_column_constraint_index_and_view_drift() -> None:
    source = _metadata_snapshot()
    restored = _metadata_snapshot()
    restored["tables"]["raw"] = ["orders", "extra_table"]
    restored["views"]["analytics_staging"] = ["stg_orders"]
    restored["columns"]["analytics_marts.fct_orders"] = ["order_id:text:nullable=YES:default=None"]
    restored["constraints"]["analytics_marts.fct_orders"] = []
    restored["indexes"]["analytics_marts.fct_orders"] = ["other_idx:CREATE INDEX ..."]
    restored["view_definitions"]["analytics_staging.stg_orders"] = "SELECT 1;"

    mismatches = vbr.compare_metadata(source, restored)
    joined = "\n".join(mismatches)
    assert "extra table in restored raw: extra_table" in joined
    assert "missing view in restored analytics_staging: stg_customers" in joined
    assert "missing column" in joined or "extra column" in joined
    assert "missing constraint" in joined
    assert "missing index" in joined
    assert "view definition mismatch for analytics_staging.stg_orders" in joined


def test_relations_to_verify_selects_raw_marts_and_critical_views_only() -> None:
    metadata = _metadata_snapshot()
    metadata["views"]["analytics_staging"].append("stg_other_view")
    metadata["tables"]["analytics_staging"] = ["ignored_table"]
    relations = vbr.relations_to_verify(metadata)

    assert ("raw", "orders") in relations
    assert ("analytics_marts", "fct_orders") in relations
    assert ("analytics_staging", "stg_orders") in relations
    assert ("analytics_staging", "stg_customers") in relations
    assert ("analytics_staging", "stg_other_view") not in relations
    assert ("analytics_staging", "ignored_table") not in relations


def test_build_manifest_includes_verification_details_when_supplied() -> None:
    metadata = _metadata_snapshot()
    manifest = vbr.build_manifest(
        source_db="olist",
        verify_db="olist_restore_verify",
        dump_size_bytes=4096,
        sha256="abc123",
        dump_seconds=1.0,
        restore_seconds=2.0,
        table_counts={"fct_orders": 10},
        mismatches=[],
        metadata=metadata,
        relation_counts={"raw.orders": 10, "analytics_marts.fct_orders": 10},
        row_hashes={"raw.orders": "h1", "analytics_marts.fct_orders": "h2"},
        metadata_mismatches=[],
    )

    assert manifest["status"] == "ok"
    assert manifest["schema_metadata"] == metadata
    assert manifest["relation_counts"] == {
        "analytics_marts.fct_orders": 10,
        "raw.orders": 10,
    }
    assert manifest["table_row_hashes"] == {
        "analytics_marts.fct_orders": "h2",
        "raw.orders": "h1",
    }
    assert manifest["metadata_mismatches"] == []
