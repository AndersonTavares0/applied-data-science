"""Architecture trade-off evaluator and pre-specified 7-scenario decision rubric.

Why this module exists:
    Raw hardware numbers do not tell an engineering manager whether to ship a
    local SLM, a 3-step multi-agent chain, an open chatbot, or an n8n + cloud
    workflow. This module turns measured reliability (30/30 vs 18/30 JSON,
    18/18 vs 2-8/18 tool calling), VRAM residency math, queueing bounds, and
    Monte Carlo TCO into deterministic Go / Conditional / No-Go verdicts.
"""

from __future__ import annotations

from typing import Any

VRAM_TOTAL_MIB = 4096.0
VRAM_SAFE_CEILING_MIB = 3840.0

# Measured reliability rates from researchData.json (Track C benchmarks).
P_JSON_SCHEMA = 30.0 / 30.0  # 1.0000 (bm-constraint-format)
P_JSON_OBJECT = 18.0 / 30.0  # 0.6000 (bm-constraint-format)
P_NATIVE_TOOL = 18.0 / 18.0  # 1.0000 (bm-tool-calling)
P_JSON_TOOL_LOW = 2.0 / 18.0  # 0.1111 (bm-tool-calling)
P_JSON_TOOL_HIGH = 8.0 / 18.0  # 0.4444 (bm-tool-calling)


