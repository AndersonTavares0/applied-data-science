"""Contract tests verifying parity between Project 09 report and web export artifacts.

No network or database access is required. These tests ensure `web/src/data/p09.json`
stays strictly synchronized with `projects/09-slm-viability/reports/slm_viability.json`.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
REPORT_PATH = REPO / "projects" / "09-slm-viability" / "reports" / "slm_viability.json"
WEB_DATA_PATH = REPO / "web" / "src" / "data" / "p09.json"


@pytest.fixture(scope="module")
def report() -> dict:
    assert REPORT_PATH.exists(), f"missing report artifact: {REPORT_PATH}"
    return json.loads(REPORT_PATH.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def web_data() -> dict:
    assert WEB_DATA_PATH.exists(), f"missing web data export: {WEB_DATA_PATH}"
    return json.loads(WEB_DATA_PATH.read_text(encoding="utf-8"))


def test_p09_provenance_parity(report: dict, web_data: dict) -> None:
    prov = report["provenance"]
    for key in (
        "upstream_repo",
        "upstream_license",
        "upstream_commit",
        "research_data_sha256",
        "tariffs_as_of_date",
        "primary_hardware",
    ):
        assert web_data["provenance"][key] == prov[key]


def test_p09_pareto_and_models_parity(report: dict, web_data: dict) -> None:
    pareto = report["pareto"]
    assert web_data["safe_ceiling_mib"] == int(pareto["safe_ceiling_mib"])
    assert web_data["knee_model_id"] == pareto["knee_model_id"]
    assert len(web_data["models"]) == len(pareto["models"]) == 7

    model_keys = (
        "model_id",
        "name",
        "parameters_b",
        "quantization",
        "vram_peak_mib",
        "vram_headroom_mib",
        "generation_tok_s",
        "effective_pt_words_s",
        "pt_br_fertility",
        "pt_br_token_tax_pct",
        "ttft_ms",
        "composite_quality",
        "is_within_safe_ceiling",
        "is_pareto_optimal",
        "pareto_rank",
    )
    for exported, source in zip(web_data["models"], pareto["models"], strict=True):
        for key in model_keys:
            assert exported[key] == source[key]


def test_p09_varejosul_ops_and_tco_curve_parity(report: dict, web_data: dict) -> None:
    tco = report["tco"]
    vs = tco["varejosul_ops_21_75m"]
    knee_id = report["pareto"]["knee_model_id"]
    knee_cap = next(m for m in report["capacity"]["models"] if m["model_id"] == knee_id)

    ops = web_data["varejosul_ops"]
    assert ops["tickets_per_month"] == report["capacity"]["workload"]["tickets_per_month"]
    assert ops["volume_m_tokens"] == vs["volume_m_tokens"]
    assert ops["local_edge_0h_usd"] == vs["local_edge_0h_usd"]
    assert ops["local_edge_4h_usd"] == vs["local_edge_4h_usd"]
    assert ops["cascade_2tier_4h_usd"] == vs["cascade_2tier_4h_usd"]
    assert ops["gemini_flash_lite_usd"] == vs["cloud_apis_usd"]["gemini-2.5-flash-lite"]
    assert ops["claude_haiku_55_usd"] == vs["cloud_apis_usd"]["claude-haiku-5-5"]
    assert ops["gpt_4o_mini_usd"] == vs["cloud_apis_usd"]["gpt-4o-mini"]
    assert ops["gpt_54_mini_usd"] == vs["cloud_apis_usd"]["gpt-5.4-mini"]
    assert ops["daemon_ceiling_m_tokens"] == knee_cap["monthly_tokens_m_daemon_70pct"]
    assert ops["business_ceiling_m_tokens"] == knee_cap["monthly_tokens_m_business_70pct"]

    mc_by_vol = {r["volume_m_tokens"]: r for r in tco["monte_carlo"]["by_volume"]}
    det = tco["deterministic_curve"]
    assert len(web_data["tco_curve"]) == len(det)
    for exported, source in zip(web_data["tco_curve"], det, strict=True):
        vol = source["volume_m_tokens"]
        mc_row = mc_by_vol[vol]
        assert exported["volume_m_tokens"] == vol
        assert exported["local_edge_0h_usd"] == source["local_edge_0h_usd"]
        assert exported["local_edge_4h_usd"] == source["local_edge_4h_usd"]
        assert exported["local_mc_p10_usd"] == mc_row["local_edge_p10_usd"]
        assert exported["local_mc_p50_usd"] == mc_row["local_edge_p50_usd"]
        assert exported["local_mc_p90_usd"] == mc_row["local_edge_p90_usd"]
        cloud = source["cloud_apis_usd"]
        assert exported["gemini_flash_lite_usd"] == cloud["gemini-2.5-flash-lite"]
        assert exported["claude_haiku_55_usd"] == cloud["claude-haiku-5-5"]
        assert exported["gpt_4o_mini_usd"] == cloud["gpt-4o-mini"]
        assert exported["gpt_54_mini_usd"] == cloud["gpt-5.4-mini"]
        assert exported["cascade_2tier_4h_usd"] == source["cascade_2tier_4h_usd"]


def test_p09_breakeven_monte_carlo_and_ml_parity(report: dict, web_data: dict) -> None:
    be = report["tco"]["breakeven_m_tokens"]
    assert web_data["breakeven_m_tokens"] == {
        "gemini_0h": be["gemini-2.5-flash-lite"]["breakeven_m_0h_ops"],
        "gemini_4h": be["gemini-2.5-flash-lite"]["breakeven_m_4h_ops"],
        "claude_0h": be["claude-haiku-5-5"]["breakeven_m_0h_ops"],
        "claude_4h": be["claude-haiku-5-5"]["breakeven_m_4h_ops"],
        "gpt4o_mini_0h": be["gpt-4o-mini"]["breakeven_m_0h_ops"],
        "gpt4o_mini_4h": be["gpt-4o-mini"]["breakeven_m_4h_ops"],
        "gpt54_mini_0h": be["gpt-5.4-mini"]["breakeven_m_0h_ops"],
        "gpt54_mini_4h": be["gpt-5.4-mini"]["breakeven_m_4h_ops"],
    }

    mc = report["tco"]["monte_carlo"]
    mc_q = mc["local_edge_overall_quantiles_usd"]
    mc_cp = mc["p_edge_wins_checkpoints"]
    assert web_data["monte_carlo"] == {
        "n_simulations": mc["n_simulations"],
        "seed": mc["seed"],
        "p10_usd": mc_q["p10"],
        "p50_usd": mc_q["p50"],
        "p90_usd": mc_q["p90"],
        "p_edge_wins_21_75m_gemini": mc_cp["21.75"]["gemini-2.5-flash-lite"],
        "p_edge_wins_21_75m_gpt4o_mini": mc_cp["21.75"]["gpt-4o-mini"],
        "p_edge_wins_100m_gpt4o_mini": mc_cp["100.0"]["gpt-4o-mini"],
        "p_edge_wins_250m_gpt4o_mini": mc_cp["250.0"]["gpt-4o-mini"],
        "p_edge_wins_100m_gpt54_mini": mc_cp["100.0"]["gpt-5.4-mini"],
        "p_edge_wins_250m_gpt54_mini": mc_cp["250.0"]["gpt-5.4-mini"],
        "utilization_basis": mc.get("utilization_basis"),
    }

    ml = report["predictive_ml"]
    vram = ml["vram_peak_mib_loo"]
    vram_logo = ml["vram_peak_mib_logo"]
    decode = ml["generation_tok_s_log_loo"]
    decode_logo = ml["generation_tok_s_log_logo"]
    expected_ml = {
        "vram_r2": vram["ridge_oof"]["r2"],
        "vram_mae_mib": round(vram["ridge_oof"]["mae"], 2),
        "vram_logo_r2": vram_logo["ridge_oof"]["r2"],
        "vram_logo_mae_mib": round(vram_logo["ridge_oof"]["mae"], 2),
        "vram_delta_oom_mib": ml["recommended_delta_oom_mib"],
        "vram_delta_oom_q95_mib": vram["delta_oom_mib_q95"],
        "decode_r2": decode["ridge_oof"]["r2"],
        "decode_mae_tok_s": round(decode["ridge_oof"]["mae"], 2),
        "decode_logo_r2": decode_logo["ridge_oof"]["r2"],
        "decode_logo_mae_tok_s": round(decode_logo["ridge_oof"]["mae"], 2),
        "n_models": vram["n_samples"],
    }
    for key, value in expected_ml.items():
        assert web_data["predictive_ml"][key] == value
    assert web_data["predictive_ml"]["constant_model_features"] == ml["constant_model_features"]
    assert web_data["predictive_ml"]["n_sweeps"] == ml["n_sweeps"]


def test_p09_architectures_and_scenarios_parity(report: dict, web_data: dict) -> None:
    assert web_data["architectures"] == report["architectures"]
    assert web_data["scenarios"] == report["scenarios"]
    assert len(web_data["architectures"]) == 5
    assert len(web_data["scenarios"]) == 7


def _load_analyze_module():
    import importlib.util

    script = REPO / "projects" / "09-slm-viability" / "scripts" / "analyze.py"
    spec = importlib.util.spec_from_file_location("slm_analyze_script", script)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_committed_report_matches_fresh_build(report: dict) -> None:
    module = _load_analyze_module()
    assert module.build_report() == report


def test_analyze_check_flag_accepts_committed_report() -> None:
    module = _load_analyze_module()
    assert module.main(["--check"]) == 0


def test_analyze_check_rejects_drift_without_overwriting(tmp_path: Path) -> None:
    module = _load_analyze_module()
    output = tmp_path / REPORT_PATH.name
    output.write_text("{}\n", encoding="utf-8")
    assert module.main(["--check", "--output", str(output)]) == 1
    assert output.read_text(encoding="utf-8") == "{}\n"
