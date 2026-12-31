"""Offline tests on synthetic company-year tables."""

from __future__ import annotations

import numpy as np
import pandas as pd
import pytest
from cvm_leverage.estimate import (
    analyse,
    build_panel,
    compare_groups,
    differential_attrition_test,
    placebo_test,
)

FAST = {"n_boot": 300, "n_perm": 500}


def make(n: int = 60, gap: float = 0.0, seed: int = 0) -> pd.DataFrame:
    """n companies, leverage rising with id; high-leverage coverage falls by `gap` extra."""
    rng = np.random.default_rng(seed)
    rows = []
    for i in range(n):
        lev = (i + 1) / n
        name = ("A" if i % 2 else "Z") + f"co{i}"  # alternates A-M / N-Z, independent of leverage
        drop = gap if lev > 0.66 else 0.0
        for scope in ("con", "ind"):
            for year, cov in (
                (2020, 5 + rng.normal()),
                (2023, 4 + rng.normal() - drop / 2),
                (2025, 4 + rng.normal() - drop),
            ):
                rows.append((i, name, year, scope, "Metal", False, lev, cov, 1.0, 1.0))
    df = pd.DataFrame(
        rows,
        columns=[
            "cd_cvm",
            "company_name",
            "fiscal_year",
            "statement_scope",
            "sector",
            "is_financial_or_holding",
            "leverage",
            "interest_coverage",
            "ebit",
            "financial_expenses",
        ],
    )
    return df


def test_clear_effect_is_detected() -> None:
    r = analyse(make(gap=6.0), **FAST)
    assert r["headline"]["verdict"] == "high-leverage companies deteriorated more"
    assert r["headline"]["difference"] < 0
    assert not r["placebo"]["significant"] and r["headline"]["reportable"]


def test_no_effect_gives_no_evidence() -> None:
    assert analyse(make(gap=0.0), **FAST)["headline"]["verdict"] == "no evidence of a difference"


def test_identical_groups_permutation_p_near_one() -> None:
    y = np.tile(np.arange(10.0), 2)
    t = compare_groups(y, np.repeat([True, False], 10), n_boot=100, n_perm=500)
    assert t["difference"] == 0 and t["p_value"] > 0.95


def test_deterministic_for_fixed_seed() -> None:
    df = make(gap=3.0)
    assert analyse(df, **FAST) == analyse(df, **FAST)


def test_attrition_adds_up() -> None:
    df = make()
    df = df[~((df["cd_cvm"] < 5) & (df["fiscal_year"] == 2025))]  # absent in end year
    df.loc[(df["cd_cvm"].between(5, 9)) & (df["fiscal_year"] == 2020), "interest_coverage"] = np.nan
    df.loc[df["cd_cvm"] == 10, "is_financial_or_holding"] = True
    panel, a = build_panel(df)
    s = a["steps"]
    assert s["non_financial_with_filing"] == 59 and s["both_years_present"] == 54
    assert s["coverage_defined_both_years"] == 49 == s["leverage_defined_panel"] == len(panel)
    for step in (
        "non_financial_with_filing",
        "both_years_present",
        "coverage_defined_both_years",
        "leverage_defined_panel",
    ):
        assert sum(g[step] for g in a["by_group"].values()) == s[step]


def test_attrition_distinguishes_missing_filings_from_undefined_coverage() -> None:
    _, attrition = build_panel(make(n=60))
    steps = attrition["steps"]
    assert steps["non_financial_with_filing"] - steps["coverage_defined_both_years"] == (
        steps["non_financial_with_filing"] - steps["both_years_present"]
    ) + (steps["both_years_present"] - steps["coverage_defined_both_years"])


def test_attrition_assigns_dropouts_by_baseline_leverage_or_explicitly_unassigned() -> None:
    df = make(n=30)
    df = df[~((df["cd_cvm"] < 5) & (df["fiscal_year"] == 2025))]
    df = df[~((df["cd_cvm"] == 29) & (df["fiscal_year"] == 2020))]

    panel, attrition = build_panel(df)
    groups = attrition["by_group"]

    assert groups["low"]["non_financial_with_filing"] > groups["low"]["both_years_present"]
    assert groups["no_baseline_leverage"]["non_financial_with_filing"] == 1
    assert 29 not in panel.index


def test_significant_placebo_flags_the_result() -> None:
    df = make(gap=6.0)
    # make A-M names fall much more than N-Z in the end year, whatever the leverage
    am = df["company_name"].str[0] <= "M"
    df.loc[am & (df["fiscal_year"] == 2025), "interest_coverage"] -= 8
    r = analyse(df, **FAST)
    assert r["placebo"]["significant"] and not r["headline"]["reportable"]
    panel, _ = build_panel(df)
    assert placebo_test(panel, **FAST)["significant"]


def test_sensitivities_present_and_stratified_runs() -> None:
    r = analyse(make(gap=6.0), **FAST)
    assert set(r["sensitivities"]) == {
        "quartiles",
        "end_year_2023",
        "individual_statements",
        "stratified_baseline_coverage",
    }
    assert r["sensitivities"]["stratified_baseline_coverage"]["n_strata_used"] >= 1


def test_missing_sector_flag_is_excluded_from_population() -> None:
    df = make(n=12)
    df["is_financial_or_holding"] = df["is_financial_or_holding"].astype(object)
    df.loc[df["cd_cvm"] == 0, "is_financial_or_holding"] = None
    panel, attrition = build_panel(df)
    assert 0 not in panel.index
    assert attrition["steps"]["non_financial_with_filing"] == 11


