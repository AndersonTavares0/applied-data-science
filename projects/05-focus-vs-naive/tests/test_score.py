import numpy as np
import pandas as pd
import pytest
from focus_score import score as score_mod
from focus_score.score import (
    APPROX_BENCHMARKS,
    ORIGINS,
    dm_hln,
    holm,
    mincer_zarnowitz,
    scorecard,
    sensitivities,
    verdict,
)
from scipy import stats


def test_dm_matches_hand_computation():
    ef = np.array([1.0, 0.5, 2.0, 1.5, 0.2])
    eb = np.array([2.0, 1.5, 1.0, 3.0, 1.2])
    d = ef**2 - eb**2
    n, lag = 5, 1  # floor(5 ** (1/3))
    dc = d - d.mean()
    g0 = dc @ dc / n
    g1 = dc[1:] @ dc[:-1] / n
    lrv = g0 + 2 * 0.5 * g1
    hln = d.mean() / np.sqrt(lrv / n) * np.sqrt((n - 1) / n)
    r = dm_hln(ef, eb)
    assert r["lag"] == lag
    assert r["hln"] == pytest.approx(hln)
    assert r["p_value"] == pytest.approx(2 * stats.t.sf(abs(hln), df=n - 1))


def test_holm_known_values():
    # classic example: sorted p .01,.02,.03,.04 with m=4 -> .04,.06,.06,.06
    assert holm([0.04, 0.01, 0.03, 0.02]) == pytest.approx([0.06, 0.04, 0.06, 0.06])
    assert holm([0.9, 0.3]) == pytest.approx([0.9, 0.6])


def test_identical_forecast_and_benchmark_never_rejects():
    r = dm_hln(np.array([1.0, -2.0, 0.5, 1.1]), np.array([1.0, -2.0, 0.5, 1.1]))
    assert r["p_value"] == 1.0 and r["hln"] is None and r["hac_fallback"] is False


def test_dm_hln_negative_hac_falls_back_to_lag_zero(monkeypatch):
    ef = np.array([0.2, 0.3, 0.1, 0.4, 0.25, 0.15])
    eb = np.array([1.5, 1.8, 1.2, 2.0, 1.7, 1.4])
    expected_lag0 = dm_hln(ef, eb, lag=0)

    monkeypatch.setattr(score_mod, "_bartlett_lrv", lambda dc, lag: -0.5)
    r = dm_hln(ef, eb)
    assert r["hac_fallback"] is True
    assert r["lag"] == 0
    assert r["hln"] is not None
    assert r["p_value"] < 1.0
    assert r["hln"] == pytest.approx(expected_lag0["hln"])
    assert r["p_value"] == pytest.approx(expected_lag0["p_value"])


def test_mincer_zarnowitz_bias_and_efficiency():
    actual = np.array([3.0, 4.0, 5.0, 6.0, 7.0])
    perfect = mincer_zarnowitz(actual, actual)
    assert perfect["alpha"] == pytest.approx(0.0)
    assert perfect["beta"] == pytest.approx(1.0)
    assert perfect["mean_error"] == pytest.approx(0.0)
    assert perfect["r2"] == pytest.approx(1.0)

    under = mincer_zarnowitz(actual, actual - 1.5)
    assert under["alpha"] == pytest.approx(1.5)
    assert under["beta"] == pytest.approx(1.0)
    assert under["mean_error"] == pytest.approx(-1.5)
    assert under["r2"] == pytest.approx(1.0)

    with pytest.raises(ValueError, match="equal length"):
        mincer_zarnowitz(actual, actual[:-1])
    with pytest.raises(ValueError, match="at least 2"):
        mincer_zarnowitz(np.array([1.0]), np.array([1.0]))


def test_verdict_rule():
    assert verdict(0.8, 0.01) == "Focus is better"
    assert verdict(0.8, 0.2) == "no evidence of a difference"  # ratio below 1, not significant
    assert verdict(1.2, 0.2) == "no evidence of a difference"
    assert verdict(1.2, 0.01) == "Focus is worse"
    assert verdict(1.0, 0.01) == "no evidence of a difference"


