"""Parse measured benchmark reliability rates and propagate uncertainty.

Why this module exists:
    Decision gates must be derived from the measured benchmark records rather
    than hardcoded success rates. Every parsed rate carries its sample size and
    Wilson 95% interval, and multi-step architectures propagate uncertainty by
    simulation instead of reporting a point product such as 1.0**3 as certainty.
"""

from __future__ import annotations

import re
from typing import Any

import numpy as np

from slm_viability.stats import wilson_ci

_FRACTION_RE = re.compile(r"(\d+)\s*/\s*(\d+)")
_MCNEMAR_RE = re.compile(r"McNemar\s+p\s*=\s*([0-9.]+)")


def _parse_p(text: str) -> float | None:
    match = _MCNEMAR_RE.search(text)
    if not match:
        return None
    raw = match.group(1).rstrip(".")
    if raw.startswith("."):
        raw = "0" + raw
    return float(raw)


def _rate(successes: int, n: int, note: str = "") -> dict[str, Any]:
    result = wilson_ci(successes, n)
    if note:
        result["note"] = note
    return result


def _get_benchmark(benchmarks: list[dict[str, Any]], benchmark_id: str) -> dict[str, Any]:
    row = next((b for b in benchmarks if b["benchmark_id"] == benchmark_id), None)
    if row is None:
        raise ValueError(f"missing required benchmark {benchmark_id!r}")
    return row


def parse_benchmark_reliability(benchmarks: list[dict[str, Any]]) -> dict[str, Any]:
    """Parse counts and intervals directly from benchmark summaries."""
    constraint = _get_benchmark(benchmarks, "bm-constraint-format")
    summary = str(constraint["results_summary"])
    schema_match = re.search(r"Schema\s+(\d+)\s*/\s*(\d+)", summary)
    object_match = re.search(r"json_object\s+(\d+)\s*/\s*(\d+)", summary)
    if not schema_match or not object_match:
        raise ValueError(f"cannot parse constraint-format summary: {summary!r}")

    tool = _get_benchmark(benchmarks, "bm-tool-calling")
    tool_summary = str(tool["results_summary"])
    native_match = re.search(r"Native tool calling\s+(\d+)\s*/\s*(\d+)", tool_summary)
    json_match = re.search(
        r"JSON-mediated variants\s+(\d+)\s*[–\-]\s*(\d+)\s*/\s*(\d+)", tool_summary
    )
    if not native_match or not json_match:
        raise ValueError(f"cannot parse tool-calling summary: {tool_summary!r}")
    contexts = re.findall(r"(\d+(?:\.\d+)?k)", tool_summary)

    completion = _get_benchmark(benchmarks, "bm-completion-cap")
    comp_summary = str(completion["results_summary"])
    cap256 = re.search(r"(\d+)\s*/\s*(\d+) valid \(cap 256\)", comp_summary)
    cap512 = re.search(r"(\d+)\s*/\s*(\d+) valid \(cap 512\)", comp_summary)
    if not cap256 or not cap512:
        raise ValueError(f"cannot parse completion-cap summary: {comp_summary!r}")

    kv = _get_benchmark(benchmarks, "bm-kv-needle")
    kv_match = re.search(r"Needle panel\s+(\d+)\s*/\s*(\d+)", str(kv["results_summary"]))
    if not kv_match:
        raise ValueError("cannot parse kv-needle summary")

    json_schema = _rate(int(schema_match.group(1)), int(schema_match.group(2)))
    json_object = _rate(int(object_match.group(1)), int(object_match.group(2)))
    native_tool = _rate(int(native_match.group(1)), int(native_match.group(2)))
    json_low = _rate(
        int(json_match.group(1)),
        int(json_match.group(3)),
        note="Best-arm lower count across JSON-mediated contexts "
        f"({', '.join(contexts) or 'multiple contexts'}).",
    )
    json_high = _rate(
        int(json_match.group(2)),
        int(json_match.group(3)),
        note="Best-arm upper count across JSON-mediated contexts "
        f"({', '.join(contexts) or 'multiple contexts'}); aggregates different "
        "context lengths (the 2-8/18 range is not a single homogeneous context).",
    )

    return {
        "evidence_status": "measured",
        "benchmarks": {
            "bm-constraint-format": {
                "sample_size": int(constraint["sample_size"]),
                "limitations": constraint["limitations"],
                "json_schema": json_schema,
                "json_object": json_object,
                "mcnemar_exact_p": _parse_p(summary),
            },
            "bm-tool-calling": {
                "sample_size": int(tool["sample_size"]),
                "limitations": tool["limitations"],
                "native_tool": native_tool,
                "json_mediated_low": json_low,
                "json_mediated_high": json_high,
                "contexts": contexts,
                "context_caveat": (
                    "The 2-8/18 JSON-mediated range aggregates different context "
                    "lengths (1.9k, 3.8k, 7k); treat as a range of observed arm "
                    "successes, not a single context-controlled sample."
                ),
            },
            "bm-completion-cap": {
                "sample_size": int(completion["sample_size"]),
                "recommended_cap_tokens": 512,
                "limitations": completion["limitations"],
                "cap_256": _rate(int(cap256.group(1)), int(cap256.group(2))),
                "cap_512": _rate(int(cap512.group(1)), int(cap512.group(2))),
                "mcnemar_exact_p": _parse_p(comp_summary),
            },
            "bm-kv-needle": {
                "sample_size": int(kv["sample_size"]),
                "limitations": kv["limitations"],
                "needle_pass": _rate(int(kv_match.group(1)), int(kv_match.group(2))),
            },
        },
        "caveats": [
            "Counts are from small fixed suites on one GTX 1050 Ti; Wilson intervals "
            "describe binomial sampling uncertainty for the suite, not universal model "
            "reliability.",
            "The tool-calling 2-8/18 JSON-mediated range aggregates 1.9k, 3.8k and 7k "
            "contexts and therefore combines different context conditions.",
            "Completion-cap 24/30 vs 30/30 pairs the same 30 items (exact McNemar p reported).",
        ],
    }


def propagate_reliability(
    rate_info: dict[str, Any],
    *,
    steps: int,
    n_simulations: int = 10_000,
    seed: int = 42,
) -> dict[str, Any]:
    """Propagate one-step binomial uncertainty to a k-step chained reliability."""
    successes = int(rate_info["successes"])
    n = int(rate_info["n"])
    p_point = successes / n if n else 0.0
    rng = np.random.default_rng(seed)
    # Jeffreys Beta posterior draws keep 0/0 and n/n from collapsing to a point.
    draws = rng.beta(successes + 0.5, n - successes + 0.5, size=n_simulations)
    compounded = draws**steps
    low, high = np.quantile(compounded, [0.025, 0.975])
    wilson_low = float(rate_info["ci95_low"]) ** steps
    wilson_high = float(rate_info["ci95_high"]) ** steps
    return {
        "steps": int(steps),
        "per_step_point": round(p_point, 6),
        "point": round(p_point**steps, 6),
        "ci95_low": round(float(low), 6),
        "ci95_high": round(float(high), 6),
        "wilson_propagated_ci95": [round(wilson_low, 6), round(wilson_high, 6)],
        "method": (
            "Monte Carlo over Jeffreys Beta(successes+0.5, failures+0.5) draws "
            f"(N={n_simulations}, seed={seed}); point product is not a certainty."
        ),
        "n_simulations": int(n_simulations),
        "seed": int(seed),
    }
