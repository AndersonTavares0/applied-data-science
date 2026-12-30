"""Queueing, throughput ceiling, and KV-cache concurrency capacity model.

Why this module exists:
    A model that looks cheap per token can still fail production SLAs when a
    single 4096 MiB GPU saturates on memory bandwidth or KV-cache allocation.
    This module combines measured prefill/decode speeds and KV slopes
    (113.0 KiB/tok f16 vs 60.3 KiB/tok q8_0) with an M/G/1 queueing envelope
    at 70% utilization to bound sustainable monthly token volume and concurrent
    chatbot viability.
"""

from __future__ import annotations

from typing import Any

KV_SLOPE_F16_KIB_PER_TOK = 113.0
KV_SLOPE_Q8_KIB_PER_TOK = 60.3
KV_SLOPES_KIB_PER_TOK = {
    "f16": KV_SLOPE_F16_KIB_PER_TOK,
    "q8_0": KV_SLOPE_Q8_KIB_PER_TOK,
}

DEFAULT_UTILIZATION_CAP = 0.70
DAEMON_HOURS_PER_MONTH = 720.0
BUSINESS_HOURS_PER_MONTH = 198.0  # 22 business days x 9 hours/day
VRAM_SAFE_CEILING_MIB = 3840.0


def compute_service_time_s(
    prompt_eval_tok_s: float,
    generation_tok_s: float,
    *,
    input_tokens: int = 1200,
    output_tokens: int = 250,
    ttft_overhead_s: float = 0.0,
) -> dict[str, float]:
    """Compute single-slot service time (prefill + decode + overhead) in seconds."""
    if prompt_eval_tok_s <= 0 or generation_tok_s <= 0:
        raise ValueError("Throughput rates must be strictly positive.")
    prefill_s = input_tokens / prompt_eval_tok_s
    decode_s = output_tokens / generation_tok_s
    total_s = prefill_s + decode_s + ttft_overhead_s
    return {
        "prefill_s": round(prefill_s, 4),
        "decode_s": round(decode_s, 4),
        "service_time_s": round(total_s, 4),
    }


