"""Guards headline numbers in the site copy against the published mart export.

These are pure unit tests: they read the committed JSON under web/src/data and
the copy files, with no network and no database. A figure that drifts from the
data, or a copy edit that reintroduces a wrong percentage, fails CI here.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
P01 = REPO / "web" / "src" / "data" / "p01.json"
COPY_FILES = [
    REPO / "web" / "src" / "content" / "en.ts",
    REPO / "web" / "src" / "content" / "pt.ts",
]


def _revenue_for_month(prefix: str) -> float:
    rows = json.loads(P01.read_text(encoding="utf-8"))["revenueMonthly"]
    return next(row["revenue_brl"] for row in rows if row["month"].startswith(prefix))


def test_nov_over_oct_2017_revenue_growth_rounds_to_53_3() -> None:
    growth_pct = (_revenue_for_month("2017-11") / _revenue_for_month("2017-10") - 1) * 100
    assert round(growth_pct, 1) == 53.3


@pytest.mark.parametrize("path", COPY_FILES, ids=lambda p: p.name)
def test_copy_quotes_53_percent_and_not_the_old_63(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    assert "63%" not in text
    assert "53%" in text
