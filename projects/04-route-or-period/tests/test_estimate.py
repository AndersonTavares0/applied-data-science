"""Tests for the route-versus-period estimators, on synthetic data (no database)."""

from __future__ import annotations

import pandas as pd
import pytest
from route_period.estimate import (
    late_share_by_quarter,
    period_split,
    seller_gaps,
    within_seller_gap,
)


def frame(rows: list[tuple]) -> pd.DataFrame:
    return pd.DataFrame(
        rows,
        columns=[
            "seller_id",
            "seller_state",
            "customer_state",
            "purchase_quarter",
            "delivered_orders",
            "late_orders",
        ],
    )


def two_sellers() -> pd.DataFrame:
    # Seller a: 10% late in SP, 30% in RJ. Seller b: 20% late in SP, 40% in RJ.
    return frame(
        [
            ("a", "SP", "SP", "2017-01-01", 100, 10),
            ("a", "SP", "RJ", "2017-01-01", 100, 30),
            ("b", "SP", "SP", "2017-01-01", 100, 20),
            ("b", "SP", "RJ", "2017-01-01", 100, 40),
        ]
    )


def test_gap_is_per_seller_difference() -> None:
    result = within_seller_gap(two_sellers(), "RJ", "SP", min_orders=10, n_boot=200)
    assert result["sellers"] == 2
    assert result["gap_pp"] == pytest.approx(20.0)


def test_seller_missing_one_side_is_dropped() -> None:
    rows = two_sellers()
    extra = frame([("c", "SP", "SP", "2017-01-01", 500, 5)])  # no Rio orders at all
    gaps = seller_gaps(pd.concat([rows, extra]), "RJ", "SP", "SP", min_orders=10)
    assert set(gaps["seller_id"]) == {"a", "b"}


def test_min_orders_applies_to_each_side() -> None:
    thin = frame(
        [
            ("d", "SP", "SP", "2017-01-01", 400, 4),
            ("d", "SP", "RJ", "2017-01-01", 3, 3),  # 3 Rio orders is not a rate
        ]
    )
    assert within_seller_gap(thin, "RJ", "SP", min_orders=10)["sellers"] == 0


def test_a_route_effect_driven_only_by_seller_mix_gives_zero_gap() -> None:
    # Bad sellers ship mostly to Rio, good sellers mostly to SP, but each seller is
    # equally late in both: the pooled Rio rate is worse, the within-seller gap is 0.
    mixed = frame(
        [
            ("bad", "SP", "SP", "2017-01-01", 20, 10),
            ("bad", "SP", "RJ", "2017-01-01", 200, 100),
            ("good", "SP", "SP", "2017-01-01", 200, 10),
            ("good", "SP", "RJ", "2017-01-01", 20, 1),
        ]
    )
    pooled = late_share_by_quarter(mixed, ["SP", "RJ"]).set_index("customer_state")["late_pct"]
    assert pooled["RJ"] > pooled["SP"] + 20
    assert within_seller_gap(mixed, "RJ", "SP", min_orders=10, n_boot=200)["gap_pp"] == 0


def test_interval_is_reproducible_and_brackets_the_estimate() -> None:
    a = within_seller_gap(two_sellers(), "RJ", "SP", n_boot=300, seed=1)
    b = within_seller_gap(two_sellers(), "RJ", "SP", n_boot=300, seed=1)
    assert a == b
    assert a["ci_low_pp"] <= a["gap_pp"] <= a["ci_high_pp"]


def test_period_split_separates_episode_from_reference() -> None:
    rows = frame(
        [
            ("a", "SP", "RJ", "2017-01-01", 100, 4),
            ("a", "SP", "RJ", "2017-10-01", 100, 25),
            ("a", "SP", "SP", "2017-01-01", 100, 4),
            ("a", "SP", "SP", "2017-10-01", 100, 5),
            ("a", "SP", "RJ", "2016-10-01", 100, 90),  # before the reference start
            ("a", "SP", "SP", "2016-10-01", 100, 90),
        ]
    )
    out = period_split(rows, ["SP", "RJ"], ("2017-10-01", "2017-10-01"), "2017-01-01")
    rj = out.set_index("customer_state").loc["RJ"]
    assert rj["episode_late_pct"] == 25.0
    assert rj["reference_late_pct"] == 4.0


def test_missing_columns_are_reported() -> None:
    with pytest.raises(ValueError, match="missing columns"):
        within_seller_gap(pd.DataFrame({"seller_id": ["a"]}), "RJ", "SP")
