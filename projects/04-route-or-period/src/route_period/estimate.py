"""Estimators for Project 04: does lateness travel with the route, or with the period?

Input is `analytics_marts.mart_seller_route_quarter`: one row per seller, destination
state and purchase quarter, with delivered and late order counts. Everything here is
a plain function of that frame, so it runs without a database.

Two design choices carry the result and are easy to get wrong:

* Within-seller comparison. A route can look slow only because the sellers who use
  it are slow. Comparing each seller with itself (its Rio orders against its own
  Sao Paulo orders) removes that. Each seller counts once, so a very large seller
  cannot decide the answer; an order-weighted version is reported as a check.
* Cluster bootstrap over sellers. Orders from one seller are not independent, so
  the interval resamples sellers, not orders.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

REQUIRED = {
    "seller_id",
    "seller_state",
    "customer_state",
    "purchase_quarter",
    "delivered_orders",
    "late_orders",
}


def _check(frame: pd.DataFrame) -> None:
    missing = REQUIRED - set(frame.columns)
    if missing:
        raise ValueError(f"missing columns: {sorted(missing)}")


def seller_gaps(
    frame: pd.DataFrame,
    destination: str,
    baseline: str,
    seller_state: str,
    min_orders: int,
) -> pd.DataFrame:
    """One row per seller with at least `min_orders` delivered to BOTH states.

    The threshold is on each side separately: a seller with 400 orders to Sao Paulo
    and 3 to Rio has no usable Rio rate, so it is left out instead of averaged in.
    """
    _check(frame)
    sub = frame[
        (frame["seller_state"] == seller_state)
        & frame["customer_state"].isin([destination, baseline])
    ]
    totals = (
        sub.groupby(["seller_id", "customer_state"])[["delivered_orders", "late_orders"]]
        .sum()
        .unstack("customer_state")
    )
    out = pd.DataFrame(index=totals.index)
    for label, state in (("dest", destination), ("base", baseline)):
        out[f"n_{label}"] = totals[("delivered_orders", state)]
        out[f"rate_{label}"] = totals[("late_orders", state)] / totals[("delivered_orders", state)]
    out = out.dropna()
    out = out[(out["n_dest"] >= min_orders) & (out["n_base"] >= min_orders)]
    out["gap"] = out["rate_dest"] - out["rate_base"]
    return out.reset_index()


def within_seller_gap(
    frame: pd.DataFrame,
    destination: str,
    baseline: str,
    seller_state: str = "SP",
    min_orders: int = 10,
    n_boot: int = 2000,
    seed: int = 7,
) -> dict:
    """Mean per-seller late-rate gap (destination minus baseline), in percentage points."""
    gaps = seller_gaps(frame, destination, baseline, seller_state, min_orders)
    if gaps.empty:
        return {
            "sellers": 0,
            "gap_pp": None,
            "ci_low_pp": None,
            "ci_high_pp": None,
            "weighted_gap_pp": None,
        }
    values = gaps["gap"].to_numpy()
    rng = np.random.default_rng(seed)
    draws = values[rng.integers(0, len(values), size=(n_boot, len(values)))].mean(axis=1)
    low, high = np.percentile(draws, [2.5, 97.5])
    return {
        "sellers": int(len(values)),
        "gap_pp": round(float(values.mean() * 100), 2),
        "ci_low_pp": round(float(low * 100), 2),
        "ci_high_pp": round(float(high * 100), 2),
        "weighted_gap_pp": round(float(np.average(values, weights=gaps["n_dest"]) * 100), 2),
    }


def late_share_by_quarter(
    frame: pd.DataFrame, destinations: list[str], seller_state: str = "SP"
) -> pd.DataFrame:
    """Late share and order count per purchase quarter and destination."""
    _check(frame)
    sub = frame[
        (frame["seller_state"] == seller_state) & frame["customer_state"].isin(destinations)
    ]
    grouped = sub.groupby(["purchase_quarter", "customer_state"], as_index=False)[
        ["delivered_orders", "late_orders"]
    ].sum()
    grouped["late_pct"] = (100 * grouped["late_orders"] / grouped["delivered_orders"]).round(2)
    return grouped.sort_values(["purchase_quarter", "customer_state"]).reset_index(drop=True)


def in_window(frame: pd.DataFrame, start: str, end: str) -> pd.DataFrame:
    """Rows whose purchase quarter starts within [start, end], inclusive."""
    quarter = pd.to_datetime(frame["purchase_quarter"])
    return frame[(quarter >= pd.Timestamp(start)) & (quarter <= pd.Timestamp(end))]


def period_split(
    frame: pd.DataFrame,
    destinations: list[str],
    episode: tuple[str, str],
    reference_start: str,
    seller_state: str = "SP",
) -> pd.DataFrame:
    """Late share per destination inside the episode and in the reference quarters.

    The reference is every quarter from `reference_start` that is not in the episode.
    The episode was chosen after reading the quarterly series, so this split is
    descriptive, not a test of a hypothesis fixed beforehand.
    """
    _check(frame)
    sub = frame[
        (frame["seller_state"] == seller_state) & frame["customer_state"].isin(destinations)
    ].copy()
    quarter = pd.to_datetime(sub["purchase_quarter"])
    inside = (quarter >= pd.Timestamp(episode[0])) & (quarter <= pd.Timestamp(episode[1]))
    sub["period"] = np.where(inside, "episode", "reference")
    sub = sub[inside | (quarter >= pd.Timestamp(reference_start))]
    table = sub.groupby(["customer_state", "period"])[["delivered_orders", "late_orders"]].sum()
    rows = []
    for state in destinations:
        row = {"customer_state": state}
        for period in ("episode", "reference"):
            n = int(table.loc[(state, period), "delivered_orders"])
            late = int(table.loc[(state, period), "late_orders"])
            row[f"{period}_orders"] = n
            row[f"{period}_late_pct"] = round(100 * late / n, 2)
        rows.append(row)
    return pd.DataFrame(rows)
