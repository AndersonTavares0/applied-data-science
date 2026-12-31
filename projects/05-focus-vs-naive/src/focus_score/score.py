"""Scoring rules of decision 0010, as pure functions (no network, no database).

Input contract (one row per target year, origin and `base_calculo`):

    target_year            int    calendar year being forecast
    origin                 str    "jan" | "apr" | "jul" | "oct"
    focus_forecast         float  Focus median for the year, percent
    bench_last12m          float  last published 12-month IPCA before the origin
    bench_prev_year        float  previous calendar year's IPCA
    bench_last12m_approx   float  optional; last12m using 10th-of-next-month release dates
    bench_prev_year_approx float  optional; prev_year using 10th-of-next-month release dates
    realised               float  calendar-year IPCA compounded from SGS 433
    base_calculo           int    0 (headline) or 1 (sensitivity); not documented in
                                  the BCB OData metadata (inferred as 30-day vs
                                  5-business-day windows, unverified)

Errors are `forecast - realised`, in percentage points (docs/metrics.md).
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from scipy import stats

ORIGINS = ("jan", "apr", "jul", "oct")
BENCHMARKS = ("bench_last12m", "bench_prev_year")
APPROX_BENCHMARKS = ("bench_last12m_approx", "bench_prev_year_approx")
ALPHA = 0.05
HEADLINE_YEARS = range(2002, 2026)


def errors(df: pd.DataFrame, column: str) -> pd.Series:
    """Forecast minus realised; positive means the forecast was too high."""
    return df[column] - df["realised"]


def metrics(err: np.ndarray) -> dict[str, float]:
    err = np.asarray(err, dtype=float)
    return {
        "rmse": float(np.sqrt(np.mean(err**2))),
        "mae": float(np.mean(np.abs(err))),
        "mean_error": float(np.mean(err)),
    }


def _bartlett_lrv(dc: np.ndarray, lag: int) -> float:
    """Bartlett-weighted long-run variance of a centred loss-differential series."""
    n = len(dc)
    gamma = [float(dc[k:] @ dc[: n - k]) / n for k in range(lag + 1)]
    return gamma[0] + 2 * sum((1 - k / (lag + 1)) * gamma[k] for k in range(1, lag + 1))


def dm_hln(e_focus: np.ndarray, e_bench: np.ndarray, lag: int | None = None) -> dict:
    """Diebold-Mariano on squared-error differentials, HLN-corrected.

    d_t = e_focus^2 - e_bench^2, so a negative statistic favours Focus.
    Variance: Bartlett-weighted HAC with `lag` autocovariances, default
    floor(n^(1/3)). Why not the textbook h-1 lags: each target year is forecast
    once per origin, so the series is not overlapping and h = 1; but inflation
    shocks persist across years, so some serial correlation in d_t is plausible
    and a small data-driven lag is cheap insurance. The HLN factor uses h = 1,
    sqrt((n-1)/n), and the p-value comes from t(n-1), two-sided.
    """
    d = np.asarray(e_focus, dtype=float) ** 2 - np.asarray(e_bench, dtype=float) ** 2
    n = len(d)
    if n < 3:
        raise ValueError("need at least 3 targets for a DM test")
    lag = int(np.floor(n ** (1 / 3))) if lag is None else lag
    if float(np.max(np.abs(d))) == 0.0:
        return {
            "n": n,
            "lag": lag,
            "dm": None,
            "hln": None,
            "p_value": 1.0,
            "hac_fallback": False,
        }
    dc = d - d.mean()
    gamma0 = float(dc @ dc) / n
    lrv = _bartlett_lrv(dc, lag)
    hac_fallback = False
    if lrv <= 1e-15:
        if gamma0 <= 1e-15:
            # Constant non-zero differential: zero variance across targets.
            return {
                "n": n,
                "lag": lag,
                "dm": None,
                "hln": None,
                "p_value": 1.0,
                "hac_fallback": False,
            }
        # Degenerate non-positive HAC variance: fall back to lag-0 sample variance
        # rather than silently returning p_value = 1.0.
        lrv = gamma0
        lag = 0
        hac_fallback = True
    dm = float(d.mean() / np.sqrt(lrv / n))
    hln = dm * np.sqrt((n - 1) / n)
    p = float(2 * stats.t.sf(abs(hln), df=n - 1))
    return {
        "n": n,
        "lag": lag,
        "dm": dm,
        "hln": float(hln),
        "p_value": p,
        "hac_fallback": hac_fallback,
    }


def mincer_zarnowitz(
    actual: np.ndarray | pd.Series,
    forecast: np.ndarray | pd.Series,
) -> dict[str, float]:
    """Mincer-Zarnowitz regression actual = alpha + beta * forecast + eps.

    Unbiased, efficient forecasts satisfy alpha = 0, beta = 1, and mean_error = 0
    (where error is forecast - actual, matching `errors()`).
    """
    a = np.asarray(actual, dtype=float)
    f = np.asarray(forecast, dtype=float)
    if a.ndim != 1 or f.ndim != 1 or len(a) != len(f):
        raise ValueError("actual and forecast must be 1D arrays of equal length")
    if len(a) < 2:
        raise ValueError("need at least 2 observations for Mincer-Zarnowitz regression")
    reg = stats.linregress(f, a)
    return {
        "alpha": float(reg.intercept),
        "beta": float(reg.slope),
        "mean_error": float(np.mean(f - a)),
        "r2": float(reg.rvalue**2),
    }


def holm(p_values: list[float]) -> list[float]:
    """Holm step-down adjusted p-values, returned in the input order."""
    m = len(p_values)
    order = np.argsort(p_values)
    adj = [0.0] * m
    running = 0.0
    for rank, i in enumerate(order):
        running = max(running, (m - rank) * p_values[i])
        adj[i] = min(1.0, running)
    return adj


def verdict(rel_rmse: float, adj_p: float, alpha: float = ALPHA) -> str:
    """Decision rule: only a ratio below 1 AND a rejection counts as evidence."""
    if adj_p < alpha:
        if rel_rmse < 1:
            return "Focus is better"
        if rel_rmse > 1:
            return "Focus is worse"
    return "no evidence of a difference"


def scorecard(
    df: pd.DataFrame,
    base_calculo: int = 0,
    years=HEADLINE_YEARS,
    drop_years=(),
    benchmarks: tuple[str, ...] = BENCHMARKS,
) -> dict:
    """Score one configuration: 4 origins x len(benchmarks), Holm across the tests."""
    keep = set(years) - set(drop_years)
    sub = df[(df["base_calculo"] == base_calculo) & df["target_year"].isin(keep)]
    cells = []
    effective_years: set[int] = set()
    for origin in ORIGINS:
        o = sub[sub["origin"] == origin].sort_values("target_year")
        if o.empty:
            continue
        for bench in benchmarks:
            valid = o["focus_forecast"].notna() & o["realised"].notna() & o[bench].notna()
            selected = o[valid]
            effective_years.update(int(y) for y in selected["target_year"].tolist())
            ef = errors(selected, "focus_forecast").to_numpy()
            eb = errors(selected, bench).to_numpy()
            mf, mb = metrics(ef), metrics(eb)
            cells.append(
                {
                    "origin": origin,
                    "benchmark": bench,
                    "focus": mf,
                    "bench": mb,
                    "relative_rmse": mf["rmse"] / mb["rmse"] if mb["rmse"] else None,
                    "test": dm_hln(ef, eb),
                }
            )
    adj = holm([c["test"]["p_value"] for c in cells])
    for c, a in zip(cells, adj, strict=True):
        c["holm_p"] = a
        rel = c["relative_rmse"]
        c["verdict"] = verdict(rel if rel is not None else 1.0, a)
    return {"base_calculo": base_calculo, "years": sorted(effective_years), "cells": cells}


def sensitivities(df: pd.DataFrame) -> dict[str, dict]:
    """The sensitivities fixed in decision 0010 that need only this input."""
    result = {
        "without_2015_2021": scorecard(df, drop_years=(2015, 2021)),
        "years_2000_2025": scorecard(df, years=range(2000, 2026)),
        "base_calculo_1": scorecard(df, base_calculo=1),
    }
    if all(col in df.columns for col in APPROX_BENCHMARKS):
        result["approx_release_dates"] = scorecard(df, benchmarks=APPROX_BENCHMARKS)
    return result
