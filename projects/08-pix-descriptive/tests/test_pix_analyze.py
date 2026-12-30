"""Offline unit tests for `pix_analyze.summarize`."""

from __future__ import annotations

import pytest
from pix_analyze.summarize import ATTRIBUTION, compute_gini, compute_hhi, summarize_pix


def test_compute_hhi_known_cases() -> None:
    assert compute_hhi([]) is None
    assert compute_hhi([0.0, 0.0]) is None
    assert compute_hhi([100.0]) == pytest.approx(1.0)
    assert compute_hhi([25.0, 25.0, 25.0, 25.0]) == pytest.approx(0.25)
    assert compute_hhi([80.0, 20.0]) == pytest.approx(0.68)


def test_compute_hhi_rejects_negative_values() -> None:
    with pytest.raises(ValueError, match="non-negative"):
        compute_hhi([10.0, -1.0])


def test_compute_gini_known_cases() -> None:
    assert compute_gini([]) is None
    assert compute_gini([0.0, 0.0]) is None
    assert compute_gini([42.0]) == pytest.approx(0.0)
    assert compute_gini([10.0, 10.0, 10.0, 10.0]) == pytest.approx(0.0)
    assert compute_gini([0.0, 0.0, 0.0, 100.0]) == pytest.approx(0.75)
    assert compute_gini([0.0, 10.0]) == pytest.approx(0.5)


def test_compute_gini_rejects_negative_values() -> None:
    with pytest.raises(ValueError, match="non-negative"):
        compute_gini([-5.0, 10.0])


def test_summarize_pix_builds_canonical_summary() -> None:
    payload = {
        "monthly_flows": [
            {"anomes": 202402, "total_count": 200, "total_value": 2000.0},
            {"anomes": 202401, "total_count": 100, "total_value": 1000.0},
        ],
        "municipality_concentration": [
            # Earlier month should be ignored in latest_month_concentration
            {
                "anomes": 202401,
                "municipio_ibge": "3550308",
                "municipio": "SAO PAULO",
                "total_value": 99999.0,
                "total_count": 9999,
            },
            # Latest month (202402): 2 known municipalities + 1 N/D bucket
            {
                "anomes": 202402,
                "municipio_ibge": "3550308",
                "municipio": "SAO PAULO",
                "total_value": 720.0,
                "total_count": 72,
            },
            {
                "anomes": 202402,
                "municipio_ibge": "3304557",
                "municipio": "RIO DE JANEIRO",
                "total_value": 180.0,
                "total_count": 18,
            },
            {
                "anomes": 202402,
                "municipio_ibge": "0",
                "municipio": "N/D",
                "total_value": 100.0,
                "total_count": 10,
            },
        ],
        "reconciliation": [
            {"anomes": 202401, "count_residual_pct": -0.02, "value_residual_pct": 0.01},
            {"anomes": 202402, "count_residual_pct": 0.05, "value_residual_pct": -0.08},
        ],
    }

    summary = summarize_pix(payload)

    assert summary["attribution"] == ATTRIBUTION
    assert summary["attribution"] == "Banco Central do Brasil — Pix_DadosAbertos (ODbL 1.0)"
    assert summary["months_covered"] == {
        "count": 2,
        "start_ym": 202401,
        "end_ym": 202402,
        "months": [202401, 202402],
    }
    assert [row["anomes"] for row in summary["monthly_flows"]] == [202401, 202402]

    conc = summary["latest_month_concentration"]
    assert conc["anomes"] == 202402
    assert conc["municipality_count"] == 2
    assert conc["top_10_value_share"] == pytest.approx(1.0)
    assert conc["top_50_value_share"] == pytest.approx(1.0)
    # Known values are 720 and 180 -> shares 0.8 and 0.2 -> HHI = 0.68
    assert conc["hhi_value"] == pytest.approx(0.68)
    assert conc["hhi_count"] == pytest.approx(0.68)
    assert conc["gini_value"] == pytest.approx(0.3)
    assert conc["nd_bucket_value_share"] == pytest.approx(0.1)
    assert conc["nd_bucket_count_share"] == pytest.approx(0.1)

    recon = summary["reconciliation_summary"]
    assert recon["months_checked"] == 2
    assert recon["max_abs_count_residual_pct"] == pytest.approx(0.05)
    assert recon["max_abs_value_residual_pct"] == pytest.approx(0.08)


def test_summarize_pix_reads_the_column_names_the_marts_export() -> None:
    summary = summarize_pix(
        {
            "municipality_concentration": [
                {
                    "anomes": 202401,
                    "municipio_ibge": code,
                    "municipio": None,
                    "is_unclassified_municipality": code is None,
                    "payer_value_brl": value,
                    "payer_count": value / 10,
                }
                for code, value in (("9900001", 720.0), ("9900002", 180.0), (None, 100.0))
            ],
            "reconciliation": [
                {
                    "anomes": 202401,
                    "payer_count_residual_pct": -4.0,
                    "payer_value_residual_pct": -2.0,
                }
            ],
        }
    )

    conc = summary["latest_month_concentration"]
    assert conc["municipality_count"] == 2
    assert conc["hhi_value"] == pytest.approx(0.68)
    assert conc["hhi_count"] == pytest.approx(0.68)
    assert conc["nd_bucket_value_share"] == pytest.approx(0.1)
    assert summary["reconciliation_summary"]["max_abs_count_residual_pct"] == 4.0
    assert summary["reconciliation_summary"]["max_abs_value_residual_pct"] == 2.0


def test_summarize_pix_handles_empty_payload() -> None:
    summary = summarize_pix({})
    assert summary["attribution"] == ATTRIBUTION
    assert summary["months_covered"] == {
        "count": 0,
        "start_ym": None,
        "end_ym": None,
        "months": [],
    }
    assert summary["latest_month_concentration"] is None
    assert summary["reconciliation_summary"]["months_checked"] == 0
    assert summary["reconciliation_summary"]["max_abs_count_residual_pct"] is None
    assert summary["reconciliation_summary"]["max_abs_value_residual_pct"] is None
