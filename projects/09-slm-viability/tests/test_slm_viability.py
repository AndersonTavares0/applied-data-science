"""Offline unit tests for ingestion, SHA-256 verification, Pareto, capacity, and decisions."""

from __future__ import annotations

import shutil
from pathlib import Path

import pytest
from slm_viability.capacity import (
    compute_kv_concurrency_ceiling,
    compute_mg1_queue_wait_s,
    compute_service_time_s,
    evaluate_capacity,
)
from slm_viability.decision import evaluate_architectures, evaluate_scenarios
from slm_viability.ingest import (
    CASCADE_ORACLE_SHA256,
    DEFAULT_SNAPSHOT_DIR,
    RESEARCH_DATA_FILENAME,
    RESEARCH_DATA_SHA256,
    load_all_snapshots,
    load_research_data,
    to_raw_tables,
    verify_snapshot_sha256,
)
from slm_viability.pareto import compute_pareto_frontier, dominates
from slm_viability.predict import run_predictive_cv
from slm_viability.tco import run_tco_analysis


def test_sha256_verification_passes_on_pinned_snapshots() -> None:
    bundle = load_all_snapshots()
    assert bundle["provenance"]["research_data_sha256"] == RESEARCH_DATA_SHA256
    assert bundle["provenance"]["cascade_oracle_sha256"] == CASCADE_ORACLE_SHA256
    assert len(bundle["models"]) == 7
    assert len(bundle["benchmarks"]) == 10
    assert len(bundle["sweeps"]) == 21


def test_sha256_verification_raises_on_tampered_file(tmp_path: Path) -> None:
    src = DEFAULT_SNAPSHOT_DIR / RESEARCH_DATA_FILENAME
    dst = tmp_path / RESEARCH_DATA_FILENAME
    shutil.copy2(src, dst)
    dst.write_text(dst.read_text(encoding="utf-8") + " ", encoding="utf-8")

    with pytest.raises(ValueError, match="SHA-256 mismatch"):
        verify_snapshot_sha256(dst, RESEARCH_DATA_SHA256)

    with pytest.raises(ValueError, match="SHA-256 mismatch"):
        load_research_data(tmp_path, verify_sha256=True)


def test_benchmarks_preserve_evidence_status_separation() -> None:
    bundle = load_all_snapshots()
    by_id = {b["benchmark_id"]: b["evidence_status"] for b in bundle["benchmarks"]}
    assert by_id["bm-constraint-format"] == "measured"
    assert by_id["bm-tool-calling"] == "measured"
    assert by_id["bm-concurrency-slots"] == "partial"
    assert by_id["bm-hotpotqa-pilot"] == "partial"
    assert by_id["bm-defensive-cwe"] == "ready"
    assert by_id["bm-defensive-cve"] == "ready"
    assert by_id["bm-defensive-chatbot"] == "ready"


def test_to_raw_tables_returns_strict_text_only_values() -> None:
    tables = to_raw_tables()
    assert set(tables.keys()) == {
        "slm_models",
        "slm_benchmarks",
        "slm_sweeps",
        "slm_cost_tariffs",
    }
    for rows in tables.values():
        assert len(rows) > 0
        for row in rows:
            for val in row.values():
                assert isinstance(val, str)


def test_pareto_dominance_and_pt_br_fertility_tax() -> None:
    bundle = load_all_snapshots()
    pareto = compute_pareto_frontier(bundle["models"])
    by_id = {m["model_id"]: m for m in pareto["models"]}

    # Gemma-4:E2B (MTP) strictly dominates Gemma-4:E2B (Base) on speed and VRAM headroom
    # with identical composite quality.
    assert dominates(by_id["gemma4-e2b"], by_id["gemma4-base"])
    assert by_id["gemma4-e2b"]["is_pareto_optimal"] is True
    assert by_id["gemma4-base"]["is_pareto_optimal"] is False

    # pt-BR fertility tax: Gemma-4 (1.35 / 1.10 - 1) = 22.73%, SmolLM2 (2.33 / 1.10 - 1) = 111.82%.
    assert by_id["gemma4-e2b"]["pt_br_token_tax_pct"] == pytest.approx(22.73, abs=0.05)
    assert by_id["smollm2-17b"]["pt_br_token_tax_pct"] == pytest.approx(111.82, abs=0.05)
    assert by_id["gemma4-e2b"]["effective_pt_words_s"] == pytest.approx(46.3 / 1.35, abs=0.05)
    assert pareto["knee_model_id"] in pareto["frontier_model_ids"]


