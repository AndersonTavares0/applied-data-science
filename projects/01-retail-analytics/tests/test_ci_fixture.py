"""The CI fixture must stay tiny, synthetic and aligned with the dataset manifest."""

from __future__ import annotations

import csv
import hashlib
from pathlib import Path

import pytest
from retail.config import Settings
from retail.datasets import OLIST_FILES, OlistFile
from retail.io import DatasetValidationError, count_rows, inspect_file, validate_dataset

FIXTURE = Path(__file__).parent / "fixtures" / "ci"


def test_fixture_covers_every_manifest_file_with_few_rows() -> None:
    for spec in OLIST_FILES:
        path = FIXTURE / spec.filename
        assert path.exists(), spec.filename
        assert 0 < count_rows(path) < 20, spec.filename


def test_fixture_ids_are_obviously_synthetic() -> None:
    for name in ("olist_orders_dataset.csv", "olist_customers_dataset.csv"):
        ids = [line.split(",")[0] for line in (FIXTURE / name).read_text().splitlines()[1:]]
        assert all(i.startswith("synthetic-") for i in ids), name


# ---------------------------------------------------------------------------
# Documented edge cases from docs/ci-fixture.md
# ---------------------------------------------------------------------------


def _rows(name: str) -> list[dict[str, str]]:
    with (FIXTURE / name).open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def test_fixture_has_documented_dimensions_and_only_synthetic_ids() -> None:
    orders = _rows("olist_orders_dataset.csv")
    customers = _rows("olist_customers_dataset.csv")
    sellers = _rows("olist_sellers_dataset.csv")
    assert len(orders) == 8
    assert len(customers) == 8
    assert len(sellers) == 2

    for spec_name in (
        "olist_orders_dataset.csv",
        "olist_customers_dataset.csv",
        "olist_sellers_dataset.csv",
        "olist_order_items_dataset.csv",
        "olist_products_dataset.csv",
        "olist_order_reviews_dataset.csv",
    ):
        rows = _rows(spec_name)
        id_columns = [
            column for column in rows[0] if column.endswith("_id") and column != "order_item_id"
        ]
        assert id_columns, spec_name
        for row in rows:
            for column in id_columns:
                assert row[column].startswith("synthetic-"), (spec_name, column, row[column])


def test_fixture_exercises_late_on_time_canceled_and_in_transit_orders() -> None:
    orders = {row["order_id"]: row for row in _rows("olist_orders_dataset.csv")}
    late_ids = {"synthetic-order-02", "synthetic-order-08"}
    on_time_ids = {
        "synthetic-order-01",
        "synthetic-order-03",
        "synthetic-order-04",
        "synthetic-order-06",
    }
    for order_id in late_ids:
        order = orders[order_id]
        assert order["order_delivered_customer_date"] > order["order_estimated_delivery_date"]
    for order_id in on_time_ids:
        order = orders[order_id]
        assert order["order_delivered_customer_date"] <= order["order_estimated_delivery_date"]

    canceled = orders["synthetic-order-05"]
    assert canceled["order_status"] == "canceled"
    for column in (
        "order_approved_at",
        "order_delivered_carrier_date",
        "order_delivered_customer_date",
    ):
        assert canceled[column] == ""

    in_transit = orders["synthetic-order-07"]
    assert in_transit["order_status"] == "shipped"
    assert in_transit["order_delivered_carrier_date"] != ""
    assert in_transit["order_delivered_customer_date"] == ""


def test_fixture_exercises_missing_reviews_and_two_reviews_latest_wins() -> None:
    reviews = _rows("olist_order_reviews_dataset.csv")
    by_order: dict[str, list[dict[str, str]]] = {}
    for review in reviews:
        by_order.setdefault(review["order_id"], []).append(review)

    assert {"synthetic-order-04", "synthetic-order-05", "synthetic-order-07"}.isdisjoint(by_order)
    two = by_order["synthetic-order-06"]
    assert len(two) == 2
    latest = max(two, key=lambda row: row["review_creation_date"])
    assert latest["review_id"] == "synthetic-review-05"
    assert latest["review_score"] == "5"
    assert min(row["review_creation_date"] for row in two) < latest["review_creation_date"]


