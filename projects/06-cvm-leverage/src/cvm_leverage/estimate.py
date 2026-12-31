"""Estimators for Project 06, exactly as fixed in decision 0011 before any number was seen.

Input is a company-year table, one row per (cd_cvm, fiscal_year, statement_scope), with
columns in `COLUMNS`. Everything here is a plain function of that frame, so it runs
without a database or the network.

The one test: the difference between the high- and low-leverage groups in the MEDIAN
change in interest coverage. The interval resamples companies (not rows: there is one
before and one after observation per company), within each group, so group sizes stay
fixed. The p-value permutes the leverage label across companies.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from scipy import stats

COLUMNS = {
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
}
START, END = 2020, 2025
N_BOOT, N_PERM, SEED = 2000, 5000, 11
ALPHA = 0.05
MIN_PER_CELL = 2  # stratified: a stratum needs this many companies in EACH group to count


def _check(df: pd.DataFrame) -> None:
    missing = COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"missing columns: {sorted(missing)}")


def _terciles(lev: pd.Series, k: int = 3, *, reference: pd.Series | None = None) -> pd.Series:
    """Classify values using cuts from `reference` (or `lev` when omitted)."""
    cut_source = lev if reference is None else reference.dropna()
    lo, hi = cut_source.quantile(1 / k), cut_source.quantile(1 - 1 / k)
    return pd.Series(np.where(lev <= lo, "low", np.where(lev >= hi, "high", "middle")), lev.index)


def _wide(df: pd.DataFrame, scope: str, start: int, end: int) -> pd.DataFrame:
    """One row per non-financial company with a filing in the scope, start/end side by side."""
    _check(df)
    # Explicit boolean mask: a missing sector gives a NULL flag and must be
    # excluded, not treated as False by `~Series.astype(bool)`.
    sub = df[(df["statement_scope"] == scope) & df["is_financial_or_holding"].eq(False)]
    if sub.duplicated(["cd_cvm", "fiscal_year"]).any():
        raise ValueError("duplicate (cd_cvm, fiscal_year): keep the highest VERSAO upstream")
    a = sub[sub["fiscal_year"] == start].set_index("cd_cvm")
    b = sub[sub["fiscal_year"] == end].set_index("cd_cvm")
    ids = pd.Index(sub["cd_cvm"].unique(), name="cd_cvm")
    name = sub.drop_duplicates("cd_cvm").set_index("cd_cvm")["company_name"]
    out = pd.DataFrame(index=ids)
    out["company_name"] = name
    out["in_start"], out["in_end"] = ids.isin(a.index), ids.isin(b.index)
    out["leverage"] = a["leverage"].reindex(ids)
    out["cov_start"] = a["interest_coverage"].reindex(ids)
    out["cov_end"] = b["interest_coverage"].reindex(ids)
    return out


def build_panel(
    df: pd.DataFrame, scope: str = "con", start: int = START, end: int = END
) -> tuple[pd.DataFrame, dict]:
    """The analysed panel and the attrition table.

    Panel = non-financial companies with coverage defined in BOTH years (and a start-year
    leverage, without which they cannot enter a tested group). Attrition groups use the
    same leverage cutpoints as the test, but apply them to every available start-year
    leverage. Companies without a usable baseline leverage remain visible in an explicit
    `no_baseline_leverage` bucket rather than disappearing from the attrition table.
    """
    w = _wide(df, scope, start, end)
    both = w[w["in_start"] & w["in_end"]]
    cov = both[both["cov_start"].notna() & both["cov_end"].notna()]
    panel = cov[cov["leverage"].notna()].copy()
    panel["change"] = panel["cov_end"] - panel["cov_start"]

    grp = pd.Series("no_baseline_leverage", w.index, dtype="object")
    has = w["leverage"].notna()
    grp.loc[has] = _terciles(w.loc[has, "leverage"], reference=panel["leverage"])
    levels = ["low", "middle", "high", "no_baseline_leverage"]
    no_start_filing = ~w["in_start"]
    filed_start_missing_debt = w["in_start"] & w["leverage"].isna()
    attrition = {
        "steps": {
            "non_financial_with_filing": len(w),
            "both_years_present": len(both),
            "coverage_defined_both_years": len(cov),
            "leverage_defined_panel": len(panel),
        },
        "by_group": {
            g: {
                "non_financial_with_filing": int((grp == g).sum()),
                "both_years_present": int((grp[both.index] == g).sum()),
                "coverage_defined_both_years": int((grp[cov.index] == g).sum()),
                "leverage_defined_panel": int((grp[panel.index] == g).sum()),
            }
            for g in levels
        },
        "no_baseline_leverage_breakdown": {
            "no_2020_filing": {
                "non_financial_with_filing": int(no_start_filing.sum()),
                "both_years_present": int(no_start_filing.loc[both.index].sum()),
                "coverage_defined_both_years": int(no_start_filing.loc[cov.index].sum()),
                "leverage_defined_panel": int(no_start_filing.loc[panel.index].sum()),
            },
            "filed_2020_missing_debt": {
                "non_financial_with_filing": int(filed_start_missing_debt.sum()),
                "both_years_present": int(filed_start_missing_debt.loc[both.index].sum()),
                "coverage_defined_both_years": int(filed_start_missing_debt.loc[cov.index].sum()),
                "leverage_defined_panel": int(filed_start_missing_debt.loc[panel.index].sum()),
            },
        },
    }
    return panel, attrition


def differential_attrition_test(attrition_counts: dict) -> dict[str, float | int]:
    """Pearson chi-squared test of survivor vs attrited counts across leverage terciles.

    Accepts either the full `attrition` dict from `build_panel` or its `by_group`
    mapping directly. Tests whether attrition rates differ across the low, middle,
    and high baseline-leverage terciles.
    """
    by_group = attrition_counts.get("by_group", attrition_counts)
    terciles = ("low", "middle", "high")
    rows = []
    for group in terciles:
        counts = by_group[group]
        total = int(counts["non_financial_with_filing"])
        survived = int(counts["leverage_defined_panel"])
        attrited = total - survived
        if survived < 0 or attrited < 0:
            raise ValueError(f"invalid survivor/attrited counts for group {group!r}")
        rows.append([survived, attrited])
    table = np.asarray(rows, dtype=int)
    col_sums = table.sum(axis=0)
    if np.any(col_sums == 0):
        return {"chi2": 0.0, "p_value": 1.0, "dof": len(terciles) - 1}
    chi2, p_value, dof, _ = stats.chi2_contingency(table, correction=False)
    return {"chi2": float(chi2), "p_value": float(p_value), "dof": int(dof)}


def _stat(y: np.ndarray, high: np.ndarray, strata: np.ndarray, min_cell: int) -> float:
    """Median(high) - median(low), averaged over strata weighted by stratum size.

    One stratum reduces to the plain difference in medians. In the stratified version a
    stratum counts only if both groups have `min_cell` companies; strata that do not are
    left out, and that is reported through `n_strata_used`.
    """
    num = den = 0.0
    for s in np.unique(strata):
        m = strata == s
        a, b = y[m & high], y[m & ~high]
        if len(a) >= min_cell and len(b) >= min_cell:
            num += (np.median(a) - np.median(b)) * m.sum()
            den += m.sum()
    return num / den if den else float("nan")


def compare_groups(
    y: np.ndarray,
    high: np.ndarray,
    strata: np.ndarray | None = None,
    *,
    n_boot: int = N_BOOT,
    n_perm: int = N_PERM,
    seed: int = SEED,
) -> dict:
    """Statistic, 95% percentile bootstrap CI and two-sided permutation p-value.

    `y` is the outcome of the companies in the two groups, `high` marks one group.
    Bootstrap resamples companies within each (stratum, group) cell; the permutation
    shuffles the label within strata. Same seed, same answer.
    """
    y, high = np.asarray(y, float), np.asarray(high, bool)
    stratified = strata is not None
    strata = np.zeros(len(y), int) if strata is None else np.asarray(strata)
    min_cell = MIN_PER_CELL if stratified else 1
    obs = _stat(y, high, strata, min_cell)
    rng = np.random.default_rng(seed)
    cells = [np.flatnonzero((strata == s) & (high == h)) for s in np.unique(strata) for h in (0, 1)]
    cells = [c for c in cells if len(c)]
    boot = np.empty(n_boot)
    for i in range(n_boot):
        idx = np.concatenate([rng.choice(c, len(c)) for c in cells])
        boot[i] = _stat(y[idx], high[idx], strata[idx], min_cell)
    low, up = np.nanpercentile(boot, [2.5, 97.5])
    groups = [np.flatnonzero(strata == s) for s in np.unique(strata)]
    perm = np.empty(n_perm)
    for i in range(n_perm):
        lab = high.copy()
        for g in groups:
            lab[g] = rng.permutation(high[g])
        perm[i] = _stat(y, lab, strata, min_cell)
    p = (np.sum(np.abs(perm) >= abs(obs) - 1e-12) + 1) / (n_perm + 1)
    used_strata = [
        s
        for s in np.unique(strata)
        if ((strata == s) & high).sum() >= min_cell and ((strata == s) & ~high).sum() >= min_cell
    ]
    used = len(used_strata)
    if stratified and used_strata:
        # Report medians consistent with the stratified estimand: the weighted
        # average of within-stratum medians using the same stratum weights as
        # the statistic. Reporting the overall group medians would show a
        # median_high - median_low that contradicts `difference`.
        total_weight = sum(int((strata == s).sum()) for s in used_strata)
        median_high = (
            sum(
                float(np.median(y[(strata == s) & high])) * int((strata == s).sum())
                for s in used_strata
            )
            / total_weight
        )
        median_low = (
            sum(
                float(np.median(y[(strata == s) & ~high])) * int((strata == s).sum())
                for s in used_strata
            )
            / total_weight
        )
    else:
        median_high = float(np.median(y[high]))
        median_low = float(np.median(y[~high]))
    return {
        "n_high": int(high.sum()),
        "n_low": int((~high).sum()),
        "n_strata_used": used,
        "median_high": float(median_high),
        "median_low": float(median_low),
        "difference": float(obs),
        "ci_low": float(low),
        "ci_high": float(up),
        "p_value": float(p),
    }


def verdict(t: dict) -> str:
    """Decision 0011's rule: all three conditions, else 'no evidence of a difference'."""
    significant = t["ci_low"] > 0 or t["ci_high"] < 0
    if not significant or not t["p_value"] < ALPHA:
        return "no evidence of a difference"
    return (
        "high-leverage companies deteriorated more"
        if t["difference"] < 0
        else ("high-leverage companies deteriorated less")
    )


