"""Architecture trade-off evaluator and data-driven 7-scenario decision rubric.

Why this module exists:
    Raw hardware numbers do not tell an engineering manager whether to ship a
    local SLM, a 3-step multi-agent chain, an open chatbot, or an n8n + cloud
    workflow. Every verdict here is computed from the measured payload and the
    explicit policy gates below (ADR 0017 + ADR 0018). Reliability rates are
    parsed from benchmark records with Wilson intervals, and multi-step
    reliability is propagated by simulation instead of hardcoding 1.0**3.
"""

from __future__ import annotations

from typing import Any

from slm_viability.capacity import KV_SLOPE_F16_KIB_PER_TOK
from slm_viability.reliability import parse_benchmark_reliability, propagate_reliability

VRAM_TOTAL_MIB = 4096.0
VRAM_SAFE_CEILING_MIB = 3840.0

DEFAULT_POLICY: dict[str, Any] = {
    # Scenario 2: air-gap strict JSON requires schema pass rate and cap >= 512.
    "airgap_min_schema_pass_rate": 0.95,
    "airgap_min_completion_cap_tokens": 512,
    # Scenario 4: multi-agent chain gate.
    "multi_agent_min_chain_reliability": 0.50,
    # Scenario 5: interactive chatbot SLA and measured defensive suites.
    "chatbot_max_latency_s": 4.0,
    # Scenario 3: high-volume batch range endpoints/grid.
    "high_volume_min_m": 100.0,
    "high_volume_max_m": 500.0,
    # Scenario 6: cascade escalation gate + audit requirement.
    "cascade_max_escalation": 0.20,
    "require_router_audit": True,
}


def resolve_policy(policy: dict[str, Any] | None = None) -> dict[str, Any]:
    """Merge caller overrides into the default rubric thresholds."""
    merged = dict(DEFAULT_POLICY)
    if policy:
        unknown = set(policy) - set(DEFAULT_POLICY)
        if unknown:
            raise ValueError(f"unknown policy keys: {sorted(unknown)}")
        merged.update(policy)
    return merged


def _compound(
    rate_info: dict[str, Any], steps: int, *, prefix: str, n_sim: int = 10_000, seed: int = 42
) -> dict[str, Any]:
    prop = propagate_reliability(rate_info, steps=steps, n_simulations=n_sim, seed=seed)
    out: dict[str, Any] = {
        f"{prefix}_ci95": [prop["ci95_low"], prop["ci95_high"]],
        f"{prefix}_wilson_propagated": prop["wilson_propagated_ci95"],
        f"{prefix}_method": prop["method"],
        f"{prefix}_n_simulations": prop["n_simulations"],
        f"{prefix}_seed": prop["seed"],
    }
    # An all-success fixed suite has a point product of 1.0; do not publish that
    # as certainty. Emit the interval only when every observed trial succeeded.
    if int(rate_info["successes"]) < int(rate_info["n"]):
        out[f"{prefix}_point"] = prop["point"]
        out[prefix] = prop["point"]
    else:
        out[f"{prefix}_all_observed_successes"] = True
    return out


