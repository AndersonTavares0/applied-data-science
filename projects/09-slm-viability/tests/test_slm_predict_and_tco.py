"""Offline unit tests for TCO, Monte Carlo determinism, leakage guards, and LOO-CV."""

from __future__ import annotations

import pytest
from slm_viability.ingest import load_all_snapshots
from slm_viability.predict import (
    ALLOWED_STATIC_FEATURES,
    FORBIDDEN_TELEMETRY_COLUMNS,
    run_predictive_cv,
    validate_static_features,
)
from slm_viability.tco import (
    VOLUME_GRID_M,
    blended_api_usd_per_1m,
    compute_breakeven_m,
    run_tco_analysis,
)


def test_blended_api_pricing_and_breakeven_math() -> None:
    # VarejoSul split: 1200/1450 input, 250/1450 output.
    rate = blended_api_usd_per_1m(0.10, 0.40)
    expected = (1200 / 1450) * 0.10 + (250 / 1450) * 0.40
    assert rate == pytest.approx(expected, rel=1e-6)

    # Break-even M* = fixed / (api_rate - marginal).
    assert compute_breakeven_m(80.0, 0.20, marginal_edge_usd_per_1m=0.04) == pytest.approx(500.0)
    assert compute_breakeven_m(80.0, 0.02, marginal_edge_usd_per_1m=0.04) is None


def test_tco_monte_carlo_is_deterministic_with_seed_42() -> None:
    bundle = load_all_snapshots()
    run_a = run_tco_analysis(bundle["tariffs"], n_simulations=10_000, seed=42)
    run_b = run_tco_analysis(bundle["tariffs"], n_simulations=10_000, seed=42)

    assert run_a["monte_carlo"] == run_b["monte_carlo"]
    assert len(run_a["deterministic_curve"]) == len(VOLUME_GRID_M)

    # Burdened 4 h/mo ops must strictly exceed 0 h/mo ops at every volume.
    for row in run_a["deterministic_curve"]:
        assert row["local_edge_4h_usd"] > row["local_edge_0h_usd"]
        assert row["cascade_2tier_4h_usd"] > row["cascade_2tier_0h_usd"]

    # Checkpoints 21.75M, 100M, 250M exist and edge win probability increases with volume.
    cp = run_a["monte_carlo"]["p_edge_wins_checkpoints"]
    assert set(cp.keys()) == {"21.75", "100.0", "250.0"}
    assert cp["21.75"]["gemini-2.5-flash-lite"] <= cp["100.0"]["gemini-2.5-flash-lite"]
    assert cp["100.0"]["gemini-2.5-flash-lite"] <= cp["250.0"]["gemini-2.5-flash-lite"]

    # Quantiles must be monotonically ordered: p10 <= p50 <= p90.
    for row in run_a["monte_carlo"]["by_volume"]:
        assert row["local_edge_p10_usd"] <= row["local_edge_p50_usd"] <= row["local_edge_p90_usd"]


def test_leakage_guard_blocks_all_post_run_telemetry() -> None:
    # All allowed static features pass cleanly.
    validate_static_features(sorted(ALLOWED_STATIC_FEATURES))

    # Every single forbidden telemetry column must raise ValueError.
    for col in FORBIDDEN_TELEMETRY_COLUMNS:
        with pytest.raises(ValueError, match="Leakage guard triggered"):
            validate_static_features(["parameters_b", col])

    # Unknown columns outside the allow-list are also blocked.
    with pytest.raises(ValueError, match="not in ALLOWED_STATIC_FEATURES"):
        validate_static_features(["parameters_b", "mystery_feature"])


def test_predictive_loo_cv_beats_naive_baseline_and_reports_caveat() -> None:
    bundle = load_all_snapshots()
    res = run_predictive_cv(bundle["models"], bundle["sweeps"])

    assert res["vram_peak_mib_loo"]["n_samples"] == 7
    assert res["generation_tok_s_log_loo"]["n_samples"] == 7
    assert res["ctxkv2_sweep_vram_loo"]["n_samples"] == 6

    # Ridge on static features should beat naive mean RMSE on both VRAM tasks and log-throughput.
    assert (
        res["vram_peak_mib_loo"]["ridge_oof"]["rmse"]
        < res["vram_peak_mib_loo"]["naive_mean_oof"]["rmse"]
    )
    assert (
        res["generation_tok_s_log_loo"]["ridge_oof"]["rmse"]
        < res["generation_tok_s_log_loo"]["naive_mean_oof"]["rmse"]
    )
    assert (
        res["ctxkv2_sweep_vram_loo"]["ridge_oof"]["rmse"]
        < res["ctxkv2_sweep_vram_loo"]["naive_mean_oof"]["rmse"]
    )
    assert res["recommended_delta_oom_mib"] >= 0.0
    assert "small-sample" in res["small_sample_caveat"].lower()


