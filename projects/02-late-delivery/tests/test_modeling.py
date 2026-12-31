"""Tests for the late-delivery feature contract and evaluation helpers."""

from __future__ import annotations

import numpy as np
import pandas as pd
import pytest
from late_delivery.features import (
    FEATURES,
    FORBIDDEN_FEATURES,
    TARGET,
    bootstrap_metrics,
    build_model,
    calibration_summary,
    capacity_metrics,
    capacity_table,
    decision_curve,
    monthly_metrics,
    paired_bootstrap_difference,
    prepare_features,
    rolling_origin,
    route_rate_baseline,
    state_rate_baseline,
    temporal_split,
    validation_slice,
)


def synthetic_frame(rows: int = 480) -> pd.DataFrame:
    generator = np.random.default_rng(7)
    frame = pd.DataFrame(
        {
            "purchased_at": pd.date_range("2017-01-01", periods=rows, freq="1D"),
            "delivered_to_customer_at": pd.date_range("2017-01-03", periods=rows, freq="1D"),
            "is_late": generator.integers(0, 2, rows),
        }
    )
    for name in FEATURES:
        frame[name] = generator.normal(size=rows)
    for name in ("customer_state", "seller_state", "category"):
        frame[name] = generator.choice(["SP", "RJ", "MG"], rows)
    return frame


def test_feature_contract_is_allow_list_and_excludes_post_purchase_columns() -> None:
    assert set(FEATURES).isdisjoint(FORBIDDEN_FEATURES)
    assert TARGET not in FEATURES
    assert TARGET in FORBIDDEN_FEATURES
    assert "order_status" in FORBIDDEN_FEATURES
    assert "delivered_to_customer_at" in FORBIDDEN_FEATURES


def test_temporal_split_uses_cutoff_and_drops_inflight_or_unlabelled_orders() -> None:
    frame = synthetic_frame()
    frame.loc[0, TARGET] = np.nan
    # Purchased before the cutoff but delivered after it: no label existed at
    # the cutoff, so this row must not train the model.
    frame.loc[1, "purchased_at"] = pd.Timestamp("2018-03-30")
    frame.loc[1, "delivered_to_customer_at"] = pd.Timestamp("2018-04-02")
    train, test = temporal_split(frame, cutoff="2018-04-01")

    train_end = pd.Timestamp("2018-01-01")
    assert train["purchased_at"].max() < train_end
    assert (train["delivered_to_customer_at"] < pd.Timestamp("2018-04-01")).all()
    assert test["purchased_at"].min() >= pd.Timestamp("2018-04-01")
    assert len(train) + len(test) < frame[TARGET].notna().sum()
    assert frame.loc[0].name not in set(train.index) | set(test.index)
    assert frame.loc[1].name not in set(train.index) | set(test.index)


def test_validation_slice_covers_the_gap_with_eventual_labels() -> None:
    frame = synthetic_frame()
    train, test = temporal_split(frame, cutoff="2018-04-01")
    validation = validation_slice(frame, cutoff="2018-04-01")

    assert validation["purchased_at"].min() >= pd.Timestamp("2018-01-01")
    assert validation["purchased_at"].max() < pd.Timestamp("2018-04-01")
    assert validation[TARGET].notna().all()
    assert set(validation.index).isdisjoint(train.index)
    assert set(validation.index).isdisjoint(test.index)


def test_capacity_metrics_capture_late_orders_when_ranking_is_perfect() -> None:
    y_true = [0] * 90 + [1] * 10
    scores = [0.0] * 90 + [1.0] * 10
    result = capacity_metrics(y_true, scores, capacity=0.10)

    assert result["n_selected"] == 10
    assert result["precision"] == pytest.approx(1.0)
    assert result["recall"] == pytest.approx(1.0)
    assert result["lift"] == pytest.approx(10.0)


def test_capacity_table_reports_multiple_budgets() -> None:
    y_true = [0] * 90 + [1] * 10
    scores = [0.0] * 90 + [1.0] * 10
    rows = capacity_table(y_true, scores, capacities=(0.05, 0.10, 0.20))

    assert [row["n_selected"] for row in rows] == [5, 10, 20]
    assert rows[0]["recall"] == pytest.approx(0.5)
    assert rows[1]["recall"] == pytest.approx(1.0)


