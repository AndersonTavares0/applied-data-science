"""Project 07 — Pipeline Reliability & Reproducibility package.

Uses lazy attribute resolution so importing `reliability.harness` before
`uv sync --locked` stays stdlib-only on clean CI runners.
"""

from __future__ import annotations

from importlib import import_module
from typing import Any

_EXPORTS: dict[str, tuple[str, str]] = {
    "SCENARIOS": ("reliability.harness", "SCENARIOS"),
    "canonical_fingerprint": ("reliability.fingerprint", "canonical_fingerprint"),
    "check_focus_freshness": ("reliability.freshness", "check_focus_freshness"),
    "clopper_pearson_ci": ("reliability.stats", "clopper_pearson_ci"),
    "compute_marts_fingerprint": ("reliability.fingerprint", "compute_marts_fingerprint"),
    "format_prometheus_metrics": ("reliability.harness", "format_prometheus_metrics"),
    "run_rq1_trial": ("reliability.harness", "run_rq1_trial"),
    "run_rq2_trial": ("reliability.harness", "run_rq2_trial"),
    "summarize_durations": ("reliability.stats", "summarize_durations"),
    "summarize_study": ("reliability.stats", "summarize_study"),
}

__all__ = list(_EXPORTS)


def __getattr__(name: str) -> Any:
    if name not in _EXPORTS:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    module_name, attr_name = _EXPORTS[name]
    module = import_module(module_name)
    return getattr(module, attr_name)