def _is_significant(t: dict) -> bool:
    return (t["ci_low"] > 0 or t["ci_high"] < 0) and t["p_value"] < ALPHA


def leverage_test(panel: pd.DataFrame, k: int = 3, stratify: bool = False, **kw) -> dict:
    """High vs low leverage group (top vs bottom 1/k of the panel) on the change in coverage."""
    g = _terciles(panel["leverage"], k)
    sub = panel[g != "middle"]
    if stratify:
        strata = pd.qcut(sub["cov_start"], 4, labels=False, duplicates="drop").to_numpy()
    else:
        strata = None
    res = compare_groups(
        sub["change"].to_numpy(), (g[sub.index] == "high").to_numpy(), strata, **kw
    )
    res["n_middle_unused"] = int((g == "middle").sum())
    res["verdict"] = verdict(res)
    return res


def placebo_test(panel: pd.DataFrame, **kw) -> dict:
    """Same test on the first letter of the company name, A-M vs N-Z; unrelated to leverage.

    Names whose first character is not an ASCII letter A-Z (for example a name
    starting with a digit) cannot be assigned to either placebo side; they are
    excluded explicitly and counted instead of silently disappearing.
    """
    first = panel["company_name"].str.strip().str.upper().str[0]
    valid_letter = first.str.fullmatch(r"[A-Z]").fillna(False).to_numpy(dtype=bool)
    excluded = panel.loc[~valid_letter, "company_name"].astype(str).tolist()
    sub = panel.loc[valid_letter]
    am = (first[sub.index] <= "M").to_numpy()
    res = compare_groups(sub["change"].to_numpy(), am, **kw)
    res["significant"] = _is_significant(res)
    res["placebo_group_high"] = "A-M"
    res["placebo_group_low"] = "N-Z"
    res["n_excluded_non_letter"] = len(excluded)
    res["excluded_non_letter_names"] = sorted(excluded)
    return res