def test_bootstrap_interval_contains_the_point_estimate() -> None:
    y_true = [0] * 90 + [1] * 10
    scores = [0.1] * 90 + [0.9] * 10
    result = bootstrap_metrics(y_true, scores, n_resamples=50, seed=1)

    assert result["n_resamples"] > 0
    for name in ("roc_auc", "average_precision", "brier", "top_precision"):
        assert result[name]["ci_low"] <= result[name]["point"] <= result[name]["ci_high"]


def test_bootstrap_metrics_passes_capacity_through() -> None:
    y_true = [0] * 90 + [1] * 10
    scores = [0.1] * 90 + [0.9] * 10
    at_10 = bootstrap_metrics(y_true, scores, capacity=0.10, n_resamples=50, seed=1)
    at_20 = bootstrap_metrics(y_true, scores, capacity=0.20, n_resamples=50, seed=1)

    assert at_10["top_precision"]["point"] == pytest.approx(1.0)
    assert at_20["top_precision"]["point"] == pytest.approx(0.5)
    assert at_20["top_lift"]["point"] == pytest.approx(5.0)
    assert at_10["top_precision"]["point"] != at_20["top_precision"]["point"]
    assert at_20["top_precision"]["ci_low"] <= at_20["top_precision"]["point"]
    assert at_20["top_precision"]["point"] <= at_20["top_precision"]["ci_high"]


def test_boosting_model_disables_early_stopping() -> None:
    pipeline = build_model("boosting")
    assert pipeline.named_steps["model"].early_stopping is False


def test_decision_curve_computes_net_benefit_and_handles_edge_cases() -> None:
    y_true = [0] * 80 + [1] * 20
    scores = [0.05] * 80 + [0.80] * 20
    rows = decision_curve(y_true, scores, cost_ratios=(0.20, 0.90))

    # At r=0.20: all 20 positives flagged, 0 false positives -> NB = 20/100 = 0.20, EV = 1.0 - 0.20
    at_20 = rows[0]
    assert at_20["n_flagged"] == 20
    assert at_20["precision"] == pytest.approx(1.0)
    assert at_20["recall"] == pytest.approx(1.0)
    assert at_20["net_benefit"] == pytest.approx(0.20)
    assert at_20["treat_all_net_benefit"] == pytest.approx(0.20 - 0.80 * (0.20 / 0.80))
    assert at_20["expected_value_per_flagged"] == pytest.approx(0.80)

    # At r=0.90: nothing flagged -> zero net benefit and zero expected value
    at_90 = rows[1]
    assert at_90["n_flagged"] == 0
    assert at_90["precision"] == 0.0
    assert at_90["net_benefit"] == 0.0
    assert at_90["expected_value_per_flagged"] == 0.0

    with pytest.raises(ValueError, match="at least one row"):
        decision_curve([], [], cost_ratios=(0.10,))
    with pytest.raises(ValueError, match="same length"):
        decision_curve([0, 1], [0.5], cost_ratios=(0.10,))
    with pytest.raises(ValueError, match="strictly in"):
        decision_curve(y_true, scores, cost_ratios=(0.0,))
    with pytest.raises(ValueError, match="strictly in"):
        decision_curve(y_true, scores, cost_ratios=(1.0,))


def test_route_rate_baseline_separates_routes_and_falls_back_gracefully() -> None:
    train = pd.DataFrame(
        {
            "seller_state": ["SP"] * 200 + ["MG"] * 200,
            "customer_state": ["RJ"] * 200 + ["RJ"] * 200,
            TARGET: [1] * 100 + [0] * 100 + [1] * 20 + [0] * 180,
        }
    )
    test = pd.DataFrame(
        {
            "seller_state": ["SP", "MG", "BA", "ZZ", np.nan],
            "customer_state": ["RJ", "RJ", "RJ", "ZZ", "ZZ"],
        }
    )
    scores = route_rate_baseline(train, test, prior_weight=100.0)

    # SP->RJ (50% empirical) must score higher than MG->RJ (10% empirical)
    assert scores[0] > scores[1]
    # Unseen route BA->RJ falls back to smoothed RJ state rate (which equals global prior here: 0.3)
    expected_state = state_rate_baseline(train, test.iloc[[2]])[0]
    assert scores[2] == pytest.approx(expected_state)
    # Completely unseen or missing state falls back to global training prevalence
    assert scores[3] == pytest.approx(train[TARGET].mean())
    assert scores[4] == pytest.approx(train[TARGET].mean())
    assert np.all(np.isfinite(scores))