def test_capacity_kv_slots_and_mg1_queue() -> None:
    svc = compute_service_time_s(468.2, 46.3, input_tokens=1200, output_tokens=250)
    assert svc["service_time_s"] == pytest.approx(1200 / 468.2 + 250 / 46.3, abs=1e-3)

    kv_f16 = compute_kv_concurrency_ceiling(1452.0, context_length=4096, kv_precision="f16")
    kv_q8 = compute_kv_concurrency_ceiling(1452.0, context_length=4096, kv_precision="q8_0")
    # q8_0 uses 60.3 vs 113.0 KiB/tok -> almost 2x more concurrent slots.
    assert kv_q8["max_concurrent_slots"] > kv_f16["max_concurrent_slots"]

    q = compute_mg1_queue_wait_s(svc["service_time_s"], rho=0.70, cv_squared=0.25)
    assert q["mg1_queue_wait_s"] > 0
    assert q["mm1_total_latency_s"] > q["mg1_total_latency_s"] > svc["service_time_s"]


def test_architectures_and_seven_scenario_rubric() -> None:
    bundle = load_all_snapshots()
    pareto = compute_pareto_frontier(bundle["models"])
    capacity = evaluate_capacity(bundle["models"], bundle["tariffs"])
    tco = run_tco_analysis(bundle["tariffs"], n_simulations=1000, seed=42)
    predict = run_predictive_cv(bundle["models"], bundle["sweeps"])

    archs = evaluate_architectures(bundle["models"], bundle["benchmarks"])
    assert len(archs) == 5
    arch_by_id = {a["architecture_id"]: a for a in archs}
    assert arch_by_id["multi_agent_3_step"]["fits_4gb_safe_ceiling"] is False
    assert arch_by_id["multi_agent_3_step"]["compounded_reliability_json_object"] == pytest.approx(
        0.6**3, abs=1e-4
    )
    assert arch_by_id["two_tier_cascade"]["fits_4gb_safe_ceiling"] is True

    scenarios = evaluate_scenarios(pareto, capacity, tco, predict, bundle["benchmarks"])
    assert len(scenarios) == 7
    verdicts = {s["scenario_id"]: s["verdict"] for s in scenarios}
    assert verdicts["varejosul_standard_saas"] == "NO-GO"
    assert verdicts["air_gapped_lgpd_json"] == "GO"
    assert verdicts["multi_agent_3_step"] == "NO-GO"
    assert verdicts["interactive_chatbot"] == "NO-GO"
    assert verdicts["high_volume_batch_triage"] == "CONDITIONAL"
    assert verdicts["multi_specialist_vs_cascade"] == "CONDITIONAL"
    assert verdicts["custom_ml_vs_n8n"] == "GO"


def test_raw_tables_match_dbt_contracts_exactly() -> None:
    from slm_viability.ingest import (
        RAW_SLM_BENCHMARKS_COLUMNS,
        RAW_SLM_COST_TARIFFS_COLUMNS,
        RAW_SLM_MODELS_COLUMNS,
        RAW_SLM_SWEEPS_COLUMNS,
    )
    from slm_viability.load import to_frames

    tables = to_raw_tables()
    contracts = {
        "slm_models": RAW_SLM_MODELS_COLUMNS,
        "slm_benchmarks": RAW_SLM_BENCHMARKS_COLUMNS,
        "slm_sweeps": RAW_SLM_SWEEPS_COLUMNS,
        "slm_cost_tariffs": RAW_SLM_COST_TARIFFS_COLUMNS,
    }
    for table, columns in contracts.items():
        rows = tables[table]
        assert rows
        for row in rows:
            assert tuple(row.keys()) == columns
            assert all(isinstance(value, str) for value in row.values())

    # Raw rows carry the pinned researchData digest so the dbt provenance
    # singular tests can validate every hardware-evidence table.
    assert all(r["provenance_sha256"] == RESEARCH_DATA_SHA256 for r in tables["slm_models"])
    assert all(r["provenance_sha256"] == RESEARCH_DATA_SHA256 for r in tables["slm_benchmarks"])
    assert all(r["provenance_sha256"] == RESEARCH_DATA_SHA256 for r in tables["slm_sweeps"])

    sweeps = {r["sweep_row_key"]: r for r in tables["slm_sweeps"]}
    assert len(sweeps) == 21
    assert sweeps["ctxkv2__gpu-lab-ctxkv-probe-ctx2048-kvf16"]["ctx_tokens"] == "2048"
    assert all(r["has_error"] == "false" for r in tables["slm_sweeps"])

    tariffs = {r["tariff_id"]: r for r in tables["slm_cost_tariffs"]}
    assert len(tariffs) == 8
    assert tariffs["cloud_api__gemini-2.5-flash-lite"]["deployment_mode"] == "cloud_api"
    assert tariffs["cloud_api__gemini-2.5-flash-lite"]["supports_zdr_batch"] == "false"
    edge = tariffs["edge_hardware__gtx1050ti_4gib"]
    assert edge["deployment_mode"] == "edge_local"
    assert edge["hardware_capex_usd"] == "270.0"
    assert edge["amortization_months"] == "36"
    assert edge["kwh_usd"] == "0.19"

    frames = to_frames()
    assert set(frames) == set(tables)
    for table, frame in frames.items():
        assert list(frame.columns) == list(contracts[table])
        assert len(frame) == len(tables[table])