def test_multi_node_scaling_boundary_at_330_4m() -> None:
    from slm_viability.tco import local_edge_monthly_usd

    bundle = load_all_snapshots()
    tariffs = bundle["tariffs"]
    one_node = local_edge_monthly_usd(330.4, tariffs, ops_hours_per_month=4.0)
    two_nodes = local_edge_monthly_usd(330.41, tariffs, ops_hours_per_month=4.0)
    five_hundred = local_edge_monthly_usd(500.0, tariffs, ops_hours_per_month=4.0)

    assert one_node["nodes"] == 1
    assert two_nodes["nodes"] == 2
    assert five_hundred["nodes"] == 2
    assert five_hundred["capex_monthly_usd"] == pytest.approx(2 * 7.5, abs=0.01)
    # Ops hours scale sublinearly (1 + 0.5 * (nodes - 1)) rather than doubling.
    assert five_hundred["ops_monthly_usd"] == pytest.approx(4.0 * 1.5 * 17.5, abs=0.01)


def test_tco_reports_node_counts_and_single_node_ceiling_flag() -> None:
    bundle = load_all_snapshots()
    res = run_tco_analysis(bundle["tariffs"], daemon_ceiling_m=330.4, n_simulations=1000, seed=42)
    by_vol_det = {r["volume_m_tokens"]: r for r in res["deterministic_curve"]}
    by_vol_mc = {r["volume_m_tokens"]: r for r in res["monte_carlo"]["by_volume"]}
    assert by_vol_det[250.0]["edge_nodes"] == 1
    assert by_vol_det[500.0]["edge_nodes"] == 2
    assert by_vol_mc[500.0]["edge_nodes"] == 2
    assert res["breakeven_m_tokens"]["gpt-4o-mini"]["exceeds_single_node_ceiling"] is True


def test_predictive_cv_uses_bilinear_ctx_kv_and_grouped_validation() -> None:
    bundle = load_all_snapshots()
    res = run_predictive_cv(bundle["models"], bundle["sweeps"])

    assert res["ctxkv2_sweep_vram_loo"]["features"] == ["ctx_kv_mbit"]
    assert res["ctxkv2_sweep_vram_loo"]["ridge_oof"]["r2"] > 0.99
    assert "ctx_kv_mbit" in res["vram_peak_mib_loo"]["features"]
    assert res["vram_peak_mib_logo"]["cv_scheme"] == "LeaveOneGroupOut(group=model_family)"
    assert res["vram_peak_mib_logo"]["n_groups"] == 4
    assert res["generation_tok_s_log_logo"]["n_groups"] == 4
    assert res["vram_peak_mib_logo"]["predictions"][0]["model_family"] == "Gemma"

    # Conservative finite-sample margin is the worst positive OOF residual across
    # LOO, LOGO, and sweep CV (not merely a narrow q95 on n = 7).
    expected = max(
        res["vram_peak_mib_loo"]["max_positive_residual_mib"],
        res["vram_peak_mib_logo"]["max_positive_residual_mib"],
        res["ctxkv2_sweep_vram_loo"]["max_positive_residual_mib"],
    )
    assert res["recommended_delta_oom_mib"] == pytest.approx(expected)
    assert res["recommended_delta_oom_mib"] >= res["vram_peak_mib_loo"]["delta_oom_mib_q95"]