def test_paired_bootstrap_is_zero_for_identical_scores() -> None:
    y_true = [0] * 90 + [1] * 10
    scores = [0.1] * 90 + [0.9] * 10
    result = paired_bootstrap_difference(y_true, scores, scores, n_resamples=50, seed=1)

    assert result["difference"] == pytest.approx(0.0)
    assert result["ci_low"] <= 0 <= result["ci_high"]
    assert result["share_a_better"] == 0.0


def test_rolling_origin_matures_training_labels_before_the_origin() -> None:
    frame = synthetic_frame()
    rows = rolling_origin(
        frame,
        ("2018-02-01",),
        kind="logistic",
        horizon_months=1,
        maturity_months=1,
    )

    assert len(rows) == 1
    row = rows[0]
    assert row["train_cutoff"] == "2018-01-01"
    assert row["test_n"] > 0
    assert row["maturity_months"] == 1
    assert "label_end" not in row


def test_calibration_summary_recovers_a_positive_slope() -> None:
    generator = np.random.default_rng(3)
    y_true = generator.integers(0, 2, 500)
    scores = np.where(
        y_true == 1, generator.uniform(0.4, 0.9, 500), generator.uniform(0.05, 0.6, 500)
    )
    summary = calibration_summary(y_true, scores)

    assert summary["slope"] > 0
    assert {"intercept", "mean_prediction", "observed_rate"} <= summary.keys()


def test_monthly_metrics_returns_one_row_per_purchase_month() -> None:
    frame = synthetic_frame(300)
    scores = np.linspace(0.01, 0.99, len(frame))
    rows = monthly_metrics(frame, scores)

    assert len(rows) == frame["purchased_at"].dt.to_period("M").nunique()
    assert all("late_rate" in row for row in rows)


def test_state_baseline_falls_back_to_prior_for_unseen_state() -> None:
    train = synthetic_frame(300)
    train["customer_state"] = "SP"
    test = train.head(5).copy()
    test["customer_state"] = "ZZ"
    scores = state_rate_baseline(train, test)
    assert np.allclose(scores, train[TARGET].mean())


@pytest.mark.parametrize("kind", ["logistic", "boosting"])
def test_pipeline_fits_with_missing_values(kind: str) -> None:
    frame = synthetic_frame(300)
    frame.loc[1:10, "seller_state"] = np.nan
    frame.loc[11:20, "same_state"] = np.nan
    frame.loc[21:30, "avg_weight_grams"] = np.nan
    matrix = prepare_features(frame)

    model = build_model(kind).fit(matrix, frame[TARGET].astype(int))
    scores = model.predict_proba(matrix)[:, 1]

    assert scores.shape == (len(frame),)
    assert np.all((scores >= 0) & (scores <= 1))


def test_feature_contract_uses_cyclic_month_and_day_not_linear_integers() -> None:
    assert "purchase_month" not in FEATURES
    assert "purchase_dow" not in FEATURES
    for name in (
        "purchase_month_sin",
        "purchase_month_cos",
        "purchase_dow_sin",
        "purchase_dow_cos",
    ):
        assert name in FEATURES


def test_missing_measurements_stay_missing_for_imputation() -> None:
    frame = synthetic_frame(40)
    frame.loc[5, "avg_weight_grams"] = np.nan
    frame.loc[5, "max_installments"] = np.nan
    matrix = prepare_features(frame)
    assert np.isnan(matrix.loc[5, "avg_weight_grams"])
    assert np.isnan(matrix.loc[5, "max_installments"])


def test_mart_contract_keeps_missing_measurements_null_and_encodes_cyclically() -> None:
    from pathlib import Path

    sql = (
        Path(__file__).resolve().parents[2]
        / "01-retail-analytics"
        / "dbt_project"
        / "models"
        / "marts"
        / "mart_order_features.sql"
    ).read_text(encoding="utf-8")
    for forbidden in (
        "coalesce(i.avg_weight_grams, 0)",
        "coalesce(i.avg_volume_cm3, 0)",
        "coalesce(i.avg_photos_qty, 0)",
        "coalesce(p.max_installments, 1)",
        "coalesce(p.paid_by_credit_card, false)",
    ):
        assert forbidden not in sql
    assert "purchase_month_sin" in sql
    assert "purchase_dow_cos" in sql
