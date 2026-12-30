import numpy as np
import pandas as pd
import pytest
from focus_score.score import ORIGINS, dm_hln, holm, scorecard, sensitivities, verdict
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
    assert r["p_value"] == 1.0 and r["hln"] is None


def test_verdict_rule():
    assert verdict(0.8, 0.01) == "Focus is better"
    assert verdict(0.8, 0.2) == "no evidence of a difference"  # ratio below 1, not significant
    assert verdict(1.2, 0.2) == "no evidence of a difference"
    assert verdict(1.2, 0.01) == "Focus is worse"
    assert verdict(1.0, 0.01) == "no evidence of a difference"


def _fixture(focus_noise: float, bench_noise: float, seed: int = 0) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for year in range(2000, 2026):
        for base in (0, 1):
            for origin in ORIGINS:
                real = 5 + rng.normal()
                rows.append(
                    dict(
                        target_year=year,
                        origin=origin,
                        focus_forecast=real + rng.normal(0, focus_noise),
                        bench_last12m=real + rng.normal(0, bench_noise),
                        bench_prev_year=real + rng.normal(0, bench_noise),
                        realised=real,
                        base_calculo=base,
                    )
                )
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