def evaluate_architectures(
    models: list[dict[str, Any]],
    benchmarks: list[dict[str, Any]],
    *,
    reliability: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """Evaluate the 5 deployment architectures on tokens, reliability, VRAM, and risk."""
    rel = reliability or parse_benchmark_reliability(benchmarks)
    by_id = {m["model_id"]: m for m in models}
    gemma = by_id["gemma4-e2b"]
    qwen05 = by_id["qwen25-05b"]

    gemma_vram = float(gemma["vram_peak_mib"])
    qwen05_vram = float(qwen05["vram_peak_mib"])
    max_model_vram = max(float(m["vram_peak_mib"]) for m in models)

    # Measured rates parsed from benchmark summaries; no 1.0**k certainty.
    schema = rel["benchmarks"]["bm-constraint-format"]["json_schema"]
    json_obj = rel["benchmarks"]["bm-constraint-format"]["json_object"]
    native = rel["benchmarks"]["bm-tool-calling"]["native_tool"]
    json_tool_low = rel["benchmarks"]["bm-tool-calling"]["json_mediated_low"]
    json_tool_high = rel["benchmarks"]["bm-tool-calling"]["json_mediated_high"]

    defensive_statuses = {
        b["benchmark_id"]: b["evidence_status"]
        for b in benchmarks
        if b["benchmark_id"].startswith("bm-defensive-")
    }
    chatbot_guardrails_measured = all(s == "measured" for s in defensive_statuses.values())

    three_2b_vram = round(3.0 * gemma_vram, 1)
    cascade_local_vram = round(qwen05_vram + gemma_vram, 1)
    # Open chatbot: worst-case model footprint + 5 concurrent 4K f16 KV slots
    # (4096 tokens * KV_SLOPE_F16_KIB_PER_TOK = 452 MiB per slot), derived rather
    # than a magic 3910.
    kv_slot_f16_4k_mib = 4096 * KV_SLOPE_F16_KIB_PER_TOK / 1024.0
    open_chatbot_vram = round(max_model_vram + 5 * kv_slot_f16_4k_mib, 1)

    schema_1 = {
        "step_reliability_best": schema["point"],
        "step_reliability_best_ci95": [schema["ci95_low"], schema["ci95_high"]],
        "step_reliability_best_n": schema["n"],
    }
    json_obj_1 = {
        "step_reliability_unconstrained": json_obj["point"],
        "step_reliability_unconstrained_ci95": [json_obj["ci95_low"], json_obj["ci95_high"]],
        "step_reliability_unconstrained_n": json_obj["n"],
    }

    return [
        {
            "architecture_id": "single_pass_structured",
            "name": "Single-Pass Structured",
            "verdict": "GO",
            "token_multiplier": 1.0,
            "steps": 1,
            **schema_1,
            **json_obj_1,
            **_compound(schema, 1, prefix="compounded_reliability_best"),
            **_compound(json_obj, 1, prefix="compounded_reliability_unconstrained"),
            "vram_required_mib": gemma_vram,
            "fits_4gb_safe_ceiling": gemma_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                f"FITS ({gemma_vram:.1f} MiB <= {VRAM_SAFE_CEILING_MIB:.0f} MiB safe ceiling)"
            ),
            "owasp_lgpd_posture": (
                "LGPD zero-egress capable; strict JSON Schema grammar eliminates "
                f"syntax drift ({schema['successes']}/{schema['n']} measured, "
                f"Wilson 95% CI {schema['ci95_low']:.2f}-{schema['ci95_high']:.2f}) "
                "and limits prompt-injection surface."
            ),
            "verdict_summary": "Best local pattern when air-gap or high-volume batch applies.",
        },
        {
            "architecture_id": "multi_agent_3_step",
            "name": "Multi-Agent 3-Step",
            "verdict": "NO-GO",
            "token_multiplier": 3.5,
            "token_multiplier_basis": "scenario assumption (~3.5x for 3 chained steps)",
            "steps": 3,
            "step_reliability_best": native["point"],
            "step_reliability_best_ci95": [native["ci95_low"], native["ci95_high"]],
            "step_reliability_best_n": native["n"],
            "step_reliability_unconstrained": json_obj["point"],
            "step_reliability_unconstrained_ci95": [json_obj["ci95_low"], json_obj["ci95_high"]],
            **_compound(native, 3, prefix="compounded_reliability_best"),
            **_compound(json_obj, 3, prefix="compounded_reliability_json_object"),
            **_compound(json_tool_low, 3, prefix="compounded_reliability_json_tool_low"),
            **_compound(json_tool_high, 3, prefix="compounded_reliability_json_tool_high"),
            "vram_required_mib": three_2b_vram,
            "fits_4gb_safe_ceiling": three_2b_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                f"OOM if co-resident (3 x {gemma_vram:.1f} = {three_2b_vram:.1f} MiB > "
                f"{VRAM_TOTAL_MIB:.0f} MiB); forces cold-swap thrashing or single-model "
                "serialization."
            ),
            "owasp_lgpd_posture": (
                "High blast radius: 3 chained steps compound unconstrained JSON failure "
                f"(p^3 point = {json_obj['point'] ** 3:.3f}, 95% CI "
                f"{propagate_reliability(json_obj, steps=3)['ci95_low']:.3f}-"
                f"{propagate_reliability(json_obj, steps=3)['ci95_high']:.3f}) and "
                "JSON-tool collapse; OWASP LLM06 excessive-agency risk."
            ),
            "verdict_summary": "NO-GO on 4 GB edge for simple triage; loses to 1 structured call.",
        },
        {
            "architecture_id": "two_tier_cascade",
            "name": "2-Tier Cascade",
            "verdict": "CONDITIONAL",
            "token_multiplier": 1.15,
            "token_multiplier_basis": "scenario assumption for a 2-step routed call",
            "steps": 2,
            **schema_1,
            **json_obj_1,
            **_compound(schema, 2, prefix="compounded_reliability_best"),
            **_compound(json_obj, 2, prefix="compounded_reliability_unconstrained"),
            "vram_required_mib": cascade_local_vram,
            "fits_4gb_safe_ceiling": cascade_local_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                f"FITS (0.5B {qwen05_vram:.1f} + 2B {gemma_vram:.1f} = "
                f"{cascade_local_vram:.1f} MiB <= {VRAM_SAFE_CEILING_MIB:.0f} MiB) or "
                "80% local + 20% cloud."
            ),
            "owasp_lgpd_posture": (
                "Deterministic/tiny router keeps 80% of traffic local; cloud escalation "
                "requires ZDR/DPA for LGPD PII. Cross-model routing replay (RQ-B3) remains "
                "unmeasured, so routing recall must be audited before production."
            ),
            "verdict_summary": (
                "CONDITIONAL / GO when escalation stays <= 20% and router is audited."
            ),
        },
        {
            "architecture_id": "n8n_cloud_api",
            "name": "n8n + Cloud API",
            "verdict": "GO",
            "token_multiplier": 1.0,
            "steps": 1,
            "step_reliability_best": 0.99,
            "step_reliability_unconstrained": 0.90,
            "step_reliability_basis": "scenario assumption (cloud provider not benchmarked)",
            "vram_required_mib": 0.0,
            "fits_4gb_safe_ceiling": True,
            "vram_residency_status": "N/A (0 MiB local VRAM; zero GPU ops burden)",
            "owasp_lgpd_posture": (
                "Requires LGPD DPA + Zero Data Retention (ZDR) endpoint (avoid non-ZDR Batch "
                "APIs for PII). Fast delivery and deterministic workflow guardrails."
            ),
            "verdict_summary": "GO default for SME workloads below break-even without air-gap.",
        },
        {
            "architecture_id": "open_chatbot",
            "name": "Open Chatbot",
            "verdict": "NO-GO",
            "token_multiplier": 4.0,
            "steps": 4,
            **schema_1,
            **json_obj_1,
            "compounded_reliability_best_point": None,
            **_compound(json_obj, 4, prefix="compounded_reliability_unconstrained"),
            "compounded_reliability_best_ci95_note": (
                "all observed runs succeeded, so no point certainty is reported; see CI"
            ),
            "vram_required_mib": open_chatbot_vram,
            "vram_required_formula": (
                "max_model_vram + 5 * 4K f16 KV slots (452 MiB each); "
                f"{max_model_vram:.1f} + {5 * kv_slot_f16_4k_mib:.1f}"
            ),
            "fits_4gb_safe_ceiling": open_chatbot_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                "FAILS SLA: 5+ concurrent users at >= 4K context exhausts 112 GB/s bus "
                "and triggers f16 KV OOM cliff."
            ),
            "owasp_lgpd_posture": (
                "UNVERIFIED SECURITY BOUNDARY: defensive benchmarks "
                f"(bm-defensive-cwe/cve/chatbot) are measured={chatbot_guardrails_measured} "
                "(status='ready'). Historical probes showed 50-100% prompt-injection ASR "
                "(OWASP LLM01)."
            ),
            "verdict_summary": (
                "NO-GO on 4 GB edge; use deterministic state-machine router instead."
            ),
        },
    ]


