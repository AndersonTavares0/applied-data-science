"""Sweep-based capacity, offload, and concurrency sensitivity summaries.

Why this module exists:
    The main capacity/Pareto tables use one value per model; the upstream
    repository also contains 21 physical sweep rows across context/KV precision,
    layer offload, concurrency slots, and KV quality. Summarizing those sweeps
    keeps the concurrency/offload caveats visible instead of letting a single
    transferred KV slope look like a per-model measurement.
"""

from __future__ import annotations

import re
from collections import defaultdict
from typing import Any

_LAYERS_RE = re.compile(r"layers(\d+)")
_PAR_RE = re.compile(r"par(\d+)")


def _pct_delta(new: float, base: float) -> float:
    if base == 0:
        return 0.0
    return round(100.0 * (new - base) / base, 2)


def analyze_sweep_sensitivity(sweeps: list[dict[str, Any]]) -> dict[str, Any]:
    """Summarize all 21 sweep rows by group without extrapolating to hardware laws."""
    by_group: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in sweeps:
        by_group[str(row["sweep_group"])].append(row)

    # --- ctxkv2: 6 rows, 3 contexts x 2 KV precisions on one model/campaign ---
    ctxkv = sorted(by_group.get("ctxkv2", []), key=lambda r: (r["ctx"], r["kv"]))
    ctxkv_summary: list[dict[str, Any]] = []
    for kv in ("f16", "q8_0"):
        kv_rows = sorted((r for r in ctxkv if r["kv"] == kv), key=lambda r: r["ctx"])
        by_ctx = {str(int(r["ctx"])): float(r["peak_vram_mib"]) for r in kv_rows}
        slope = None
        if "2048" in by_ctx and "8192" in by_ctx:
            slope_mib_per_tok = (by_ctx["8192"] - by_ctx["2048"]) / (8192 - 2048)
            slope = {
                "kib_per_tok": round(slope_mib_per_tok * 1024.0, 2),
                "mib_per_tok": round(slope_mib_per_tok, 5),
                "from_ctx": 2048,
                "to_ctx": 8192,
            }
        ctxkv_summary.append(
            {
                "kv_precision": kv,
                "n": len(kv_rows),
                "peak_vram_by_ctx_mib": by_ctx,
                "observed_slope": slope,
                "note": "Observed on one ctxkv2 campaign/model; transferred to other "
                "models only as a labelled scenario assumption.",
            }
        )

    # --- offload2: 4 rows, layers 99/32/24/16 on Llama-3.2:3B ---
    offload_rows = sorted(
        by_group.get("offload2", []),
        key=lambda r: int(_LAYERS_RE.search(r["campaign"]).group(1)),
        reverse=True,
    )
    offload_summary: list[dict[str, Any]] = []
    if offload_rows:
        full = offload_rows[0]
        full_vram = float(full["peak_vram_mib"])
        full_dur = float(full["duration_s"])
        for row in offload_rows:
            layers_match = _LAYERS_RE.search(row["campaign"])
            layers = int(layers_match.group(1)) if layers_match else None
            offload_summary.append(
                {
                    "campaign": row["campaign"],
                    "layers_on_gpu": layers,
                    "peak_vram_mib": row["peak_vram_mib"],
                    "duration_s": row["duration_s"],
                    "vram_saved_vs_full_gpu_mib": round(full_vram - float(row["peak_vram_mib"]), 1),
                    "duration_delta_vs_full_gpu_pct": _pct_delta(
                        float(row["duration_s"]), full_dur
                    ),
                }
            )

    # --- concurrency: 3 par rows at 2048 + 6 h4 rows at 8192 (3 repeats/arm) ---
    conc_rows = sorted(
        by_group.get("concurrency", []),
        key=lambda r: int(_PAR_RE.search(r["campaign"]).group(1)),
    )
    conc_summary: list[dict[str, Any]] = []
    for row in conc_rows:
        par = int(_PAR_RE.search(row["campaign"]).group(1))
        conc_summary.append(
            {
                "campaign": row["campaign"],
                "parallel_slots": par,
                "ctx_tokens": row["ctx"],
                "kv_precision": row["kv"],
                "duration_s": row["duration_s"],
                "peak_vram_mib": row["peak_vram_mib"],
            }
        )
    conc_ratio = None
    if conc_rows:
        d1 = float(conc_rows[0]["duration_s"])
        d4 = float(conc_rows[-1]["duration_s"])
        conc_ratio = {
            "par1_duration_s": d1,
            "par4_duration_s": d4,
            "duration_reduction_pct": _pct_delta(d4, d1),
            "inverse_duration_ratio": round(d1 / d4, 3) if d4 else None,
            "note": "Single lease per arm at ctx=2048 (n=1 each); context differs from "
            "the h4 8192-token repeats and from the benchmark's 3-lease aggregation.",
        }

    h4: dict[str, Any] = {}
    for par in (1, 4):
        rows = [
            r
            for rows in (
                by_group.get(f"h4-par{par}-r1", []),
                by_group.get(f"h4-par{par}-r2", []),
                by_group.get(f"h4-par{par}-r3", []),
            )
            for r in rows
        ]
        if rows:
            durations = [float(r["duration_s"]) for r in rows]
            vram = [float(r["peak_vram_mib"]) for r in rows]
            h4[f"par{par}"] = {
                "n": len(rows),
                "ctx_tokens": rows[0]["ctx"],
                "kv_precision": rows[0]["kv"],
                "duration_mean_s": round(sum(durations) / len(durations), 2),
                "duration_min_s": min(durations),
                "duration_max_s": max(durations),
                "peak_vram_mean_mib": round(sum(vram) / len(vram), 2),
            }
    if h4.get("par1") and h4.get("par4"):
        h4["par4_duration_delta_vs_par1_pct"] = _pct_delta(
            h4["par4"]["duration_mean_s"], h4["par1"]["duration_mean_s"]
        )
        h4["note"] = (
            "Three repeats per arm at ctx=8192; observed modest duration reduction, "
            "not a linear 4x scaling claim."
        )

    # --- kvquality: 2 rows at ctx=4096 ---
    kvq_rows = sorted(by_group.get("kvquality", []), key=lambda r: r["kv"])
    kvq_summary: list[dict[str, Any]] = []
    for row in kvq_rows:
        kvq_summary.append(
            {
                "campaign": row["campaign"],
                "kv_precision": row["kv"],
                "ctx_tokens": row["ctx"],
                "duration_s": row["duration_s"],
                "peak_vram_mib": row["peak_vram_mib"],
            }
        )

    return {
        "evidence_status": "measured_with_partial_concurrency",
        "total_sweep_rows": len(sweeps),
        "rows_by_group": {g: len(rows) for g, rows in sorted(by_group.items())},
        "ctxkv2": {
            "n": len(ctxkv),
            "arms": ctxkv_summary,
            "note": "VRAM slopes are derived from this single-model sweep campaign and "
            "must not be presented as separately measured for every model.",
        },
        "offload2": {
            "n": len(offload_rows),
            "model_scope": "Llama-3.2:3B, ctx=2048, q8_0 KV, PCIe 3.0",
            "rows": offload_summary,
            "note": "Layer offload trades VRAM savings for decode duration; measured on "
            "one model and host memory/PCIe configuration only.",
        },
        "concurrency": {
            "n": len(conc_rows),
            "rows": conc_summary,
            "par1_vs_par4": conc_ratio,
            "h4_8192_repeats": h4,
            "note": "Concurrency evidence is partial: the 2048-token grid has one lease "
            "per arm and the 8192-token repeats show a much smaller gain than the "
            "benchmark summary's 3-lease aggregate.",
        },
        "kvquality": {
            "n": len(kvq_rows),
            "rows": kvq_summary,
            "note": "One run per KV precision at ctx=4096; duration is essentially equal "
            "between f16 and q8_0 in this probe.",
        },
        "limitations": [
            "All 21 sweep rows come from one GTX 1050 Ti and a small number of prompts.",
            "Concurrency is partial evidence (n=3 benchmark leases; non-equal per-slot "
            "context; single runs in the 2048-token grid).",
            "KV slopes measured in ctxkv2/kvquality come from one model family; capacity "
            "projections for the other six models are transferred scenario assumptions.",
            "Offload2 covers Llama-3.2:3B only and depends on host DDR4/PCIe behaviour.",
        ],
    }