def analyse(
    df: pd.DataFrame,
    start: int = START,
    end: int = END,
    *,
    alt_end: int | None = None,
    **kw,
) -> dict:
    """Headline, placebo, attrition and the four sensitivities fixed in decision 0011."""
    resolved_alt_end = end - 2 if alt_end is None else alt_end
    if resolved_alt_end <= start:
        raise ValueError(f"alt_end ({resolved_alt_end}) must be greater than start ({start})")
    panel, attrition = build_panel(df, "con", start, end)
    head = leverage_test(panel, **kw)
    placebo = placebo_test(panel, **kw)
    head["reportable"] = not placebo["significant"]  # a rejecting placebo voids the result
    sens = {"quartiles": leverage_test(panel, k=4, **kw)}
    alt_key = f"end_year_{resolved_alt_end}"
    alt, _ = build_panel(df, "con", start, resolved_alt_end)
    sens[alt_key] = leverage_test(alt, **kw)
    ind, _ = build_panel(df, "ind", start, end)
    sens["individual_statements"] = leverage_test(ind, **kw)
    sens["stratified_baseline_coverage"] = leverage_test(panel, stratify=True, **kw)
    for name, s in sens.items():
        s["panel_companies"] = int(
            {alt_key: len(alt), "individual_statements": len(ind)}.get(name, len(panel))
        )
    return {
        "start_year": start,
        "end_year": end,
        "panel_companies": len(panel),
        "attrition": attrition,
        "differential_attrition": differential_attrition_test(attrition),
        "headline": head,
        "placebo": placebo,
        "sensitivities": sens,
        "stratified_aggregation": (
            "mean of within-stratum median differences (high minus low) over baseline-coverage "
            f"quartiles, weighted by stratum size; strata need {MIN_PER_CELL}+ companies per group"
        ),
    }
