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
    assert verdicts["custom_ml_vs_n8n"] == "CONDITIONAL"
