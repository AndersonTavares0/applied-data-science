import numpy as np
import pandas as pd
from focus_score.score import APPROX_BENCHMARKS, ORIGINS, sensitivities


def _synthetic_df(
    focus_noise: float = 0.05,
    primary_bench_noise: float = 3.0,
    approx_bench_noise: float | None = None,
    seed: int = 0,
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for year in range(2000, 2026):
        for base in (0, 1):
            for origin in ORIGINS:
                real = 5.0 + rng.normal()
                row = {
                    "target_year": year,
                    "origin": origin,
                    "focus_forecast": real + rng.normal(0, focus_noise),
                    "bench_last12m": real + rng.normal(0, primary_bench_noise),
                    "bench_prev_year": real + rng.normal(0, primary_bench_noise),
                    "realised": real,
                    "base_calculo": base,
                }
                if approx_bench_noise is not None:
                    row["bench_last12m_approx"] = real + rng.normal(0, approx_bench_noise)
                    row["bench_prev_year_approx"] = real + rng.normal(0, approx_bench_noise)
                rows.append(row)
    return pd.DataFrame(rows)


def test_sensitivities_without_approx_columns_keeps_three_keys():
    df = _synthetic_df(approx_bench_noise=None)
    result = sensitivities(df)
    assert set(result.keys()) == {"without_2015_2021", "years_2000_2025", "base_calculo_1"}


def test_sensitivities_with_approx_columns_scores_approx_benchmarks():
    df = _synthetic_df(focus_noise=0.05, primary_bench_noise=3.0, approx_bench_noise=0.05)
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
