"""Rigor/provenance regression tests for Project 09.

Covers separated telemetry conditions, data-derived decision gates, Wilson
intervals and propagated reliability, sweep sensitivity, TCO scenario blocks,
ML small-sample qualifications, cascade oracle caveats and web simulator parity.
"""

from __future__ import annotations

import copy
import json
import shutil
from pathlib import Path

import pytest
from slm_viability.capacity import evaluate_capacity
from slm_viability.decision import evaluate_scenarios
from slm_viability.ingest import (
    DEFAULT_SNAPSHOT_DIR,
    EMPIRICAL_BENCHMARK_FILENAME,
    EMPIRICAL_BENCHMARK_SHA256,
    MTP_ABLATION_FILENAME,
    MTP_ABLATION_SHA256,
    QUANT_COMPARISON_FILENAME,
    QUANT_COMPARISON_SHA256,
    SYSTEM_METRICS_FILENAME,
    SYSTEM_METRICS_SHA256,
    load_all_snapshots,
    load_empirical_benchmarks,
    load_mtp_ablation,
    load_quant_comparison,
    load_system_metrics,
    verify_snapshot_sha256,
)
from slm_viability.pareto import compute_pareto_frontier
from slm_viability.predict import run_predictive_cv
from slm_viability.reliability import parse_benchmark_reliability, propagate_reliability
from slm_viability.sensitivity import analyze_sweep_sensitivity
from slm_viability.stats import wilson_ci
from slm_viability.tco import run_tco_analysis

REPO = Path(__file__).resolve().parents[3]
REPORT_PATH = REPO / "projects" / "09-slm-viability" / "reports" / "slm_viability.json"
WEB_DATA_PATH = REPO / "web" / "src" / "data" / "p09.json"