def _fixture(
    focus_noise: float,
    bench_noise: float,
    approx_bench_noise: float | None = None,
    seed: int = 0,
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for year in range(2000, 2026):
        for base in (0, 1):
            for origin in ORIGINS:
                real = 5 + rng.normal()
                row = dict(
                    target_year=year,
                    origin=origin,
                    focus_forecast=real + rng.normal(0, focus_noise),
                    bench_last12m=real + rng.normal(0, bench_noise),
                    bench_prev_year=real + rng.normal(0, bench_noise),
                    realised=real,
                    base_calculo=base,
                )
                if approx_bench_noise is not None:
                    row["bench_last12m_approx"] = real + rng.normal(0, approx_bench_noise)
                    row["bench_prev_year_approx"] = real + rng.normal(0, approx_bench_noise)
                rows.append(row)
    return pd.DataFrame(rows)


def test_scorecard_structure_and_clear_win():
    card = scorecard(_fixture(0.05, 3.0))
    assert len(card["cells"]) == 8
    assert card["years"][0] == 2002
    assert all(c["verdict"] == "Focus is better" for c in card["cells"])


def test_scorecard_identical_sources_report_no_evidence():
    df = _fixture(0.5, 0.5)
    df["bench_last12m"] = df["focus_forecast"]
    df["bench_prev_year"] = df["focus_forecast"]
    card = scorecard(df)
    assert all(c["verdict"] == "no evidence of a difference" for c in card["cells"])


def test_sensitivities_change_the_sample():
    s = sensitivities(_fixture(0.5, 0.5))
    assert 2015 not in s["without_2015_2021"]["years"]
    assert 2000 in s["years_2000_2025"]["years"]
    assert s["base_calculo_1"]["base_calculo"] == 1


def test_scorecard_drops_missing_benchmark_rows_from_each_cell():
    df = _fixture(0.5, 0.5)
    df.loc[df["target_year"] == 2000, ["bench_last12m", "bench_prev_year"]] = np.nan
    card = scorecard(df, years=range(2000, 2026))
    assert all(cell["test"]["n"] == 25 for cell in card["cells"])
    assert 2000 not in card["years"]
    assert len(card["years"]) == 25


def test_scorecard_reports_effective_years_when_subset_is_present():
    df = _fixture(0.5, 0.5)
    df = df[~((df["base_calculo"] == 1) & (df["target_year"] < 2014))]
    card = scorecard(df, base_calculo=1)
    assert card["years"] == list(range(2014, 2026))
    assert all(cell["test"]["n"] == 12 for cell in card["cells"])


def test_sensitivities_without_approx_columns_keeps_three_keys():
    df = _fixture(0.05, 3.0, approx_bench_noise=None)
    result = sensitivities(df)
    assert set(result.keys()) == {"without_2015_2021", "years_2000_2025", "base_calculo_1"}


def test_sensitivities_with_approx_columns_scores_approx_benchmarks():
    df = _fixture(0.05, 3.0, approx_bench_noise=0.05)
    # Set approx columns equal to focus_forecast so they cannot match the noisy primary columns.
    df["bench_last12m_approx"] = df["focus_forecast"]
    df["bench_prev_year_approx"] = df["focus_forecast"]

    result = sensitivities(df)
    assert set(result.keys()) == {
        "without_2015_2021",
        "years_2000_2025",
        "base_calculo_1",
        "approx_release_dates",
    }

    approx_card = result["approx_release_dates"]
    assert len(approx_card["cells"]) == 8
    assert {c["benchmark"] for c in approx_card["cells"]} == set(APPROX_BENCHMARKS)
    assert {c["origin"] for c in approx_card["cells"]} == set(ORIGINS)
    assert all(c["verdict"] == "no evidence of a difference" for c in approx_card["cells"])
    assert all(c["relative_rmse"] == 1.0 for c in approx_card["cells"])
