"""Multi-objective Pareto frontier and pt-BR tokenizer fertility analysis.

Why this module exists:
    Raw tokens/second overstates effective throughput for Brazilian Portuguese
    workloads because BPE tokenizers split pt-BR into 23%-112% more tokens per
    word than en-US. Ranking feasible (<= 3840 MiB) SLMs on composite quality,
    effective pt-BR words/second, and VRAM headroom surfaces the true hardware
    frontier without arbitrary linear weights.
"""

from __future__ import annotations

import math
from typing import Any

VRAM_TOTAL_MIB = 4096.0
VRAM_SAFE_CEILING_MIB = 3840.0
PARETO_OBJECTIVES = ("composite_quality", "effective_pt_words_s", "vram_headroom_mib")


def enrich_models(
    models: list[dict[str, Any]],
    *,
    vram_total_mib: float = VRAM_TOTAL_MIB,
    safe_ceiling_mib: float = VRAM_SAFE_CEILING_MIB,
) -> list[dict[str, Any]]:
    """Compute composite quality, VRAM headroom, and pt-BR fertility metrics."""
    enriched: list[dict[str, Any]] = []
    for row in models:
        composite_quality = (
            float(row["arc_challenge"])
            + float(row["hellaswag"])
            + float(row["gsm8k_flex"])
            + float(row["ifeval_strict"])
        ) / 4.0
        vram_peak = float(row["vram_peak_mib"])
        vram_headroom = vram_total_mib - vram_peak
        pt_br_fert = float(row["pt_br_fertility"])
        en_us_fert = float(row["en_us_fertility"])
        pt_br_tax_pct = (pt_br_fert / en_us_fert - 1.0) * 100.0
        effective_pt_words_s = float(row["generation_tok_s"]) / pt_br_fert

        enriched.append(
            {
                **row,
                "composite_quality": round(composite_quality, 4),
                "vram_headroom_mib": round(vram_headroom, 2),
                "is_within_safe_ceiling": vram_peak <= safe_ceiling_mib,
                "pt_br_token_tax_pct": round(pt_br_tax_pct, 2),
                "effective_pt_words_s": round(effective_pt_words_s, 2),
            }
        )
    return enriched


def dominates(
    candidate: dict[str, Any],
    other: dict[str, Any],
    objectives: tuple[str, ...] = PARETO_OBJECTIVES,
) -> bool:
    """Return True iff `candidate` Pareto-dominates `other` (all >=, at least one >)."""
    ge_all = all(float(candidate[obj]) >= float(other[obj]) for obj in objectives)
    gt_any = any(float(candidate[obj]) > float(other[obj]) for obj in objectives)
    return ge_all and gt_any


def compute_pareto_frontier(
    models: list[dict[str, Any]],
    *,
    safe_ceiling_mib: float = VRAM_SAFE_CEILING_MIB,
) -> dict[str, Any]:
    """Perform exact non-dominated rank peeling and utopia-point knee scoring."""
    enriched = enrich_models(models, safe_ceiling_mib=safe_ceiling_mib)
    feasible = [m for m in enriched if m["is_within_safe_ceiling"]]
    infeasible = [m for m in enriched if not m["is_within_safe_ceiling"]]

    # Exact non-dominated rank peeling on feasible configurations.
    remaining = list(feasible)
    ranked: list[dict[str, Any]] = []
    current_rank = 1
    while remaining:
        front = [
            cand
            for cand in remaining
            if not any(
                dominates(other, cand, PARETO_OBJECTIVES)
                for other in remaining
                if other["model_id"] != cand["model_id"]
            )
        ]
        front_ids = {m["model_id"] for m in front}
        for item in front:
            ranked.append(
                {
                    **item,
                    "pareto_rank": current_rank,
                    "is_pareto_optimal": current_rank == 1,
                }
            )
        remaining = [m for m in remaining if m["model_id"] not in front_ids]
        current_rank += 1

    # Min-max normalize objectives across feasible models to locate the knee
    # closest to the ideal utopia point (1.0, 1.0, 1.0).
    bounds: dict[str, tuple[float, float]] = {}
    for obj in PARETO_OBJECTIVES:
        vals = [float(m[obj]) for m in ranked]
        bounds[obj] = (min(vals), max(vals)) if vals else (0.0, 1.0)

    for item in ranked:
        sq_dist = 0.0
        for obj in PARETO_OBJECTIVES:
            lo, hi = bounds[obj]
            norm = 1.0 if hi == lo else (float(item[obj]) - lo) / (hi - lo)
            sq_dist += (1.0 - norm) ** 2
        item["utopia_distance"] = round(math.sqrt(sq_dist), 4)

    for item in infeasible:
        ranked.append(
            {
                **item,
                "pareto_rank": None,
                "is_pareto_optimal": False,
                "utopia_distance": None,
            }
        )

    ranked.sort(
        key=lambda m: (
            m["pareto_rank"] is None,
            m["pareto_rank"] if m["pareto_rank"] is not None else 999,
            m["utopia_distance"] if m["utopia_distance"] is not None else 999.0,
        )
    )

    frontier = [m for m in ranked if m["is_pareto_optimal"]]
    knee = min(frontier, key=lambda m: float(m["utopia_distance"])) if frontier else None

    return {
        "evidence_status": "measured",
        "safe_ceiling_mib": safe_ceiling_mib,
        "objectives": list(PARETO_OBJECTIVES),
        "frontier_model_ids": [m["model_id"] for m in frontier],
        "knee_model_id": knee["model_id"] if knee else None,
        "models": ranked,
        "summary": {
            "total_models": len(ranked),
            "feasible_models": len(feasible),
            "frontier_count": len(frontier),
            "best_quality_model_id": max(ranked, key=lambda m: m["composite_quality"])["model_id"],
            "fastest_pt_words_model_id": max(ranked, key=lambda m: m["effective_pt_words_s"])[
                "model_id"
            ],
            "min_pt_br_token_tax_pct": min(m["pt_br_token_tax_pct"] for m in ranked),
            "max_pt_br_token_tax_pct": max(m["pt_br_token_tax_pct"] for m in ranked),
        },
    }
