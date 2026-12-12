"""The CI fixture must stay tiny, synthetic and aligned with the dataset manifest."""

from pathlib import Path

from retail.datasets import OLIST_FILES
from retail.io import count_rows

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