def evaluate_architectures(
    models: list[dict[str, Any]],
    benchmarks: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Evaluate the 5 deployment architectures on tokens, reliability, VRAM, and risk."""
    by_id = {m["model_id"]: m for m in models}
    gemma = by_id["gemma4-e2b"]
    qwen05 = by_id["qwen25-05b"]

    gemma_vram = float(gemma["vram_peak_mib"])
    qwen05_vram = float(qwen05["vram_peak_mib"])

    # Verify defensive chatbot benchmark status directly from snapshot metadata.
    defensive_statuses = {
        b["benchmark_id"]: b["evidence_status"]
        for b in benchmarks
        if b["benchmark_id"].startswith("bm-defensive-")
    }
    chatbot_guardrails_measured = all(s == "measured" for s in defensive_statuses.values())

    three_2b_vram = round(3.0 * gemma_vram, 1)  # 4530.0 MiB > 4096 MiB OOM
    cascade_local_vram = round(qwen05_vram + gemma_vram, 1)  # 2130.7 MiB <= 3840 MiB

    return [
        {
            "architecture_id": "single_pass_structured",
            "name": "Single-Pass Structured",
            "token_multiplier": 1.0,
            "steps": 1,
            "step_reliability_best": round(P_JSON_SCHEMA, 4),
            "step_reliability_unconstrained": round(P_JSON_OBJECT, 4),
            "compounded_reliability_best": round(P_JSON_SCHEMA**1, 4),
            "compounded_reliability_unconstrained": round(P_JSON_OBJECT**1, 4),
            "vram_required_mib": gemma_vram,
            "fits_4gb_safe_ceiling": gemma_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": "FITS (1510 MiB <= 3840 MiB safe ceiling)",
            "owasp_lgpd_posture": (
                "LGPD zero-egress capable; strict JSON Schema grammar eliminates "
                "syntax drift (30/30 measured) and limits prompt-injection surface."
            ),
            "verdict_summary": "Best local pattern when air-gap or high-volume batch applies.",
        },
        {
            "architecture_id": "multi_agent_3_step",
            "name": "Multi-Agent 3-Step",
            "token_multiplier": 3.5,
            "steps": 3,
            "step_reliability_best": round(P_NATIVE_TOOL, 4),
            "step_reliability_unconstrained": round(P_JSON_OBJECT, 4),
            "compounded_reliability_best": round(P_NATIVE_TOOL**3, 4),
            "compounded_reliability_json_object": round(P_JSON_OBJECT**3, 4),
            "compounded_reliability_json_tool_low": round(P_JSON_TOOL_LOW**3, 4),
            "compounded_reliability_json_tool_high": round(P_JSON_TOOL_HIGH**3, 4),
            "vram_required_mib": three_2b_vram,
            "fits_4gb_safe_ceiling": three_2b_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                f"OOM if co-resident (3 x {gemma_vram:.0f} = {three_2b_vram:.0f} MiB > 4096 MiB); "
                "forces cold-swap thrashing or single-model serialization."
            ),
            "owasp_lgpd_posture": (
                "High blast radius: 3 chained steps compound unconstrained JSON failure "
                f"(p^3 = {P_JSON_OBJECT**3:.3f}) and JSON-tool collapse "
                f"(p^3 = {P_JSON_TOOL_LOW**3:.4f}-{P_JSON_TOOL_HIGH**3:.3f}); "
                "OWASP LLM06 excessive-agency risk."
            ),
            "verdict_summary": "NO-GO on 4 GB edge for simple triage; loses to 1 structured call.",
        },
        {
            "architecture_id": "two_tier_cascade",
            "name": "2-Tier Cascade",
            "token_multiplier": 1.15,
            "steps": 2,
            "step_reliability_best": round(P_JSON_SCHEMA, 4),
            "step_reliability_unconstrained": round(P_JSON_OBJECT, 4),
            "compounded_reliability_best": round(P_JSON_SCHEMA**2, 4),
            "compounded_reliability_unconstrained": round(P_JSON_OBJECT**2, 4),
            "vram_required_mib": cascade_local_vram,
            "fits_4gb_safe_ceiling": cascade_local_vram <= VRAM_SAFE_CEILING_MIB,
            "vram_residency_status": (
                f"FITS (0.5B {qwen05_vram:.1f} + 2B {gemma_vram:.1f} = "
                f"{cascade_local_vram:.1f} MiB <= 3840 MiB) or 80% local + 20% cloud."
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
            "token_multiplier": 1.0,
            "steps": 1,
            "step_reliability_best": 0.99,
            "step_reliability_unconstrained": 0.90,
            "compounded_reliability_best": 0.99,
            "compounded_reliability_unconstrained": 0.90,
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
            "token_multiplier": 4.0,
            "steps": 4,
            "step_reliability_best": round(P_JSON_SCHEMA, 4),
            "step_reliability_unconstrained": round(P_JSON_OBJECT, 4),
            "compounded_reliability_best": None,
            "compounded_reliability_unconstrained": round(P_JSON_OBJECT**4, 4),
            "vram_required_mib": 3910.0,
            "fits_4gb_safe_ceiling": False,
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
) -> list[dict[str, Any]]:
    """Evaluate all 7 pre-specified enterprise scenarios from ADR 0017."""
    cap_by_id = {m["model_id"]: m for m in capacity_result["models"]}
    gemma_cap = cap_by_id["gemma4-e2b"]
    gemma_pareto = next(m for m in pareto_result["models"] if m["model_id"] == "gemma4-e2b")
    delta_oom = float(predict_result["recommended_delta_oom_mib"])

    varejosul_tco = tco_result["varejosul_ops_21_75m"]
    gemini_21m = float(varejosul_tco["cloud_apis_usd"]["gemini-2.5-flash-lite"])
    edge_4h_21m = float(varejosul_tco["local_edge_4h_usd"])
    edge_0h_21m = float(varejosul_tco["local_edge_0h_usd"])
    p_win_21m_gemini = float(
        tco_result["monte_carlo"]["p_edge_wins_checkpoints"]["21.75"]["gemini-2.5-flash-lite"]
    )
    p_win_250m_gemini = float(
        tco_result["monte_carlo"]["p_edge_wins_checkpoints"]["250.0"]["gemini-2.5-flash-lite"]
    )
    breakeven_gemini_4h = tco_result["breakeven_m_tokens"]["gemini-2.5-flash-lite"][
        "breakeven_m_4h_ops"
    ]
    breakeven_gpt4o_4h = tco_result["breakeven_m_tokens"]["gpt-4o-mini"]["breakeven_m_4h_ops"]
    breakeven_gpt54_4h = tco_result["breakeven_m_tokens"]["gpt-5.4-mini"]["breakeven_m_4h_ops"]

    # Scenario 2 gate: strict JSON (30/30), cap >= 512, vram_peak + delta_oom <= 3840 MiB.
    gemma_safe_vram_with_margin = float(gemma_pareto["vram_peak_mib"]) + delta_oom
    airgap_go = gemma_safe_vram_with_margin <= VRAM_SAFE_CEILING_MIB

    # Scenario 3 gate: high-volume batch (100M-500M) vs daemon 70% capacity ceiling.
    gemma_daemon_cap_m = float(gemma_cap["monthly_tokens_m_daemon_70pct"])
    curve_by_volume = {
        float(row["volume_m_tokens"]): row for row in tco_result["deterministic_curve"]
    }
    row_500m = curve_by_volume[500.0]
    edge_nodes_500m = int(row_500m["edge_nodes"])
    edge_4h_500m = float(row_500m["local_edge_4h_usd"])
    cloud_gemini_500m = float(row_500m["cloud_apis_usd"]["gemini-2.5-flash-lite"])
    cloud_gpt4o_500m = float(row_500m["cloud_apis_usd"]["gpt-4o-mini"])
    breakeven_gpt4o_exceeds_single = bool(
        tco_result["breakeven_m_tokens"]["gpt-4o-mini"]["exceeds_single_node_ceiling"]
    )

    # Scenario 5 gate: chatbot 5 users, 4K ctx, <= 4s SLA + defensive benchmark measured.
    defensive_ready = [
        b["benchmark_id"]
        for b in benchmarks
        if b["benchmark_id"].startswith("bm-defensive-") and b["evidence_status"] != "measured"
    ]
    chatbot_ok = bool(gemma_cap["meets_chatbot_sla_5u_4k_4s"]) and len(defensive_ready) == 0

    return [
        {
            "scenario_id": "varejosul_standard_saas",
            "title": "1. VarejoSul Ops — Standard SaaS Triage (15k tickets/mo, 21.75 M tok/mo)",
            "verdict": "NO-GO",
            "target_stack": "Local 4 GB Edge SLM",
            "recommended_alternative": "n8n + gemini-2.5-flash-lite (ZDR)",
            "key_metrics": {
                "monthly_tokens_m": 21.75,
                "gemini_flash_lite_usd_mo": gemini_21m,
                "local_edge_0h_usd_mo": edge_0h_21m,
                "local_edge_4h_usd_mo": edge_4h_21m,
                "p_edge_wins_mc_gemini": p_win_21m_gemini,
            },
            "rationale": (
                f"At 21.75 M tok/mo, Gemini 2.5 Flash-Lite costs ${gemini_21m:.2f}/mo vs "
                f"${edge_4h_21m:.2f}/mo burdened local edge (and ${edge_0h_21m:.2f}/mo even at "
                f"0 h/mo ops). Monte Carlo P(Edge wins) = {p_win_21m_gemini:.1%}. Cloud wins "
                "decisively without an air-gap constraint."
            ),
        },
        {
            "scenario_id": "air_gapped_lgpd_json",
            "title": "2. Air-Gapped / LGPD Strict JSON Extraction (single-slot batch)",
            "verdict": "GO" if airgap_go else "NO-GO",
            "target_stack": "Gemma-4:E2B (IQ4_XS + MTP) + strict JSON Schema + cap >= 512",
            "recommended_alternative": None,
            "key_metrics": {
                "vram_peak_mib": float(gemma_pareto["vram_peak_mib"]),
                "delta_oom_mib": delta_oom,
                "vram_with_margin_mib": round(gemma_safe_vram_with_margin, 2),
                "safe_ceiling_mib": VRAM_SAFE_CEILING_MIB,
                "measured_schema_pass_rate": P_JSON_SCHEMA,
            },
            "rationale": (
                f"Gemma-4:E2B peaks at {gemma_pareto['vram_peak_mib']:.1f} MiB "
                f"(+{delta_oom:.1f} MiB conservative OOM margin = "
                f"{gemma_safe_vram_with_margin:.1f} MiB <= {VRAM_SAFE_CEILING_MIB:.0f} MiB). "
                "Strict JSON Schema grammar hit 30/30 and completion cap >= 512 cured 100% "
                "of length truncations (24/30 -> 30/30)."
            ),
        },
        {
            "scenario_id": "high_volume_batch_triage",
            "title": "3. High-Volume Internal Batch Triage (100 M-500 M tok/mo)",
            "verdict": "CONDITIONAL",
            "target_stack": (
                "Gemma-4:E2B daemon(s) (720 h/mo; 1 node <= 330.4 M, 2 nodes at 500 M)"
            ),
            "recommended_alternative": "Multi-node edge or 2-Tier Cascade above capacity ceiling",
            "key_metrics": {
                "gemma_daemon_70pct_ceiling_m": gemma_daemon_cap_m,
                "breakeven_m_vs_gemini_4h": breakeven_gemini_4h,
                "breakeven_m_vs_gpt4o_4h": breakeven_gpt4o_4h,
                "breakeven_m_vs_gpt54_4h": breakeven_gpt54_4h,
                "breakeven_gpt4o_exceeds_single_node": breakeven_gpt4o_exceeds_single,
                "edge_nodes_at_500m": edge_nodes_500m,
                "local_edge_4h_at_500m_usd": edge_4h_500m,
                "cloud_gemini_at_500m_usd": cloud_gemini_500m,
                "cloud_gpt4o_at_500m_usd": cloud_gpt4o_500m,
                "p_edge_wins_250m_gemini": p_win_250m_gemini,
            },
            "rationale": (
                f"Burdened 4 h/mo break-even is {breakeven_gpt54_4h} M tok/mo vs gpt-5.4-mini, "
                f"{breakeven_gpt4o_4h} M vs gpt-4o-mini, and {breakeven_gemini_4h} M vs "
                f"gemini-2.5-flash-lite. A single GTX 1050 Ti running Gemma-4:E2B caps at "
                f"{gemma_daemon_cap_m:.1f} M tok/mo (70% daemon utilization); the gpt-4o-mini "
                f"break-even exceeds that ceiling. At 500 M tok/mo the model requires "
                f"{edge_nodes_500m} nodes (${edge_4h_500m:.2f}/mo at 4 h/mo ops vs "
                f"${cloud_gemini_500m:.2f}/mo Gemini and ${cloud_gpt4o_500m:.2f}/mo gpt-4o-mini), "
                "so 500 M is not a single-node deployment."
            ),
        },
        {
            "scenario_id": "multi_agent_3_step",
            "title": "4. Multi-Agent 3-Step Orchestration on 4 GB Edge",
            "verdict": "NO-GO",
            "target_stack": "3-step chained SLM agents on 4096 MiB VRAM",
            "recommended_alternative": "Single-Pass Structured JSON Schema call",
            "key_metrics": {
                "token_multiplier": 3.5,
                "compounded_json_object_p3": round(P_JSON_OBJECT**3, 4),
                "compounded_json_tool_p3_low": round(P_JSON_TOOL_LOW**3, 4),
                "compounded_json_tool_p3_high": round(P_JSON_TOOL_HIGH**3, 4),
                "three_2b_vram_mib": round(3.0 * float(gemma_pareto["vram_peak_mib"]), 1),
            },
            "rationale": (
                "Chaining 3 steps multiplies tokens ~3.5x and latency >= 3x. Without strict "
                f"native tool+schema enforcement, reliability collapses to {P_JSON_OBJECT**3:.1%} "
                f"(json_object) or {P_JSON_TOOL_LOW**3:.2%}-{P_JSON_TOOL_HIGH**3:.1%} "
                "(JSON-mediated tools), and 3 co-resident 2B models OOM (> 4096 MiB)."
            ),
        },
        {
            "scenario_id": "interactive_chatbot",
            "title": "5. Interactive Multi-User Customer Chatbot (C >= 5, 4K+ ctx, <= 4 s SLA)",
            "verdict": "GO" if chatbot_ok else "NO-GO",
            "target_stack": "Open-ended multi-user chatbot on 4 GB Edge",
            "recommended_alternative": "Deterministic intent router + guarded cloud fallback",
            "key_metrics": {
                "gemma_5u_est_latency_s": gemma_cap["chatbot_5u_est_latency_s"],
                "gemma_kv_slots_f16_4k": gemma_cap["kv_slots_f16_4k"],
                "gemma_kv_slots_q8_4k": gemma_cap["kv_slots_q8_4k"],
                "unmeasured_defensive_suites": defensive_ready,
            },
            "rationale": (
                f"At 5 concurrent users, Gemma-4:E2B latency reaches "
                f"~{gemma_cap['chatbot_5u_est_latency_s']} s "
                "(> 4 s SLA) due to 112 GB/s GDDR5 bandwidth saturation. Furthermore, all 3 "
                "defensive security benchmarks remain unmeasured ('ready'), leaving OWASP LLM01 "
                "prompt-injection risk unbounded."
            ),
        },
        {
            "scenario_id": "multi_specialist_vs_cascade",
            "title": "6. Multi-Specialist Orchestrator vs. 2-Tier Cascade",
            "verdict": "CONDITIONAL",
            "target_stack": "2-Tier Cascade (0.5B/rules local + 1 resident 2B or 20% cloud)",
            "recommended_alternative": "Reject 3x co-resident 2B specialists (NO-GO OOM)",
            "key_metrics": {
                "three_2b_vram_mib": round(3.0 * float(gemma_pareto["vram_peak_mib"]), 1),
                "cascade_05b_plus_2b_vram_mib": round(
                    620.7 + float(gemma_pareto["vram_peak_mib"]), 1
                ),
                "cascade_2tier_4h_at_21_75m_usd": varejosul_tco["cascade_2tier_4h_usd"],
                "rq_b3_cross_model_replay_status": "unknown",
            },
            "rationale": (
                "Co-residing 3 x 2B specialists requires ~4530 MiB (> 4096 MiB OOM -> NO-GO). "
                "A 2-tier cascade (0.5B router 620.7 MiB + 2B specialist 1510 MiB = 2130.7 MiB, "
                "or 80% local + 20% cloud) fits safely, but stays CONDITIONAL until cross-model "
                "routing recall (RQ-B3) is empirically audited on target tickets."
            ),
        },
        {
            "scenario_id": "custom_ml_vs_n8n",
            "title": "7. Custom Decision Model / SLM vs. n8n + Cloud API (Build vs. Orchestrate)",
            "verdict": "CONDITIONAL",
            "target_stack": "n8n + Cloud API (default GO) vs Custom Local SLM (conditional GO)",
            "recommended_alternative": "Start with n8n + deterministic rules + ZDR cloud API",
            "key_metrics": {
                "varejosul_gemini_usd_mo": gemini_21m,
                "varejosul_edge_4h_usd_mo": edge_4h_21m,
                "breakeven_m_vs_gemini_4h": breakeven_gemini_4h,
            },
            "rationale": (
                f"Below {breakeven_gemini_4h} M tok/mo without an air-gap ban, n8n + deterministic "
                "rules + a budget ZDR cloud API is GO (zero GPU ops, faster time-to-value). "
                "Custom code + local SLM is justified only when air-gap/LGPD zero-egress, "
                "CI-audited deterministic routing, or post-break-even batch volume holds."
            ),
        },
    ]