def test_raw_tables_satisfy_dbt_singular_test_predicates() -> None:
    """Offline mirror of the dbt singular tests on the real raw rows."""
    import re

    tables = to_raw_tables()
    sha_re = re.compile(r"^[0-9a-f]{64}$")

    for table in ("slm_models", "slm_benchmarks", "slm_sweeps"):
        for row in tables[table]:
            assert sha_re.match(row["provenance_sha256"])

    for row in tables["slm_models"]:
        assert row["evidence_status"] == "measured"
        assert float(row["vram_peak_mib"]) > 0
        assert float(row["vram_peak_mib"]) <= 4096
        assert float(row["generation_tok_s"]) > 0
        assert float(row["prompt_eval_tok_s"]) > 0
        assert float(row["ttft_ms"]) > 0

    for row in tables["slm_sweeps"]:
        if row["has_error"] == "false":
            assert 0 < float(row["peak_vram_mib"]) <= 4096


def test_scenario_three_models_500m_as_two_nodes() -> None:
    bundle = load_all_snapshots()
    capacity = evaluate_capacity(bundle["models"], bundle["tariffs"])
    gemma = next(m for m in capacity["models"] if m["model_id"] == "gemma4-e2b")
    assert gemma["monthly_tokens_m_daemon_70pct"] == pytest.approx(330.4, abs=0.05)

    pareto = compute_pareto_frontier(bundle["models"])
    tco = run_tco_analysis(
        bundle["tariffs"],
        daemon_ceiling_m=gemma["monthly_tokens_m_daemon_70pct"],
        n_simulations=1000,
        seed=42,
    )
    row_500 = next(r for r in tco["deterministic_curve"] if r["volume_m_tokens"] == 500.0)
    assert row_500["edge_nodes"] == 2
    assert row_500["cascade_nodes"] == 2

    predict = run_predictive_cv(bundle["models"], bundle["sweeps"])
    scenarios = evaluate_scenarios(pareto, capacity, tco, predict, bundle["benchmarks"])
    scenario3 = next(s for s in scenarios if s["scenario_id"] == "high_volume_batch_triage")
    assert scenario3["key_metrics"]["edge_nodes_at_500m"] == 2
    assert scenario3["key_metrics"]["breakeven_gpt4o_exceeds_single_node"] is True


def test_decision_uses_capacity_kv_slope_f16_constant(monkeypatch: pytest.MonkeyPatch) -> None:
    from slm_viability import capacity, decision

    assert decision.KV_SLOPE_F16_KIB_PER_TOK is capacity.KV_SLOPE_F16_KIB_PER_TOK

    bundle = load_all_snapshots()
    base_archs = {
        a["architecture_id"]: a
        for a in evaluate_architectures(bundle["models"], bundle["benchmarks"])
    }
    monkeypatch.setattr(decision, "KV_SLOPE_F16_KIB_PER_TOK", 200.0)
    bumped_archs = {
        a["architecture_id"]: a
        for a in evaluate_architectures(bundle["models"], bundle["benchmarks"])
    }
    expected_delta_mib = 5 * 4096 * (200.0 - capacity.KV_SLOPE_F16_KIB_PER_TOK) / 1024.0
    assert (
        bumped_archs["open_chatbot"]["vram_required_mib"]
        - base_archs["open_chatbot"]["vram_required_mib"]
    ) == pytest.approx(expected_delta_mib, abs=0.1)