def test_placebo_counts_and_excludes_non_letter_names() -> None:
    df = make(n=12)
    df.loc[df["cd_cvm"] == 0, "company_name"] = "2W ECOBANK S.A."
    panel, _ = build_panel(df)
    res = placebo_test(panel, n_boot=10, n_perm=10)
    assert res["n_high"] + res["n_low"] == len(panel) - 1
    assert res["n_excluded_non_letter"] == 1
    assert res["excluded_non_letter_names"] == ["2W ECOBANK S.A."]
    assert res["placebo_group_high"] == "A-M"
    assert res["placebo_group_low"] == "N-Z"


def test_stratified_medians_reconcile_with_difference() -> None:
    r = analyse(make(gap=3.0), **FAST)
    stratified = r["sensitivities"]["stratified_baseline_coverage"]
    assert stratified["median_high"] - stratified["median_low"] == pytest.approx(
        stratified["difference"], abs=1e-9
    )


def test_differential_attrition_test_detects_imbalance_and_handles_zero_attrition() -> None:
    balanced = {
        "by_group": {
            "low": {"non_financial_with_filing": 40, "leverage_defined_panel": 30},
            "middle": {"non_financial_with_filing": 40, "leverage_defined_panel": 30},
            "high": {"non_financial_with_filing": 40, "leverage_defined_panel": 30},
            "no_baseline_leverage": {"non_financial_with_filing": 10, "leverage_defined_panel": 0},
        }
    }
    res_bal = differential_attrition_test(balanced)
    assert res_bal["dof"] == 2
    assert res_bal["chi2"] == pytest.approx(0.0)
    assert res_bal["p_value"] == pytest.approx(1.0)

    skewed = {
        "low": {"non_financial_with_filing": 50, "leverage_defined_panel": 48},
        "middle": {"non_financial_with_filing": 50, "leverage_defined_panel": 45},
        "high": {"non_financial_with_filing": 50, "leverage_defined_panel": 15},
    }
    res_skew = differential_attrition_test(skewed)
    assert res_skew["dof"] == 2
    assert res_skew["chi2"] > 20.0
    assert res_skew["p_value"] < 0.001

    no_dropout = {
        "low": {"non_financial_with_filing": 20, "leverage_defined_panel": 20},
        "middle": {"non_financial_with_filing": 20, "leverage_defined_panel": 20},
        "high": {"non_financial_with_filing": 20, "leverage_defined_panel": 20},
    }
    res_zero = differential_attrition_test(no_dropout)
    assert res_zero == {"chi2": 0.0, "p_value": 1.0, "dof": 2}


def test_attrition_breakdown_distinguishes_no_2020_filing_from_missing_debt() -> None:
    df = make(n=30)
    # Company 28 did not file in 2020 at all.
    df = df[~((df["cd_cvm"] == 28) & (df["fiscal_year"] == 2020))]
    # Company 29 filed in 2020 and 2025, but has missing baseline leverage (debt/equity).
    df.loc[(df["cd_cvm"] == 29) & (df["fiscal_year"] == 2020), "leverage"] = np.nan

    panel, attrition = build_panel(df)
    breakdown = attrition["no_baseline_leverage_breakdown"]
    assert breakdown["no_2020_filing"]["non_financial_with_filing"] == 1
    assert breakdown["no_2020_filing"]["both_years_present"] == 0
    assert breakdown["filed_2020_missing_debt"]["non_financial_with_filing"] == 1
    assert breakdown["filed_2020_missing_debt"]["both_years_present"] == 1
    assert breakdown["filed_2020_missing_debt"]["coverage_defined_both_years"] == 1
    assert breakdown["filed_2020_missing_debt"]["leverage_defined_panel"] == 0
    for step in (
        "non_financial_with_filing",
        "both_years_present",
        "coverage_defined_both_years",
        "leverage_defined_panel",
    ):
        assert (
            breakdown["no_2020_filing"][step] + breakdown["filed_2020_missing_debt"][step]
            == attrition["by_group"]["no_baseline_leverage"][step]
        )
    assert 28 not in panel.index and 29 not in panel.index


def test_analyse_respects_end_and_alt_end_parameters() -> None:
    df = make(n=30, gap=4.0)
    # Remap years from (2020, 2023, 2025) to (2020, 2022, 2024) so hardcoded 2023 has no rows.
    df["fiscal_year"] = df["fiscal_year"].replace({2023: 2022, 2025: 2024})

    r_default_alt = analyse(df, start=2020, end=2024, **FAST)
    assert r_default_alt["end_year"] == 2024
    assert "end_year_2022" in r_default_alt["sensitivities"]
    assert "end_year_2023" not in r_default_alt["sensitivities"]
    assert r_default_alt["sensitivities"]["end_year_2022"]["panel_companies"] == 30

    # Explicit alt_end overrides the end - 2 default.
    df_with_2023 = pd.concat(
        [df, df[df["fiscal_year"] == 2022].assign(fiscal_year=2023)], ignore_index=True
    )
    r_explicit_alt = analyse(df_with_2023, start=2020, end=2024, alt_end=2023, **FAST)
    assert "end_year_2023" in r_explicit_alt["sensitivities"]
    assert r_explicit_alt["sensitivities"]["end_year_2023"]["panel_companies"] == 30

    with pytest.raises(ValueError, match="alt_end"):
        analyse(df, start=2020, end=2024, alt_end=2020, **FAST)
