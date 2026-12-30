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
