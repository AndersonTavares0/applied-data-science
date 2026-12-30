"""Statistical summaries for Project 07 (decision 0016).

Provides exact Clopper-Pearson binomial confidence intervals and nonparametric
duration summaries (median, quartiles, IQR, min, max) for small-N reliability
and reproducibility trials. No null-hypothesis significance tests or p-values
are computed here by design.
"""

from __future__ import annotations

import math
from typing import Any

from scipy.stats import beta

PROTOCOL_VERSION = "0016"
RQ2_SCENARIOS = (
    "S1_backup_integrity",
    "S2_fixture_schema",
    "S3_freshness_slo",
)


def clopper_pearson_ci(k: int, n: int, alpha: float = 0.05) -> tuple[float, float]:
    """Return the exact two-sided Clopper-Pearson (1 - alpha) binomial interval.

    Boundary cases (`k == 0` and `k == n`) are handled explicitly so the
    returned bounds stay exact at 0.0 and 1.0 rather than NaN from `beta.ppf`.
    """
    if isinstance(k, bool) or isinstance(n, bool):
        raise ValueError("k and n must be integers, not booleans")
    if n <= 0:
        raise ValueError(f"n must be positive, got {n}")
    if k < 0 or k > n:
        raise ValueError(f"k must satisfy 0 <= k <= n, got k={k}, n={n}")
    if not (0.0 < alpha < 1.0):
        raise ValueError(f"alpha must be in (0, 1), got {alpha}")

    lower = 0.0 if k == 0 else float(beta.ppf(alpha / 2.0, k, n - k + 1))
    upper = 1.0 if k == n else float(beta.ppf(1.0 - alpha / 2.0, k + 1, n - k))
    return (round(lower, 4), round(upper, 4))


def _quantile(sorted_values: list[float], p: float) -> float:
    """Linear-interpolation quantile matching NumPy's default method."""
    n = len(sorted_values)
    if n == 1:
        return sorted_values[0]
    pos = p * (n - 1)
    lo = math.floor(pos)
    hi = math.ceil(pos)
    if lo == hi:
        return sorted_values[lo]
    weight = pos - lo
    return sorted_values[lo] * (1.0 - weight) + sorted_values[hi] * weight


def summarize_durations(values: list[float]) -> dict[str, float | int | None]:
    """Summarize observed durations with nonparametric order statistics."""
    if not values:
        return {
            "n": 0,
            "median": None,
            "q25": None,
            "q75": None,
            "iqr": None,
            "min": None,
            "max": None,
        }

    ordered = sorted(float(v) for v in values)
    q25 = _quantile(ordered, 0.25)
    median = _quantile(ordered, 0.50)
    q75 = _quantile(ordered, 0.75)
    return {
        "n": len(ordered),
        "median": round(median, 3),
        "q25": round(q25, 3),
        "q75": round(q75, 3),
        "iqr": round(q75 - q25, 3),
        "min": round(ordered[0], 3),
        "max": round(ordered[-1], 3),
    }


def _summarize_rq1(rq1_trials: list[dict[str, Any]]) -> dict[str, Any]:
    ordered_trials = sorted(rq1_trials, key=lambda t: str(t.get("trial_id", "")))
    valid_trials = [t for t in ordered_trials if t.get("valid", True)]
    invalid_trials = [t for t in ordered_trials if not t.get("valid", True)]

    n_valid = len(valid_trials)
    n_success = sum(1 for t in valid_trials if t.get("rebuild_success") is True)
    ci_low, ci_high = clopper_pearson_ci(n_success, n_valid) if n_valid > 0 else (None, None)

    rebuild_durations = [
        float(t["rebuild_seconds"]) for t in valid_trials if t.get("rebuild_seconds") is not None
    ]

    stage_names = sorted({stage for t in valid_trials for stage in (t.get("stage_seconds") or {})})
    stage_summaries = {
        stage: summarize_durations(
            [
                float(t["stage_seconds"][stage])
                for t in valid_trials
                if (t.get("stage_seconds") or {}).get(stage) is not None
            ]
        )
        for stage in stage_names
    }

    fingerprints = sorted(
        {str(t["artifact_fingerprint"]) for t in valid_trials if t.get("artifact_fingerprint")}
    )
    all_match = (
        n_valid > 0
        and len(fingerprints) == 1
        and all(t.get("artifact_fingerprint") == fingerprints[0] for t in valid_trials)
    )

    return {
        "total_trials": len(ordered_trials),
        "valid_trials": n_valid,
        "invalid_trials": len(invalid_trials),
        "rebuild_success_count": n_success,
        "rebuild_success_rate": round(n_success / n_valid, 4) if n_valid > 0 else None,
        "rebuild_success_ci95": [ci_low, ci_high],
        "rebuild_seconds": summarize_durations(rebuild_durations),
        "stage_seconds": stage_summaries,
        "unique_fingerprints": fingerprints,
        "fingerprint_unique_count": len(fingerprints),
        "all_fingerprints_match": all_match,
        "trials": ordered_trials,
    }


def _summarize_rq2_scenario(trials: list[dict[str, Any]]) -> dict[str, Any]:
    ordered_trials = sorted(trials, key=lambda t: str(t.get("trial_id", "")))
    valid_trials = [t for t in ordered_trials if t.get("valid", True)]
    invalid_trials = [t for t in ordered_trials if not t.get("valid", True)]

    n_valid = len(valid_trials)
    n_detected = sum(1 for t in valid_trials if t.get("detected") is True)
    n_recovered = sum(1 for t in valid_trials if t.get("recovered") is True)

    det_ci = list(clopper_pearson_ci(n_detected, n_valid)) if n_valid > 0 else [None, None]
    rec_ci = list(clopper_pearson_ci(n_recovered, n_valid)) if n_valid > 0 else [None, None]

    detection_durations = [
        float(t["detection_seconds"])
        for t in valid_trials
        if t.get("detected") is True and t.get("detection_seconds") is not None
    ]
    recovery_durations = [
        float(t["recovery_seconds"])
        for t in valid_trials
        if t.get("recovered") is True and t.get("recovery_seconds") is not None
    ]

    return {
        "total_trials": len(ordered_trials),
        "valid_trials": n_valid,
        "invalid_trials": len(invalid_trials),
        "detected_count": n_detected,
        "detection_rate": round(n_detected / n_valid, 4) if n_valid > 0 else None,
        "detection_ci95": det_ci,
        "detection_seconds": summarize_durations(detection_durations),
        "recovered_count": n_recovered,
        "recovery_rate": round(n_recovered / n_valid, 4) if n_valid > 0 else None,
        "recovery_ci95": rec_ci,
        "recovery_seconds": summarize_durations(recovery_durations),
        "trials": ordered_trials,
    }


def summarize_study(
    rq1_trials: list[dict[str, Any]],
    rq2_trials: list[dict[str, Any]],
) -> dict[str, Any]:
    """Produce the complete study summary dictionary under protocol 0016."""
    by_scenario: dict[str, list[dict[str, Any]]] = {name: [] for name in RQ2_SCENARIOS}
    for trial in rq2_trials:
        scenario = str(trial.get("scenario", ""))
        if scenario not in by_scenario:
            by_scenario[scenario] = []
        by_scenario[scenario].append(trial)

    return {
        "protocol_version": PROTOCOL_VERSION,
        "rq1": _summarize_rq1(rq1_trials),
        "rq2": {
            scenario: _summarize_rq2_scenario(trials) for scenario, trials in by_scenario.items()
        },
    }