def test_fixture_exercises_multi_item_and_multi_seller_orders() -> None:
    items = _rows("olist_order_items_dataset.csv")
    by_order: dict[str, list[dict[str, str]]] = {}
    for item in items:
        by_order.setdefault(item["order_id"], []).append(item)

    assert len(by_order["synthetic-order-01"]) == 2
    assert {item["seller_id"] for item in by_order["synthetic-order-01"]} == {"synthetic-seller-01"}

    assert len(by_order["synthetic-order-03"]) == 2
    assert {item["seller_id"] for item in by_order["synthetic-order-03"]} == {
        "synthetic-seller-01",
        "synthetic-seller-02",
    }
    assert by_order["synthetic-order-03"][0]["order_item_id"] == "1"
    assert by_order["synthetic-order-03"][1]["order_item_id"] == "2"


def test_fixture_exercises_split_payment_and_missing_payment() -> None:
    payments = _rows("olist_order_payments_dataset.csv")
    by_order: dict[str, list[dict[str, str]]] = {}
    for payment in payments:
        by_order.setdefault(payment["order_id"], []).append(payment)

    split = by_order["synthetic-order-03"]
    assert len(split) == 2
    assert [row["payment_sequential"] for row in split] == ["1", "2"]
    assert {row["payment_type"] for row in split} == {"voucher", "credit_card"}
    assert "synthetic-order-07" not in by_order


def test_fixture_exercises_repeat_customer_by_customer_unique_id() -> None:
    customers = _rows("olist_customers_dataset.csv")
    by_unique: dict[str, list[str]] = {}
    for customer in customers:
        by_unique.setdefault(customer["customer_unique_id"], []).append(customer["customer_id"])

    repeated = by_unique["synthetic-person-01"]
    assert len(repeated) == 2
    assert len(set(repeated)) == 2
    assert all(customer_id.startswith("synthetic-cust-") for customer_id in repeated)


def test_fixture_preserves_empty_string_cells_including_empty_product() -> None:
    products = {row["product_id"]: row for row in _rows("olist_products_dataset.csv")}
    empty_product = products["synthetic-prod-03"]
    assert empty_product["product_id"] == "synthetic-prod-03"
    for column, value in empty_product.items():
        if column != "product_id":
            assert value == "", column

    reviews = {row["review_id"]: row for row in _rows("olist_order_reviews_dataset.csv")}
    assert reviews["synthetic-review-01"]["review_comment_title"] == ""
    assert reviews["synthetic-review-01"]["review_comment_message"] == ""
    assert reviews["synthetic-review-02"]["review_comment_title"] == ""
    assert reviews["synthetic-review-02"]["review_comment_message"] != ""


def test_fixture_exercises_duplicate_geolocation_rows_per_zip_prefix() -> None:
    rows = _rows("olist_geolocation_dataset.csv")
    matching = [row for row in rows if row["geolocation_zip_code_prefix"] == "00101"]
    assert len(matching) == 2
    assert matching[0]["geolocation_lat"] != matching[1]["geolocation_lat"]
    assert matching[0]["geolocation_city"] != matching[1]["geolocation_city"]


# ---------------------------------------------------------------------------
# Optional SHA-256 support for the dataset manifest (synthetic fixture only)
# ---------------------------------------------------------------------------
def _write_synthetic_csv(tmp_path: Path) -> Path:
    path = tmp_path / "synthetic.csv"
    path.write_text("id,value\n1,hello\n", encoding="utf-8")
    return path


def _synthetic_spec(path: Path, *, sha256: str | None) -> OlistFile:
    return OlistFile(
        filename=path.name,
        table="synthetic",
        size_bytes=path.stat().st_size,
        min_rows=1,
        description="synthetic checksum fixture",
        sha256=sha256,
    )


def test_optional_sha256_accepts_a_matching_synthetic_file(tmp_path: Path) -> None:
    path = _write_synthetic_csv(tmp_path)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    spec = _synthetic_spec(path, sha256=digest)
    status = inspect_file(spec, tmp_path)
    assert status.present and status.size_ok and status.sha256_ok and status.ok
    assert status.actual_sha256 == digest
    assert validate_dataset(Settings(data_dir=tmp_path), files=[spec])[0].ok


def test_optional_sha256_rejects_a_mismatched_synthetic_file(tmp_path: Path) -> None:
    path = _write_synthetic_csv(tmp_path)
    spec = _synthetic_spec(path, sha256="0" * 64)
    status = inspect_file(spec, tmp_path)
    assert status.present and status.size_ok and not status.sha256_ok and not status.ok
    with pytest.raises(DatasetValidationError, match="synthetic.csv"):
        validate_dataset(Settings(data_dir=tmp_path), files=[spec])