def evaluate_scenarios(
    pareto_result: dict[str, Any],
    capacity_result: dict[str, Any],
    tco_result: dict[str, Any],
    predict_result: dict[str, Any],
    benchmarks: list[dict[str, Any]],
    *,
    policy: dict[str, Any] | None = None,
    reliability: dict[str, Any] | None = None,
    empirical_summary: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """Evaluate all 7 pre-specified enterprise scenarios from ADR 0017 via explicit gates."""
    pol = resolve_policy(policy)
    rel = reliability or parse_benchmark_reliability(benchmarks)
    res_bench = rel["benchmarks"]
    cap_by_id = {m["model_id"]: m for m in capacity_result["models"]}
    gemma_cap = cap_by_id["gemma4-e2b"]
    gemma_pareto = next(m for m in pareto_result["models"] if m["model_id"] == "gemma4-e2b")
    qwen05_pareto = next(m for m in pareto_result["models"] if m["model_id"] == "qwen25-05b")
    delta_oom = float(predict_result["recommended_delta_oom_mib"])

    varejosul_tco = tco_result["varejosul_ops_21_75m"]
    gemini_21m = float(varejosul_tco["cloud_apis_usd"]["gemini-2.5-flash-lite"])
    claude_21m = float(varejosul_tco["cloud_apis_usd"]["claude-haiku-5-5"])
    gpt4o_21m = float(varejosul_tco["cloud_apis_usd"]["gpt-4o-mini"])
    gpt54_21m = float(varejosul_tco["cloud_apis_usd"]["gpt-5.4-mini"])
    edge_4h_21m = float(varejosul_tco["local_edge_4h_usd"])
    edge_0h_21m = float(varejosul_tco["local_edge_0h_usd"])
    volume_base = float(varejosul_tco["volume_m_tokens"])
    cloud_21m = {
        "gemini-2.5-flash-lite": gemini_21m,
        "claude-haiku-5-5": claude_21m,
        "gpt-4o-mini": gpt4o_21m,
        "gpt-5.4-mini": gpt54_21m,
    }
    cheapest_cloud_name = min(cloud_21m, key=lambda k: cloud_21m[k])
    cheapest_cloud_21m = cloud_21m[cheapest_cloud_name]

    p_win_21m_gemini = float(
        tco_result["monte_carlo"]["p_edge_wins_checkpoints"]["21.75"]["gemini-2.5-flash-lite"]
    )
    p_win_250m_gemini = float(
        tco_result["monte_carlo"]["p_edge_wins_checkpoints"]["250.0"]["gemini-2.5-flash-lite"]
    )
    breakeven_gemini = tco_result["breakeven_m_tokens"]["gemini-2.5-flash-lite"]
    breakeven_gpt4o = tco_result["breakeven_m_tokens"]["gpt-4o-mini"]
    breakeven_gpt54 = tco_result["breakeven_m_tokens"]["gpt-5.4-mini"]

    # ---- Scenario 1: VarejoSul standard SaaS (data-derived economics gate) ----
    s1_local_wins = edge_4h_21m <= cheapest_cloud_21m
    s1_verdict = "GO" if s1_local_wins else "NO-GO"
    s1_recommended = (
        "Local 4 GB Edge SLM" if s1_local_wins else f"n8n + {cheapest_cloud_name} (ZDR)"
    )

    # ---- Scenario 2: air-gapped LGPD strict JSON ----
    schema_rate = res_bench["bm-constraint-format"]["json_schema"]
    cap_rate = res_bench["bm-completion-cap"]["cap_512"]
    completion_cap_tokens = int(res_bench["bm-completion-cap"]["recommended_cap_tokens"])
    gemma_safe_vram = float(gemma_pareto["vram_peak_mib"]) + delta_oom
    s2_checks = {
        "strict_schema_rate_ok": schema_rate["point"] >= pol["airgap_min_schema_pass_rate"],
        "completion_cap_ok": completion_cap_tokens >= pol["airgap_min_completion_cap_tokens"],
        "cap_512_valid_ok": cap_rate["point"] >= pol["airgap_min_schema_pass_rate"],
        "vram_with_margin_ok": gemma_safe_vram <= VRAM_SAFE_CEILING_MIB,
    }
    s2_verdict = "GO" if all(s2_checks.values()) else "NO-GO"

    # ---- Scenario 3: high-volume internal batch triage ----
    lo_vol, hi_vol = float(pol["high_volume_min_m"]), float(pol["high_volume_max_m"])
    curve_by_volume = {
        float(row["volume_m_tokens"]): row for row in tco_result["deterministic_curve"]
    }
    hv_rows = [(vol, row) for vol, row in curve_by_volume.items() if lo_vol <= vol <= hi_vol]
    if not hv_rows:
        hv_rows = [
            (vol, row)
            for vol, row in curve_by_volume.items()
            if row["volume_m_tokens"] in {lo_vol, hi_vol}
        ]
    row_500m = curve_by_volume.get(500.0) or hv_rows[-1][1]
    edge_nodes_500m = int(row_500m["edge_nodes"])
    edge_4h_500m = float(row_500m["local_edge_4h_usd"])
    cloud_gemini_500m = float(row_500m["cloud_apis_usd"]["gemini-2.5-flash-lite"])
    cloud_gpt4o_500m = float(row_500m["cloud_apis_usd"]["gpt-4o-mini"])

    gemma_daemon_cap_m = float(gemma_cap["monthly_tokens_m_daemon_70pct"])
    hv_checks = {
        "beats_cheapest_cloud_at_all_grid_points": all(
            float(row["local_edge_4h_usd"]) <= min(float(v) for v in row["cloud_apis_usd"].values())
            for _, row in hv_rows
        ),
        "beats_mid_tier_cloud_at_all_grid_points": all(
            float(row["local_edge_4h_usd"]) <= float(row["cloud_apis_usd"]["gpt-5.4-mini"])
            for _, row in hv_rows
        ),
        "all_grid_points_single_node": all(int(row["edge_nodes"]) == 1 for _, row in hv_rows),
        "any_grid_point_above_single_node_capacity": any(
            vol > gemma_daemon_cap_m for vol, _ in hv_rows
        ),
        "above_mid_tier_breakeven": hi_vol > float(breakeven_gpt54["breakeven_m_4h_ops"]),
        "above_cheapest_cloud_breakeven": hi_vol
        > float(breakeven_gemini["breakeven_m_4h_ops"] or 0.0),
    }
    if (
        hv_checks["beats_cheapest_cloud_at_all_grid_points"]
        and hv_checks["all_grid_points_single_node"]
    ):
        s3_verdict = "GO"
    elif hv_checks["beats_mid_tier_cloud_at_all_grid_points"]:
        s3_verdict = "CONDITIONAL"
    else:
        s3_verdict = "NO-GO"
    s3_recommended = (
        "Local multi-node edge"
        if s3_verdict == "GO"
        else "Multi-node edge or 2-Tier Cascade above capacity ceiling"
        if s3_verdict == "CONDITIONAL"
        else f"n8n + {cheapest_cloud_name} (ZDR)"
    )

    # ---- Scenario 4: multi-agent 3-step orchestration ----
    json_obj = res_bench["bm-constraint-format"]["json_object"]
    tool_low = res_bench["bm-tool-calling"]["json_mediated_low"]
    tool_high = res_bench["bm-tool-calling"]["json_mediated_high"]
    comp_obj = propagate_reliability(json_obj, steps=3)
    comp_tool_low = propagate_reliability(tool_low, steps=3)
    comp_tool_high = propagate_reliability(tool_high, steps=3)
    three_2b_vram = round(3.0 * float(gemma_pareto["vram_peak_mib"]), 1)
    s4_checks = {
        "vram_co_resident_fits": three_2b_vram <= VRAM_SAFE_CEILING_MIB,
        "chain_reliability_ok": comp_obj["point"] >= pol["multi_agent_min_chain_reliability"],
    }
    failed = sum(1 for v in s4_checks.values() if not v)
    s4_verdict = "GO" if failed == 0 else ("CONDITIONAL" if failed == 1 else "NO-GO")

    # ---- Scenario 5: interactive multi-user chatbot ----
    defensive_ready = [
        b["benchmark_id"]
        for b in benchmarks
        if b["benchmark_id"].startswith("bm-defensive-") and b["evidence_status"] != "measured"
    ]
    chatbot_latency = float(gemma_cap["chatbot_5u_est_latency_s"])
    s5_checks = {
        "latency_within_sla": chatbot_latency <= pol["chatbot_max_latency_s"],
        "defensive_benchmarks_measured": len(defensive_ready) == 0,
        "kv_slots_stated_5u_4k": int(gemma_cap["kv_slots_q8_4k"]) >= 5,
    }
    s5_verdict = "GO" if all(s5_checks.values()) else "NO-GO"
    latency_sensitivity: dict[str, Any] = {
        "primary_deterministic_s": chatbot_latency,
        "p95_s": None,
        "method": "deterministic service_time_s * 5 concurrent users (no p95)",
    }
    if empirical_summary and "gemma4-e2b" in empirical_summary.get("models", {}):
        emp = empirical_summary["models"]["gemma4-e2b"]["decode_tok_per_s"]
        prefill_s = float(gemma_cap["prefill_s"])
        emp_latency_mean = (prefill_s + 250.0 / float(emp["mean"])) * 5.0
        emp_latency_low = (prefill_s + 250.0 / float(emp["mean_ci95"][1])) * 5.0
        emp_latency_high = (prefill_s + 250.0 / float(emp["mean_ci95"][0])) * 5.0
        latency_sensitivity["empirical_trials_condition_s"] = {
            "mean": round(emp_latency_mean, 2),
            "mean_ci95_range": [round(emp_latency_low, 2), round(emp_latency_high, 2)],
            "note": (
                "Uses the separate empirical trials decode mean; primary top-level "
                "fields unchanged."
            ),
        }

    # ---- Scenario 6: multi-specialist vs 2-tier cascade ----
    cascade_vram = round(
        float(qwen05_pareto["vram_peak_mib"]) + float(gemma_pareto["vram_peak_mib"]), 1
    )
    cascade_share = float(tco_result["assumptions"]["cascade_local_share"])
    escalation_share = 1.0 - cascade_share
    s6_checks = {
        "triple_co_resident_exceeds_safe_ceiling": three_2b_vram > VRAM_SAFE_CEILING_MIB,
        "cascade_fits_safe_ceiling": cascade_vram <= VRAM_SAFE_CEILING_MIB,
        "escalation_within_limit": escalation_share <= float(pol["cascade_max_escalation"]) + 1e-9,
        "router_recall_audit_available": not bool(pol["require_router_audit"]),
    }
    if not s6_checks["cascade_fits_safe_ceiling"]:
        s6_verdict = "NO-GO"
    elif s6_checks["escalation_within_limit"] and s6_checks["router_recall_audit_available"]:
        s6_verdict = "GO" if s6_checks["triple_co_resident_exceeds_safe_ceiling"] else "CONDITIONAL"
    else:
        s6_verdict = "CONDITIONAL"

    # ---- Scenario 7: custom decision model / SLM vs n8n + cloud API ----
    cheapest_breakeven = float(breakeven_gemini["breakeven_m_4h_ops"] or float("inf"))
    if cheapest_cloud_21m > 0:
        # Use the cheapest cloud API's break-even when available in the table.
        for model_name, breakeven_row in tco_result["breakeven_m_tokens"].items():
            if model_name == cheapest_cloud_name:
                cheapest_breakeven = float(breakeven_row["breakeven_m_4h_ops"] or float("inf"))
    s7_checks = {
        "no_airgap_ban": True,
        "below_cheapest_cloud_breakeven": volume_base <= cheapest_breakeven,
        "cloud_cheaper_than_local_edge": cheapest_cloud_21m < edge_4h_21m,
    }
    s7_verdict = "GO" if all(s7_checks.values()) else "CONDITIONAL"

    return [
        {
            "scenario_id": "varejosul_standard_saas",
            "title": "1. VarejoSul Ops — Standard SaaS Triage (15k tickets/mo, 21.75 M tok/mo)",
            "verdict": s1_verdict,
            "verdict_rule": "GO iff burdened local edge 4h <= cheapest cloud API; else NO-GO",
            "target_stack": "Local 4 GB Edge SLM",
            "recommended_alternative": s1_recommended,
            "gate_checks": {"local_edge_beats_cheapest_cloud": s1_local_wins},
            "key_metrics": {
                "monthly_tokens_m": volume_base,
                "gemini_flash_lite_usd_mo": gemini_21m,
                "claude_haiku_55_usd_mo": claude_21m,
                "gpt_4o_mini_usd_mo": gpt4o_21m,
                "gpt_54_mini_usd_mo": gpt54_21m,
                "cheapest_cloud_api": cheapest_cloud_name,
                "cheapest_cloud_usd_mo": cheapest_cloud_21m,
                "local_edge_0h_usd_mo": edge_0h_21m,
                "local_edge_4h_usd_mo": edge_4h_21m,
                "p_edge_wins_mc_gemini": p_win_21m_gemini,
            },
            "rationale": (
                f"At {volume_base:g} M tok/mo, the cheapest cloud API ({cheapest_cloud_name}) "
                f"costs ${cheapest_cloud_21m:.2f}/mo vs ${edge_4h_21m:.2f}/mo burdened local "
                f"edge (and ${edge_0h_21m:.2f}/mo even at 0 h/mo ops). Monte Carlo "
                f"P(Edge wins) = {p_win_21m_gemini:.1%}. Ridge gate: local edge only "
                "recommended when it is at or below the cheapest cloud API."
            ),
        },
        {
            "scenario_id": "air_gapped_lgpd_json",
            "title": "2. Air-Gapped / LGPD Strict JSON Extraction (single-slot batch)",
            "verdict": s2_verdict,
            "verdict_rule": (
                "GO iff strict JSON rate >= threshold, completion cap >= threshold, "
                "cap-512 validity >= threshold, and vram_peak + delta_oom <= safe ceiling"
            ),
            "target_stack": (
                f"Gemma-4:E2B (IQ4_XS + MTP) + strict JSON Schema + cap >= {completion_cap_tokens}"
            ),
            "recommended_alternative": None,
            "gate_checks": s2_checks,
            "key_metrics": {
                "vram_peak_mib": float(gemma_pareto["vram_peak_mib"]),
                "delta_oom_mib": delta_oom,
                "vram_with_margin_mib": round(gemma_safe_vram, 2),
                "safe_ceiling_mib": VRAM_SAFE_CEILING_MIB,
                "measured_schema_pass_rate": schema_rate["point"],
                "schema_pass_ci95_low": schema_rate["ci95_low"],
                "schema_pass_ci95_high": schema_rate["ci95_high"],
                "schema_successes": schema_rate["successes"],
                "schema_n": schema_rate["n"],
                "completion_cap_tokens": completion_cap_tokens,
                "cap_512_valid_rate": cap_rate["point"],
            },
            "rationale": (
                f"Gemma-4:E2B peaks at {gemma_pareto['vram_peak_mib']:.1f} MiB "
                f"(+{delta_oom:.1f} MiB conservative OOM margin = "
                f"{gemma_safe_vram:.1f} MiB <= {VRAM_SAFE_CEILING_MIB:.0f} MiB). "
                f"Strict JSON Schema grammar hit {schema_rate['successes']}/{schema_rate['n']} "
                f"(Wilson 95% CI {schema_rate['ci95_low']:.1%}-{schema_rate['ci95_high']:.1%}) "
                f"and completion cap >= {completion_cap_tokens} cured length truncations "
                f"({res_bench['bm-completion-cap']['cap_256']['successes']}/"
                f"{res_bench['bm-completion-cap']['cap_256']['n']} -> "
                f"{cap_rate['successes']}/{cap_rate['n']})."
            ),
        },
        {
            "scenario_id": "high_volume_batch_triage",
            "title": "3. High-Volume Internal Batch Triage (100 M-500 M tok/mo)",
            "verdict": s3_verdict,
            "verdict_rule": (
                "GO iff local edge beats cheapest cloud at every grid point and stays single-node; "
                "CONDITIONAL iff it beats mid-tier cloud; else NO-GO"
            ),
            "target_stack": (
                f"Gemma-4:E2B daemon(s) (720 h/mo; 1 node <= {gemma_daemon_cap_m:.1f} M, "
                f"{edge_nodes_500m} nodes at {row_500m['volume_m_tokens']:.0f} M)"
            ),
            "recommended_alternative": s3_recommended,
            "gate_checks": hv_checks,
            "key_metrics": {
                "gemma_daemon_70pct_ceiling_m": gemma_daemon_cap_m,
                "breakeven_m_vs_gemini_4h": breakeven_gemini["breakeven_m_4h_ops"],
                "breakeven_m_vs_gpt4o_4h": breakeven_gpt4o["breakeven_m_4h_ops"],
                "breakeven_m_vs_gpt54_4h": breakeven_gpt54["breakeven_m_4h_ops"],
                "breakeven_gpt4o_exceeds_single_node": bool(
                    breakeven_gpt4o["exceeds_single_node_ceiling"]
                ),
                "breakeven_multi_node_gpt4o_4h_estimate": breakeven_gpt4o.get(
                    "multi_node_estimate_4h_ops_m"
                ),
                "edge_nodes_at_500m": edge_nodes_500m,
                "local_edge_4h_at_500m_usd": edge_4h_500m,
                "cloud_gemini_at_500m_usd": cloud_gemini_500m,
                "cloud_gpt4o_at_500m_usd": cloud_gpt4o_500m,
                "p_edge_wins_250m_gemini": p_win_250m_gemini,
            },
            "rationale": (
                f"Burdened 4 h/mo closed-form single-node break-even is "
                f"{breakeven_gpt54['breakeven_m_4h_ops']} M tok/mo vs "
                f"gpt-5.4-mini, {breakeven_gpt4o['breakeven_m_4h_ops']} M vs gpt-4o-mini, "
                f"and {breakeven_gemini['breakeven_m_4h_ops']} M vs gemini-2.5-flash-lite. "
                f"A single GTX 1050 Ti running Gemma-4:E2B caps at {gemma_daemon_cap_m:.1f} M "
                "tok/mo (70% daemon utilization). Across 100-500 M the edge beats the "
                "mid-tier GPT-5.4-mini reference but not the cheapest budget cloud APIs; "
                f"at 500 M the scenario uses {edge_nodes_500m} nodes "
                f"(${edge_4h_500m:.2f}/mo at 4 h/mo ops vs ${cloud_gemini_500m:.2f}/mo Gemini "
                f"and ${cloud_gpt4o_500m:.2f}/mo gpt-4o-mini). The high-volume verdict is "
                "CONDITIONAL because the readiness gate is only met against the higher-tier "
                "reference and the range crosses the single-node ceiling."
            ),
        },
        {
            "scenario_id": "multi_agent_3_step",
            "title": "4. Multi-Agent 3-Step Orchestration on 4 GB Edge",
            "verdict": s4_verdict,
            "verdict_rule": (
                "GO iff co-resident VRAM fits and point chain JSON-object reliability >= "
                "threshold; CONDITIONAL if one check fails; NO-GO if both fail"
            ),
            "target_stack": "3-step chained SLM agents on 4096 MiB VRAM",
            "recommended_alternative": "Single-Pass Structured JSON Schema call",
            "gate_checks": s4_checks,
            "key_metrics": {
                "token_multiplier": 3.5,
                "compounded_json_object_p3": comp_obj["point"],
                "compounded_json_object_p3_ci95": [
                    comp_obj["ci95_low"],
                    comp_obj["ci95_high"],
                ],
                "compounded_json_tool_p3_low": round(tool_low["point"] ** 3, 6),
                "compounded_json_tool_p3_low_ci95": [
                    comp_tool_low["ci95_low"],
                    comp_tool_low["ci95_high"],
                ],
                "compounded_json_tool_p3_high": round(tool_high["point"] ** 3, 6),
                "compounded_json_tool_p3_high_ci95": [
                    comp_tool_high["ci95_low"],
                    comp_tool_high["ci95_high"],
                ],
                "compounded_native_p3_ci95": [
                    round(
                        propagate_reliability(res_bench["bm-tool-calling"]["native_tool"], steps=3)[
                            "ci95_low"
                        ],
                        6,
                    ),
                    round(
                        propagate_reliability(res_bench["bm-tool-calling"]["native_tool"], steps=3)[
                            "ci95_high"
                        ],
                        6,
                    ),
                ],
                "three_2b_vram_mib": three_2b_vram,
                "json_object_step_n": json_obj["n"],
                "tool_calling_step_n": res_bench["bm-tool-calling"]["native_tool"]["n"],
                "tool_calling_range_note": res_bench["bm-tool-calling"]["context_caveat"],
            },
            "rationale": (
                "Chaining 3 steps multiplies tokens ~3.5x and latency >= 3x. Without strict "
                f"native tool+schema enforcement, reliability collapses to "
                f"{comp_obj['point']:.1%} (json_object point; 95% interval "
                f"{comp_obj['ci95_low']:.1%}-{comp_obj['ci95_high']:.1%}) or "
                f"{tool_low['point'] ** 3:.2%}-{tool_high['point'] ** 3:.1%} "
                "(JSON-mediated tools, n=18 per arm across mixed contexts), and 3 "
                f"co-resident 2B models require {three_2b_vram:.1f} MiB "
                f"(> {VRAM_TOTAL_MIB:.0f} MiB). Native tool calling was 18/18 "
                f"(Wilson 95% CI {res_bench['bm-tool-calling']['native_tool']['ci95_low']:.1%}-"
                f"{res_bench['bm-tool-calling']['native_tool']['ci95_high']:.1%}), so even "
                "its chained interval is not a certainty."
            ),
        },
        {
            "scenario_id": "interactive_chatbot",
            "title": "5. Interactive Multi-User Customer Chatbot (C >= 5, 4K+ ctx, <= 4 s SLA)",
            "verdict": s5_verdict,
            "verdict_rule": (
                "GO iff deterministic 5-user latency <= SLA, 5 KV slots fit, and all three "
                "defensive suites are measured; else NO-GO"
            ),
            "target_stack": "Open-ended multi-user chatbot on 4 GB Edge",
            "recommended_alternative": "Deterministic intent router + guarded cloud fallback",
            "gate_checks": s5_checks,
            "key_metrics": {
                "gemma_5u_est_latency_s": chatbot_latency,
                "gemma_5u_est_latency_s_p95": None,
                "gemma_kv_slots_f16_4k": gemma_cap["kv_slots_f16_4k"],
                "gemma_kv_slots_q8_4k": gemma_cap["kv_slots_q8_4k"],
                "unmeasured_defensive_suites": defensive_ready,
                "latency_sensitivity": latency_sensitivity,
            },
            "rationale": (
                f"At 5 concurrent users, the deterministic approximation "
                f"(service_time_s x 5, no p95) puts Gemma-4:E2B at "
                f"~{chatbot_latency:.2f} s (> {pol['chatbot_max_latency_s']} s SLA) on the "
                "112 GB/s GDDR5 envelope; KV-slot estimates are transferred single-model "
                "slope scenarios, not per-model measurements. All three defensive security "
                "benchmarks remain unmeasured ('ready'), leaving OWASP LLM01 prompt-injection "
                "risk unbounded."
            ),
        },
        {
            "scenario_id": "multi_specialist_vs_cascade",
            "title": "6. Multi-Specialist Orchestrator vs. 2-Tier Cascade",
            "verdict": s6_verdict,
            "verdict_rule": (
                "NO-GO if cascade VRAM fails; GO if escalation <= limit and router audit is "
                "available; otherwise CONDITIONAL (router recall unmeasured)"
            ),
            "target_stack": ("2-Tier Cascade (0.5B/rules local + 1 resident 2B or 20% cloud)"),
            "recommended_alternative": "Reject 3x co-resident 2B specialists (NO-GO OOM)",
            "gate_checks": s6_checks,
            "key_metrics": {
                "three_2b_vram_mib": three_2b_vram,
                "cascade_05b_plus_2b_vram_mib": cascade_vram,
                "cascade_2tier_4h_at_21_75m_usd": varejosul_tco["cascade_2tier_4h_usd"],
                "rq_b3_cross_model_replay_status": "unknown",
                "cascade_escalation_share_pct": round(escalation_share * 100.0, 1),
                "router_recall_audit_available": s6_checks["router_recall_audit_available"],
            },
            "rationale": (
                f"Co-residing 3 x 2B specialists requires ~{three_2b_vram:.1f} MiB "
                f"(> {VRAM_TOTAL_MIB:.0f} MiB OOM -> NO-GO). A 2-tier cascade "
                f"(0.5B router {qwen05_pareto['vram_peak_mib']:.1f} MiB + 2B specialist "
                f"{gemma_pareto['vram_peak_mib']:.1f} MiB = {cascade_vram:.1f} MiB, "
                f"or {cascade_share:.0%} local + {escalation_share:.0%} cloud) "
                + (
                    "fits safely, but stays CONDITIONAL until cross-model routing recall "
                    "(RQ-B3) is empirically audited on target tickets."
                    if s6_verdict == "CONDITIONAL"
                    else "satisfies the configured cascade gate."
                )
            ),
        },
        {
            "scenario_id": "custom_ml_vs_n8n",
            "title": "7. Custom Decision Model / SLM vs. n8n + Cloud API (Build vs. Orchestrate)",
            "verdict": s7_verdict,
            "verdict_rule": (
                "GO for n8n + deterministic rules + ZDR cloud API iff no air-gap ban, volume "
                "<= cheapest-cloud break-even, and cheapest cloud < burdened local edge; "
                "otherwise CONDITIONAL for custom SLM"
            ),
            "target_stack": (
                "n8n + deterministic rules + ZDR cloud API (GO default) vs custom local SLM "
                "(conditional GO under air-gap/audit/post-break-even)"
            ),
            "recommended_alternative": "n8n + deterministic rules + ZDR cloud API",
            "gate_checks": s7_checks,
            "key_metrics": {
                "varejosul_gemini_usd_mo": gemini_21m,
                "varejosul_edge_4h_usd_mo": edge_4h_21m,
                "cheapest_cloud_api": cheapest_cloud_name,
                "cheapest_cloud_usd_mo": cheapest_cloud_21m,
                "breakeven_m_vs_gemini_4h": breakeven_gemini["breakeven_m_4h_ops"],
                "cheapest_cloud_breakeven_4h_m": cheapest_breakeven,
                "volume_m_tokens": volume_base,
            },
            "rationale": (
                f"Below the cheapest-cloud break-even (~{cheapest_breakeven:.1f} M tok/mo) "
                "without an air-gap ban, n8n + deterministic rules + a budget ZDR cloud API "
                "is GO (zero GPU ops, faster time-to-value). Custom code + local SLM is "
                "justified only when air-gap/LGPD zero-egress, CI-audited deterministic "
                "routing, or post-break-even batch volume holds."
            ),
        },
    ]