def compute_kv_concurrency_ceiling(
    vram_static_mib: float,
    *,
    context_length: int = 4096,
    kv_precision: str = "q8_0",
    safe_ceiling_mib: float = VRAM_SAFE_CEILING_MIB,
) -> dict[str, Any]:
    """Compute maximum concurrent KV slots under the 3840 MiB safe VRAM ceiling."""
    if kv_precision not in KV_SLOPES_KIB_PER_TOK:
        raise ValueError(f"Unsupported kv_precision={kv_precision!r}; expected 'f16' or 'q8_0'.")
    slope_kib = KV_SLOPES_KIB_PER_TOK[kv_precision]
    kv_per_slot_mib = (context_length * slope_kib) / 1024.0
    available_kv_mib = max(0.0, safe_ceiling_mib - vram_static_mib)
    max_slots = int(available_kv_mib // kv_per_slot_mib) if kv_per_slot_mib > 0 else 0
    return {
        "kv_precision": kv_precision,
        "context_length": context_length,
        "kv_slope_kib_per_tok": slope_kib,
        "kv_per_slot_mib": round(kv_per_slot_mib, 2),
        "available_kv_mib": round(available_kv_mib, 2),
        "max_concurrent_slots": max_slots,
    }


def compute_mg1_queue_wait_s(
    mean_service_s: float,
    *,
    rho: float = DEFAULT_UTILIZATION_CAP,
    cv_squared: float = 0.25,
) -> dict[str, float]:
    """Estimate M/G/1 queueing wait via Pollaczek-Khinchine at utilization `rho`.

    Default `cv_squared = 0.25` (CV = 0.5) represents bounded structured-output
    requests; M/M/1 (`cv_squared = 1.0`) is reported alongside as an upper
    reference for variable conversational workloads.
    """
    if not (0.0 < rho < 1.0):
        raise ValueError("Utilization rho must lie strictly in (0, 1).")
    if mean_service_s <= 0:
        raise ValueError("mean_service_s must be strictly positive.")

    wait_mg1_s = (rho * mean_service_s / (1.0 - rho)) * (1.0 + cv_squared) / 2.0
    sojourn_mg1_s = wait_mg1_s + mean_service_s
    wait_mm1_s = rho * mean_service_s / (1.0 - rho)
    sojourn_mm1_s = wait_mm1_s + mean_service_s
    return {
        "rho": rho,
        "cv_squared": cv_squared,
        "mg1_queue_wait_s": round(wait_mg1_s, 4),
        "mg1_total_latency_s": round(sojourn_mg1_s, 4),
        "mm1_queue_wait_s": round(wait_mm1_s, 4),
        "mm1_total_latency_s": round(sojourn_mm1_s, 4),
    }


def evaluate_capacity(
    models: list[dict[str, Any]],
    tariffs: dict[str, Any],
    *,
    utilization_cap: float = DEFAULT_UTILIZATION_CAP,
) -> dict[str, Any]:
    """Evaluate per-model service time, monthly capacity, KV slots, and queueing."""
    biz = tariffs["business_case"]
    input_tokens = int(biz["input_tokens_per_ticket"])
    output_tokens = int(biz["output_tokens_per_ticket"])
    total_tokens = input_tokens + output_tokens
    monthly_tickets = int(biz["tickets_per_month"])
    burst_mult = float(biz["peak_burst_multiplier"])

    safe_ceiling_mib = float(tariffs["edge_hardware"]["vram_safe_ceiling_mib"])

    rows: list[dict[str, Any]] = []
    for m in models:
        svc = compute_service_time_s(
            float(m["prompt_eval_tok_s"]),
            float(m["generation_tok_s"]),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )
        service_s = svc["service_time_s"]
        max_req_hr_100 = 3600.0 / service_s
        sust_req_hr_70 = max_req_hr_100 * utilization_cap

        daemon_tickets_mo = sust_req_hr_70 * DAEMON_HOURS_PER_MONTH
        daemon_tokens_m = (daemon_tickets_mo * total_tokens) / 1e6

        biz_tickets_mo = sust_req_hr_70 * BUSINESS_HOURS_PER_MONTH
        biz_tokens_m = (biz_tickets_mo * total_tokens) / 1e6

        avg_req_hr_daemon = monthly_tickets / DAEMON_HOURS_PER_MONTH
        avg_req_hr_biz = monthly_tickets / BUSINESS_HOURS_PER_MONTH
        util_daemon = avg_req_hr_daemon / max_req_hr_100
        util_biz = avg_req_hr_biz / max_req_hr_100
        util_biz_burst = (avg_req_hr_biz * burst_mult) / max_req_hr_100

        vram_static = float(m["vram_static_mib"])
        kv_f16_4k = compute_kv_concurrency_ceiling(
            vram_static, context_length=4096, kv_precision="f16", safe_ceiling_mib=safe_ceiling_mib
        )
        kv_q8_4k = compute_kv_concurrency_ceiling(
            vram_static, context_length=4096, kv_precision="q8_0", safe_ceiling_mib=safe_ceiling_mib
        )
        kv_f16_8k = compute_kv_concurrency_ceiling(
            vram_static, context_length=8192, kv_precision="f16", safe_ceiling_mib=safe_ceiling_mib
        )
        kv_q8_8k = compute_kv_concurrency_ceiling(
            vram_static, context_length=8192, kv_precision="q8_0", safe_ceiling_mib=safe_ceiling_mib
        )

        queue_70 = compute_mg1_queue_wait_s(service_s, rho=utilization_cap, cv_squared=0.25)

        # Interactive multi-user chatbot SLA check: C >= 5 at 4K ctx and total <= 4.0 s.
        # service_s * users is a deterministic approximation only: no p95, no queue
        # distribution, and the measured concurrency sweep is partial (n=3 leases).
        chatbot_5u_est_latency_s = service_s * 5.0
        meets_chatbot_sla = (
            kv_q8_4k["max_concurrent_slots"] >= 5 and chatbot_5u_est_latency_s <= 4.0
        )

        rows.append(
            {
                "model_id": m["model_id"],
                "name": m["name"],
                "parameters_b": m["parameters_b"],
                "vram_static_mib": vram_static,
                "vram_peak_mib": float(m["vram_peak_mib"]),
                "prefill_s": svc["prefill_s"],
                "decode_s": svc["decode_s"],
                "service_time_s": service_s,
                "max_req_per_hour_100pct": round(max_req_hr_100, 2),
                "sustainable_req_per_hour_70pct": round(sust_req_hr_70, 2),
                "monthly_tickets_daemon_70pct": round(daemon_tickets_mo, 0),
                "monthly_tokens_m_daemon_70pct": round(daemon_tokens_m, 2),
                "monthly_tickets_business_70pct": round(biz_tickets_mo, 0),
                "monthly_tokens_m_business_70pct": round(biz_tokens_m, 2),
                "varejosul_util_daemon": round(util_daemon, 4),
                "varejosul_util_business": round(util_biz, 4),
                "varejosul_util_business_3x_burst": round(util_biz_burst, 4),
                "kv_slots_f16_4k": kv_f16_4k["max_concurrent_slots"],
                "kv_slots_q8_4k": kv_q8_4k["max_concurrent_slots"],
                "kv_slots_f16_8k": kv_f16_8k["max_concurrent_slots"],
                "kv_slots_q8_8k": kv_q8_8k["max_concurrent_slots"],
                "mg1_queue_wait_s_at_rho70": queue_70["mg1_queue_wait_s"],
                "mg1_total_latency_s_at_rho70": queue_70["mg1_total_latency_s"],
                "mm1_total_latency_s_at_rho70": queue_70["mm1_total_latency_s"],
                "chatbot_5u_est_latency_s": round(chatbot_5u_est_latency_s, 2),
                "chatbot_5u_est_latency_s_p95": None,
                "chatbot_5u_latency_method": (
                    "deterministic approximation: service_time_s * 5 concurrent users; "
                    "no p95 / wait-distribution model"
                ),
                "kv_slots_basis": "transferred_single_model_kv_slope_scenario",
                "meets_chatbot_sla_5u_4k_4s": meets_chatbot_sla,
            }
        )

    return {
        "evidence_status": "scenario",
        "kv_slope_provenance": {
            "label": "transferred_single_model_kv_slope_scenario",
            "slopes_kib_per_tok": KV_SLOPES_KIB_PER_TOK,
            "source": (
                "bm-kv-needle / ctxkv2 sweep on one model family and one GTX 1050 Ti; "
                "the slopes are not separately measured for every evaluated model."
            ),
            "limitation": (
                "KV-slot estimates for models other than the sweep model are scenario "
                "transfers; do not report them as per-model measured concurrency."
            ),
        },
        "chatbot_sla_provenance": {
            "method": "service_time_s * concurrent_users (deterministic approximation)",
            "p95_available": False,
            "concurrency_evidence": "partial: bm-concurrency-slots n=3 leases, non-equal context",
            "limitation": (
                "No p95 or queueing distribution is available for the 5-user chatbot SLA; "
                "the deterministic estimate is a directional screening bound."
            ),
        },
        "workload": {
            "name": biz["name"],
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "total_tokens": total_tokens,
            "tickets_per_month": monthly_tickets,
            "peak_burst_multiplier": burst_mult,
            "utilization_cap": utilization_cap,
            "daemon_hours_per_month": DAEMON_HOURS_PER_MONTH,
            "business_hours_per_month": BUSINESS_HOURS_PER_MONTH,
        },
        "kv_slopes_measured_kib_per_tok": KV_SLOPES_KIB_PER_TOK,
        "models": rows,
    }