@pytest.fixture(scope="module")
def report() -> dict:
    return json.loads(REPORT_PATH.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def web_data() -> dict:
    return json.loads(WEB_DATA_PATH.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def report_basics() -> dict:
    bundle = load_all_snapshots()
    pareto = compute_pareto_frontier(bundle["models"])
    capacity = evaluate_capacity(bundle["models"], bundle["tariffs"])
    gemma = next(m for m in capacity["models"] if m["model_id"] == "gemma4-e2b")
    reliability = parse_benchmark_reliability(bundle["benchmarks"])
    tco = run_tco_analysis(
        bundle["tariffs"],
        daemon_ceiling_m=gemma["monthly_tokens_m_daemon_70pct"],
        n_simulations=1000,
        seed=42,
        quality_rates=reliability,
    )
    predict = run_predictive_cv(bundle["models"], bundle["sweeps"])
    return {
        "bundle": bundle,
        "pareto": pareto,
        "capacity": capacity,
        "tco": tco,
        "predict": predict,
        "reliability": reliability,
        "sweep_sensitivity": analyze_sweep_sensitivity(bundle["sweeps"]),
    }


def _scenarios(basics: dict, **kwargs) -> dict[str, dict]:
    result = evaluate_scenarios(
        basics["pareto"],
        basics["capacity"],
        basics["tco"],
        basics["predict"],
        basics["bundle"]["benchmarks"],
        reliability=basics["reliability"],
        empirical_summary=basics["bundle"]["empirical_summary"],
        sweep_sensitivity=basics["sweep_sensitivity"],
        **kwargs,
    )
    return {s["scenario_id"]: s for s in result}


# --- 1. Provenance / telemetry separation ---------------------------------


def test_all_upstream_snapshots_verify_and_tamper_fails(tmp_path: Path) -> None:
    assert len(load_system_metrics()) == 4
    assert "gemma4:E2B" in load_empirical_benchmarks()
    assert "gemma4:E2B" in load_quant_comparison()
    assert "models" in load_mtp_ablation()

    for filename, sha, loader in (
        (SYSTEM_METRICS_FILENAME, SYSTEM_METRICS_SHA256, load_system_metrics),
        (EMPIRICAL_BENCHMARK_FILENAME, EMPIRICAL_BENCHMARK_SHA256, load_empirical_benchmarks),
        (QUANT_COMPARISON_FILENAME, QUANT_COMPARISON_SHA256, load_quant_comparison),
        (MTP_ABLATION_FILENAME, MTP_ABLATION_SHA256, load_mtp_ablation),
    ):
        src = DEFAULT_SNAPSHOT_DIR / filename
        dst = tmp_path / filename
        shutil.copy2(src, dst)
        dst.write_text(dst.read_text(encoding="utf-8") + " ", encoding="utf-8")
        with pytest.raises(ValueError, match="SHA-256 mismatch"):
            verify_snapshot_sha256(dst, sha)
        with pytest.raises(ValueError, match="SHA-256 mismatch"):
            loader(tmp_path)


def test_primary_and_empirical_trials_are_separate_conditions(report: dict) -> None:
    prov = report["provenance"]
    assert prov["primary_system_performance"]["label"] == "primary_system_performance"
    assert prov["primary_system_performance"]["source_file"] == SYSTEM_METRICS_FILENAME
    assert prov["primary_system_performance"]["source_sha256"] == SYSTEM_METRICS_SHA256
    assert prov["empirical_benchmark_trials"]["source_sha256"] == EMPIRICAL_BENCHMARK_SHA256
    assert len(prov["primary_system_performance"]["verified_model_ids"]) == 4
    assert len(prov["primary_system_performance"]["unmatched_model_ids"]) == 3

    gemma_primary = next(m for m in report["pareto"]["models"] if m["model_id"] == "gemma4-e2b")
    assert gemma_primary["vram_peak_mib"] == 1510.0
    assert gemma_primary["prompt_eval_tok_s"] == 468.2

    emp = report["evidence_inventory"]["empirical_benchmark_trials"]
    assert emp["label"] == "empirical_benchmark_trials"
    assert emp["n_trials_per_model"] == 10
    gemma_emp = emp["models"]["gemma4-e2b"]
    assert gemma_emp["n_trials"] == 10
    assert gemma_emp["vram_mib"]["median"] == pytest.approx(2036.69, abs=0.01)
    assert gemma_emp["decode_tok_per_s"]["mean"] == pytest.approx(43.35, abs=0.05)
    assert gemma_emp["decode_tok_per_s"]["mean_ci95"][0] <= gemma_emp["decode_tok_per_s"]["mean"]
    assert gemma_emp["decode_tok_per_s"]["mean_ci95"][1] >= gemma_emp["decode_tok_per_s"]["mean"]
    # The second condition never overwrites the primary field.
    assert gemma_emp["vram_mib"]["median"] != gemma_primary["vram_peak_mib"]


# --- 2/3. Data-derived gates, scenarios and uncertainty --------------------


def test_wilson_and_propagated_reliability_avoid_certainty() -> None:
    schema = wilson_ci(30, 30)
    native = wilson_ci(18, 18)
    assert schema["point"] == 1.0
    assert schema["ci95_low"] < 1.0
    assert native["ci95_low"] < 1.0

    rel = parse_benchmark_reliability(load_all_snapshots()["benchmarks"])
    chain_schema = propagate_reliability(
        rel["benchmarks"]["bm-constraint-format"]["json_schema"], steps=3
    )
    chain_native = propagate_reliability(
        rel["benchmarks"]["bm-tool-calling"]["native_tool"], steps=3
    )
    assert chain_schema["ci95_low"] < 1.0
    assert chain_native["ci95_low"] < 1.0
    assert "2-8/18" in rel["benchmarks"]["bm-tool-calling"]["context_caveat"]
    assert "1.9k" in rel["benchmarks"]["bm-tool-calling"]["context_caveat"]


def test_architectures_have_structured_verdict_and_no_one_certainty(report: dict) -> None:
    archs = {a["architecture_id"]: a for a in report["architectures"]}
    for arch in archs.values():
        assert arch["verdict"] in {"GO", "CONDITIONAL", "NO-GO"}
    multi = archs["multi_agent_3_step"]
    # 1.0**3 must not be published as a compounded point estimate.
    assert "compounded_reliability_best" not in multi
    assert "compounded_reliability_best_point" not in multi
    assert multi["compounded_reliability_best_ci95"][0] < 1.0
    assert multi["compounded_reliability_json_object_ci95"][0] < 0.216
    assert multi["compounded_reliability_json_object_ci95"][1] > 0.216
    # Derived from models, not a hardcoded 4530.0.
    gemma_vram = next(
        m["vram_peak_mib"] for m in report["pareto"]["models"] if m["model_id"] == "gemma4-e2b"
    )
    assert multi["vram_required_mib"] == pytest.approx(3 * gemma_vram, abs=0.1)


def test_scenario_seven_is_go_and_gates_react_to_data_changes(report_basics: dict) -> None:
    base = _scenarios(report_basics)
    assert base["custom_ml_vs_n8n"]["verdict"] == "GO"
    assert base["custom_ml_vs_n8n"]["gate_checks"]["below_cheapest_cloud_breakeven"] is True
    assert base["varejosul_standard_saas"]["verdict"] == "NO-GO"
    assert base["air_gapped_lgpd_json"]["verdict"] == "GO"
    assert base["high_volume_batch_triage"]["verdict"] == "CONDITIONAL"
    assert base["multi_agent_3_step"]["verdict"] == "NO-GO"
    assert base["interactive_chatbot"]["verdict"] == "NO-GO"
    assert base["multi_specialist_vs_cascade"]["verdict"] == "CONDITIONAL"

    # Scenario 7: raise the cheapest-cloud break-even below the base volume.
    tco = copy.deepcopy(report_basics["tco"])
    tco["breakeven_m_tokens"]["gemini-2.5-flash-lite"]["breakeven_m_4h_ops"] = 10.0
    cheap_tco = {**report_basics, "tco": tco}
    assert _scenarios(cheap_tco)["custom_ml_vs_n8n"]["verdict"] == "CONDITIONAL"

    # Scenario 1: make cloud API costs exceed local edge -> GO.
    tco_cloud_high = copy.deepcopy(report_basics["tco"])
    for row in tco_cloud_high["deterministic_curve"]:
        row["cloud_apis_usd"] = {k: 100000.0 for k in row["cloud_apis_usd"]}
    assert (
        _scenarios({**report_basics, "tco": tco_cloud_high})["varejosul_standard_saas"]["verdict"]
        == "GO"
    )

    # Scenario 2: tightening the schema threshold changes GO -> NO-GO.
    strict = _scenarios(report_basics, policy={"airgap_min_schema_pass_rate": 1.01})
    assert strict["air_gapped_lgpd_json"]["verdict"] == "NO-GO"
    assert strict["air_gapped_lgpd_json"]["gate_checks"]["strict_schema_rate_ok"] is False

    # Scenario 3: low cloud costs all grid points -> NO-GO.
    tco_cloud_low = copy.deepcopy(report_basics["tco"])
    for row in tco_cloud_low["deterministic_curve"]:
        row["cloud_apis_usd"] = {k: 0.01 for k in row["cloud_apis_usd"]}
    assert (
        _scenarios({**report_basics, "tco": tco_cloud_low})["high_volume_batch_triage"]["verdict"]
        == "NO-GO"
    )

    # Scenario 4: drop threshold and shrink VRAM -> GO.
    pareto = copy.deepcopy(report_basics["pareto"])
    for row in pareto["models"]:
        if row["model_id"] == "gemma4-e2b":
            row["vram_peak_mib"] = 100.0
    s4_loose = _scenarios(
        {**report_basics, "pareto": pareto},
        policy={"multi_agent_min_chain_reliability": 0.1},
    )
    assert s4_loose["multi_agent_3_step"]["verdict"] == "GO"

    # Scenario 5: measured defensive suites and fast latency -> GO.
    capacity = copy.deepcopy(report_basics["capacity"])
    for row in capacity["models"]:
        if row["model_id"] == "gemma4-e2b":
            row["chatbot_5u_est_latency_s"] = 1.0
    benchmarks = copy.deepcopy(report_basics["bundle"]["benchmarks"])
    for b in benchmarks:
        if b["benchmark_id"].startswith("bm-defensive-"):
            b["evidence_status"] = "measured"
    assert (
        _scenarios({**report_basics, "capacity": capacity})["interactive_chatbot"]["verdict"]
        == "NO-GO"
    )
    s5_go = evaluate_scenarios(
        report_basics["pareto"],
        capacity,
        report_basics["tco"],
        report_basics["predict"],
        benchmarks,
        reliability=report_basics["reliability"],
    )
    assert {s["scenario_id"]: s for s in s5_go}["interactive_chatbot"]["verdict"] == "GO"

    # Scenario 6: removing the router-audit requirement flips CONDITIONAL -> GO.
    assert (
        _scenarios(report_basics, policy={"require_router_audit": False})[
            "multi_specialist_vs_cascade"
        ]["verdict"]
        == "GO"
    )
    # Making cascade exceed the safe ceiling flips it to NO-GO.
    pareto_big = copy.deepcopy(report_basics["pareto"])
    for row in pareto_big["models"]:
        if row["model_id"] == "qwen25-05b":
            row["vram_peak_mib"] = 4000.0
    assert (
        _scenarios({**report_basics, "pareto": pareto_big})["multi_specialist_vs_cascade"][
            "verdict"
        ]
        == "NO-GO"
    )


def test_scenarios_expose_ci_and_chatbot_method(report: dict) -> None:
    scenarios = {s["scenario_id"]: s for s in report["scenarios"]}
    s2 = scenarios["air_gapped_lgpd_json"]
    assert s2["key_metrics"]["schema_pass_ci95_low"] < 1.0
    assert s2["key_metrics"]["schema_successes"] == 30
    assert s2["key_metrics"]["schema_n"] == 30

    s4 = scenarios["multi_agent_3_step"]
    assert "compounded_json_object_p3_ci95" in s4["key_metrics"]
    assert s4["key_metrics"]["compounded_json_object_p3_ci95"][0] < 0.216
    assert "context" in s4["key_metrics"]["tool_calling_range_note"].lower()

    s5 = scenarios["interactive_chatbot"]
    assert s5["key_metrics"]["gemma_5u_est_latency_s_p95"] is None
    assert "deterministic" in s5["key_metrics"]["latency_sensitivity"]["method"].lower()
    assert "empirical_trials_condition_s" in s5["key_metrics"]["latency_sensitivity"]


# --- 4. ML, capacity, sweeps, oracle ---------------------------------------


def test_ml_capacity_sweeps_and_oracle_caveats(report: dict) -> None:
    ml = report["predictive_ml"]
    assert ml["n_models"] == 7
    assert ml["n_sweeps"] == 6
    assert "ctx_kv_mbit" in ml["constant_model_features"]
    assert "ctx_kv_mbit" not in ml["varying_model_features"]
    assert ml["vram_peak_mib_loo"]["ridge_oof"]["bootstrap_ci95"]["n_boot"] == 1000
    assert len(ml["vram_peak_mib_loo"]["ridge_oof"]["bootstrap_ci95"]["mae"]) == 2

    cap = report["capacity"]
    assert cap["kv_slope_provenance"]["label"] == "transferred_single_model_kv_slope_scenario"
    assert "scenario transfers" in cap["kv_slope_provenance"]["limitation"]
    assert cap["chatbot_sla_provenance"]["p95_available"] is False
    gemma = next(m for m in cap["models"] if m["model_id"] == "gemma4-e2b")
    assert gemma["chatbot_5u_est_latency_s_p95"] is None
    assert "deterministic approximation" in gemma["chatbot_5u_latency_method"]

    sweeps = report["evidence_inventory"]["sweep_sensitivity"]
    assert sweeps["total_sweep_rows"] == 21
    assert set(sweeps["rows_by_group"]) >= {"ctxkv2", "offload2", "concurrency", "kvquality"}
    assert sweeps["ctxkv2"]["n"] == 6
    assert sweeps["offload2"]["n"] == 4
    assert sweeps["concurrency"]["n"] == 3
    assert sweeps["concurrency"]["h4_8192_repeats"]["par1"]["n"] == 3
    assert sweeps["concurrency"]["h4_8192_repeats"]["par4"]["n"] == 3
    assert "single-model" in sweeps["ctxkv2"]["note"].lower()

    oracle = report["cascade_oracle_exploratory"]
    assert "RTX 3060 Ti" in oracle["host_limitation"]
    assert oracle["n_per_dataset"]["arc_challenge"] == 100
    arc = oracle["datasets"]["arc_challenge"]["acc"]
    assert arc["mcnemar_exact_p"] >= 0.28
    assert arc["ci95_clopper_pearson"]["oracle"]["lower"] < 52.0
    assert oracle["limitations"]
    assert "deployable router" in json.dumps(oracle["claims"])


# --- 5. TCO scenarios and derived utilization ------------------------------


def test_tco_utilization_is_derived_and_scenarios_are_explicit(report: dict) -> None:
    tco = report["tco"]
    assert tco["monte_carlo"]["utilization_basis"] == "demand_over_capacity"
    assert "no independent util draw" in tco["assumptions"]["utilization_rule"]
    # Utilization tracks volume/capacity consequence, not a free 10-80% draw.
    for row in tco["deterministic_curve"]:
        expected = min(1.0, (row["volume_m_tokens"] / row["edge_nodes"]) / 472.0)
        assert row["edge_utilization"] == pytest.approx(expected, abs=0.002)
    consequ = {r["volume_m_tokens"]: r for r in tco["volume_utilization_consequence"]}
    assert consequ[500.0]["required_utilization"] == pytest.approx(250.0 / 472.0, abs=0.002)

    rework = tco["quality_rework_scenario"]
    assert rework["available"] is True
    assert rework["json_object_unconstrained"]["failures"] == 12
    assert rework["json_object_unconstrained"]["n"] == 30
    assert rework["json_object_unconstrained"]["failure_rate"] == pytest.approx(0.4)
    expected = 15000 * 0.4 * rework["human_rework_usd_per_ticket"]
    assert rework["json_object_unconstrained"]["estimated_monthly_rework_usd"] == pytest.approx(
        expected, abs=0.1
    )
    assert rework["json_schema_strict"]["estimated_monthly_rework_usd"] == 0.0
    assert rework["json_schema_strict"]["estimated_monthly_rework_usd_ci95"][1] > 0.0

    discounts = tco["cloud_discount_scenarios"]
    assert discounts["gemini-2.5-flash-lite"]["batch_discount_pct"] == 50.0
    assert discounts["gemini-2.5-flash-lite"]["batch_zdr_allowed"] is False
    assert (
        discounts["gemini-2.5-flash-lite"]["batch_blended_usd_per_1m"]
        < discounts["gemini-2.5-flash-lite"]["baseline_blended_usd_per_1m"]
    )
    assert (
        discounts["gemini-2.5-flash-lite"]["cache_100pct_input_blended_usd_per_1m"]
        < discounts["gemini-2.5-flash-lite"]["baseline_blended_usd_per_1m"]
    )

    be = tco["breakeven_m_tokens"]
    assert be["gpt-4o-mini"]["scope"] == "single_node_closed_form"
    assert be["gpt-4o-mini"]["exceeds_single_node_ceiling"] is True
    assert (
        be["gpt-4o-mini"]["multi_node_estimate_scope"] == "scenario_extrapolation_not_benchmarked"
    )
    assert be["gpt-4o-mini"]["multi_node_estimate_4h_ops_m"] is not None
    assert tco["cascade_sensitivity"]
    assert {r["local_share"] for r in tco["cascade_sensitivity"]} == {0.5, 0.8, 0.9, 0.95}
    assert tco["assumptions"]["tariff_scenario"]["as_of_date"] == "2026-12-30"


# --- 6. Web export and simulator parity ------------------------------------


def test_web_export_contains_evidence_and_provenance(report: dict, web_data: dict) -> None:
    for key in (
        "system_metrics_sha256",
        "empirical_benchmark_sha256",
        "cascade_oracle_sha256",
        "telemetry_conditions",
    ):
        assert key in web_data["provenance"]
    assert web_data["evidence_inventory"]["models_measured"] == 7
    assert web_data["evidence_inventory"]["sweeps_measured"] == 21
    assert len(web_data["evidence_inventory"]["benchmarks"]) == 10
    assert web_data["evidence_inventory"]["empirical_benchmark_trials"]["n_trials_per_model"] == 10
    assert web_data["evidence_inventory"]["sweep_sensitivity"]["total_sweep_rows"] == 21
    assert (
        web_data["reliability"]["benchmarks"]["bm-constraint-format"]["json_schema"]["ci95_low"]
        < 1.0
    )
    assert web_data["cascade_oracle_exploratory"]["host"] == "local-rtx3060ti-8gib"
    assert web_data["limitations"]
    # TCO curve now carries node counts, Claude Haiku and cascade.
    curve500 = next(r for r in web_data["tco_curve"] if r["volume_m_tokens"] == 500.0)
    assert curve500["edge_nodes"] == 2
    assert "claude_haiku_55_usd" in curve500
    assert "cascade_2tier_4h_usd" in curve500
    # Simulator assumptions mirror report/tariffs rather than TS constants.
    assumptions = web_data["simulator_assumptions"]
    assert assumptions["daemon_ceiling_m_tokens"] == 330.4
    assert (
        assumptions["capex_usd"]
        == report["tco"]["assumptions"]["tariff_inputs"]["edge_hardware"]["capex_usd"]
    )
    assert assumptions["cloud_raw_usd_per_1m"]["gemini-2.5-flash-lite"]["input_usd_per_1m"] == 0.10


def _run_simulator(inputs: list[dict]) -> list[dict]:
    sucrase = REPO / "web" / "node_modules" / ".bin" / "sucrase-node"
    if not sucrase.exists():
        pytest.skip("sucrase-node not installed; simulator execution parity skipped")
    import subprocess
    import tempfile

    ts_path = REPO / "web" / "src" / "lib" / "slmDecision.ts"
    lines = [
        f"import {{ evaluateSlmDecision }} from {json.dumps(str(ts_path))}",
        f"const inputs = {json.dumps(inputs)}",
        "console.log(JSON.stringify(inputs.map((i) => evaluateSlmDecision(i))))",
    ]
    with tempfile.TemporaryDirectory() as tmp:
        script = Path(tmp) / "parity.ts"
        script.write_text("\n".join(lines), encoding="utf-8")
        proc = subprocess.run(
            [str(sucrase), str(script)],
            cwd=REPO / "web",
            capture_output=True,
            text=True,
            check=True,
        )
    return json.loads(proc.stdout.strip().splitlines()[-1])


def test_web_simulator_decision_rules_and_tco_parity(report: dict) -> None:
    inputs = [
        {"volumeMTokens": 21.75, "concurrentUsers": 1, "opsHoursPerMonth": 4, "airGapLgpd": False},
        {"volumeMTokens": 500, "concurrentUsers": 1, "opsHoursPerMonth": 4, "airGapLgpd": False},
        {"volumeMTokens": 30, "concurrentUsers": 1, "opsHoursPerMonth": 4, "airGapLgpd": True},
        {"volumeMTokens": 500, "concurrentUsers": 1, "opsHoursPerMonth": 4, "airGapLgpd": True},
        {"volumeMTokens": 21.75, "concurrentUsers": 5, "opsHoursPerMonth": 4, "airGapLgpd": False},
        {"volumeMTokens": 120, "concurrentUsers": 1, "opsHoursPerMonth": 4, "airGapLgpd": False},
    ]
    results = _run_simulator(inputs)
    by_volume = {r["volume_m_tokens"]: r for r in report["tco"]["deterministic_curve"]}

    r21, r500, r_air, r_air500, r_chat, r120 = results
    assert r21["verdict"] == "NO-GO"
    assert r21["recommendedArchitecture"] == "n8n + Cloud API"
    assert r21["localMonthlyUsd"] == pytest.approx(by_volume[21.75]["local_edge_4h_usd"], abs=0.01)
    assert r21["cascadeMonthlyUsd"] == pytest.approx(
        by_volume[21.75]["cascade_2tier_4h_usd"], abs=0.01
    )
    assert r21["cascadeNodes"] == 1
    assert r21["deltaVsGeminiUsd"] == pytest.approx(
        r21["localMonthlyUsd"] - r21["geminiMonthlyUsd"], abs=0.01
    )
    assert r21["batchServiceTimeS"] == pytest.approx(7.96, abs=0.01)
    assert "no p95" in r21["latencyMethod"]

    # Above 330.4M without air-gap: cloud is cheaper than multi-node/cascade -> NO-GO cloud.
    assert r500["verdict"] == "NO-GO"
    assert r500["recommendedArchitecture"] == "n8n + Cloud API"
    assert r500["edgeNodes"] == 2
    assert r500["localMonthlyUsd"] == pytest.approx(by_volume[500.0]["local_edge_4h_usd"], abs=0.01)
    assert r500["cascadeMonthlyUsd"] == pytest.approx(
        by_volume[500.0]["cascade_2tier_4h_usd"], abs=0.01
    )

    # Air-gap under ceiling is GO; above ceiling is CONDITIONAL multi-node.
    assert r_air["verdict"] == "GO"
    assert r_air["recommendedArchitecture"] == "Local Edge SLM"
    assert r_air500["verdict"] == "CONDITIONAL"
    assert r_air500["bindingConstraint"] == "capacity_airgap"
    assert r_air500["edgeNodes"] == 2

    # 5 concurrent users always hits the chatbot cliff.
    assert r_chat["verdict"] == "NO-GO"
    assert r_chat["recommendedArchitecture"] == "No-Go Chatbot"
    assert r_chat["bindingConstraint"] == "concurrency"
    assert r_chat["interactiveLatencyS"] == pytest.approx(7.96 * 5, abs=0.1)

    # economics_mid regression: at 120M local edge is more expensive than
    # Gemini, so the simulator must not recommend local/cascade.
    assert r120["localMonthlyUsd"] > r120["geminiMonthlyUsd"]
    assert r120["recommendedArchitecture"] == "n8n + Cloud API"
    assert r120["verdict"] == "NO-GO"