def test_varejosul_baseline_components_match_sql_mart_formula() -> None:
    from slm_viability.tco import local_edge_monthly_usd

    bundle = load_all_snapshots()
    edge_0h = local_edge_monthly_usd(
        bundle["tariffs"]["business_case"]["monthly_total_tokens_m"],
        bundle["tariffs"],
        ops_hours_per_month=0.0,
        r_eng_usd_per_hr=17.5,
        electricity_usd_per_kwh=0.19,
        daemon_ceiling_m=330.4,
    )
    # These are the values the dbt mart_slm_tco_baseline recomputes from raw
    # stg_slm_models + stg_slm_cost_tariffs at 21.75 M tok/mo (720 h, 40/135 W).
    assert edge_0h["nodes"] == 1
    assert edge_0h["capex_monthly_usd"] == pytest.approx(7.50, abs=0.01)
    assert edge_0h["power_monthly_usd"] == pytest.approx(6.07, abs=0.01)
    assert edge_0h["total_monthly_usd"] == pytest.approx(13.57, abs=0.01)
    edge_4h = local_edge_monthly_usd(
        21.75,
        bundle["tariffs"],
        ops_hours_per_month=4.0,
        r_eng_usd_per_hr=17.5,
        electricity_usd_per_kwh=0.19,
        daemon_ceiling_m=330.4,
    )
    assert edge_4h["total_monthly_usd"] == pytest.approx(83.57, abs=0.01)


def test_monte_carlo_ops_does_not_double_scale_above_single_node_ceiling() -> None:
    import copy

    bundle = load_all_snapshots()
    tariffs_low = copy.deepcopy(bundle["tariffs"])
    tariffs_high = copy.deepcopy(bundle["tariffs"])
    tariffs_high["business_case"]["monthly_total_tokens_m"] = 400.0

    res_low = run_tco_analysis(tariffs_low, daemon_ceiling_m=330.4, n_simulations=2000, seed=42)
    res_high = run_tco_analysis(tariffs_high, daemon_ceiling_m=330.4, n_simulations=2000, seed=42)

    # Volume-grid Monte Carlo bands depend on each grid volume's node count,
    # never on base_volume_m; double-scaling would inflate every grid row by 1.5x.
    assert res_high["monte_carlo"]["by_volume"] == res_low["monte_carlo"]["by_volume"]

    # Overall quantiles at 400 M (2 nodes) should stay close to the 500 M (2 nodes)
    # grid row (differing only by active-power utilization, not by an extra 1.5x ops).
    mc_500 = next(r for r in res_low["monte_carlo"]["by_volume"] if r["volume_m_tokens"] == 500.0)
    overall_400_p50 = res_high["monte_carlo"]["local_edge_overall_quantiles_usd"]["p50"]
    assert overall_400_p50 <= mc_500["local_edge_p50_usd"]
    assert mc_500["local_edge_p50_usd"] - overall_400_p50 < 5.0


def test_breakeven_multi_node_status_disambiguates_nulls() -> None:
    bundle = load_all_snapshots()
    res = run_tco_analysis(bundle["tariffs"], daemon_ceiling_m=330.4, n_simulations=500, seed=42)
    be = res["breakeven_m_tokens"]

    # Gemini: 0h breaks even on 1 node; 4h exceeds ceiling and does not cross <= 2000 M.
    assert be["gemini-2.5-flash-lite"]["multi_node_estimate_0h_ops_m"] is None
    assert be["gemini-2.5-flash-lite"]["multi_node_status_0h"] == "single_node_wins"
    assert be["gemini-2.5-flash-lite"]["multi_node_estimate_4h_ops_m"] is None
    assert be["gemini-2.5-flash-lite"]["multi_node_status_4h"] == "above_search_cap"

    # GPT-4o-mini: 0h breaks even on 1 node; 4h crosses in multi-node search.
    assert be["gpt-4o-mini"]["multi_node_status_0h"] == "single_node_wins"
    assert be["gpt-4o-mini"]["multi_node_estimate_4h_ops_m"] is not None
    assert be["gpt-4o-mini"]["multi_node_status_4h"] == "crossed_multi_node"

    # GPT-5.4-mini: breaks even on 1 node under both 0h and 4h ops.
    assert be["gpt-5.4-mini"]["multi_node_estimate_0h_ops_m"] is None
    assert be["gpt-5.4-mini"]["multi_node_status_0h"] == "single_node_wins"
    assert be["gpt-5.4-mini"]["multi_node_estimate_4h_ops_m"] is None
    assert be["gpt-5.4-mini"]["multi_node_status_4h"] == "single_node_wins"
