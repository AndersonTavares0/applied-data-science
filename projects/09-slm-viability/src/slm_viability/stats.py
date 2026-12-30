"""Small-sample uncertainty helpers for Project 09.

Why this module exists:
    Several headline claims rest on small fixed suites (30/30, 18/30, 18/18,
    n = 7 models). Reporting 1.0 as a certainty hides sampling uncertainty.
    Wilson score intervals are used for binomial rates and deterministic seeded
    bootstrap intervals for empirical-trial statistics.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from typing import Any

import numpy as np


def wilson_ci(successes: int, n: int, *, z: float = 1.959963984540054) -> dict[str, float | int]:
    """Wilson score 95% interval for a binomial proportion (never collapses to [1, 1])."""
    if n <= 0:
        raise ValueError("n must be strictly positive.")
    if successes < 0 or successes > n:
        raise ValueError("successes must be between 0 and n.")
    p = successes / n
    denom = 1.0 + z * z / n
    centre = (p + z * z / (2.0 * n)) / denom
    half = (z * math.sqrt((p * (1.0 - p) + z * z / (4.0 * n)) / n)) / denom
    low = max(0.0, centre - half)
    high = min(1.0, centre + half)
    return {
        "successes": int(successes),
        "n": int(n),
        "point": round(p, 6),
        "ci95_low": round(low, 6),
        "ci95_high": round(high, 6),
    }


def bootstrap_ci(
    values: Sequence[float],
    *,
    statistic: str = "mean",
    n_boot: int = 2000,
    seed: int = 42,
) -> dict[str, float | int | str]:
    """Deterministic percentile bootstrap 95% CI for a sample statistic."""
    arr = np.asarray(values, dtype=float)
    if arr.size == 0:
        raise ValueError("values must not be empty.")
    funcs: dict[str, Callable[[np.ndarray], float]] = {
        "mean": lambda a: float(np.mean(a)),
        "median": lambda a: float(np.median(a)),
    }
    if statistic not in funcs:
        raise ValueError(f"unsupported statistic={statistic!r}")
    fn = funcs[statistic]
    rng = np.random.default_rng(seed)
    idx = rng.integers(0, arr.size, size=(n_boot, arr.size))
    samples = arr[idx]
    draws = np.apply_along_axis(fn, 1, samples)
    low, high = np.quantile(draws, [0.025, 0.975])
    return {
        "statistic": statistic,
        "estimate": round(fn(arr), 4),
        "ci95_low": round(float(low), 4),
        "ci95_high": round(float(high), 4),
        "n_boot": int(n_boot),
        "seed": int(seed),
    }


def summarize_distribution(
    values: Sequence[float],
    *,
    n_boot: int = 2000,
    seed: int = 42,
) -> dict[str, Any]:
    """Summarize a measured distribution with point estimates and bootstrap CIs."""
    arr = [float(v) for v in values]
    if not arr:
        raise ValueError("values must not be empty.")
    mean_ci = bootstrap_ci(arr, statistic="mean", n_boot=n_boot, seed=seed)
    median_ci = bootstrap_ci(arr, statistic="median", n_boot=n_boot, seed=seed)
    return {
        "n": len(arr),
        "mean": round(float(np.mean(arr)), 4),
        "median": round(float(np.median(arr)), 4),
        "std": round(float(np.std(arr, ddof=1)), 4) if len(arr) > 1 else 0.0,
        "min": round(min(arr), 4),
        "max": round(max(arr), 4),
        "mean_ci95": [mean_ci["ci95_low"], mean_ci["ci95_high"]],
        "median_ci95": [median_ci["ci95_low"], median_ci["ci95_high"]],
        "bootstrap": {"n_boot": n_boot, "seed": seed},
        "values": [round(v, 4) for v in arr],
    }


def binomial_rate_from_text(successes: int, n: int) -> dict[str, Any]:
    """Rate + Wilson CI + explicit zero-failure caveat."""
    ci = wilson_ci(successes, n)
    return {
        **ci,
        "note": (
            "Point estimate is exact for the observed fixed suite; the Wilson 95% "
            "interval shows uncertainty about the underlying population rate."
        ),
    }
