"""Checks on the committed route-vs-period report artefact.

Verifies schema, confidence-interval ordering, and seller counts on
`reports/route_vs_period.json` without needing PostgreSQL.
"""

from __future__ import annotations

import json
from pathlib import Path

ARTIFACT = Path(__file__).resolve().parents[1] / "reports" / "route_vs_period.json"


def _report() -> dict:
    return json.loads(ARTIFACT.read_text(encoding="utf-8"))


def test_route_artifact_has_expected_top_level_schema() -> None:
    report = _report()
    expected_keys = {
        "origin",
        "episode",
        "reference_start",
        "min_orders",
        "episode_is_post_hoc",
        "overall",
        "in_episode",
        "outside_episode",
        "quarterly",
        "destinations",
    }
    assert expected_keys <= report.keys()
    assert report["origin"] == "SP"
    assert report["episode_is_post_hoc"] is True
    assert len(report["episode"]) == 2
    assert report["min_orders"] == 10


def test_route_artifact_cis_bracket_point_estimates_and_seller_counts_are_consistent() -> None:
    report = _report()
    for section in ("overall", "in_episode", "outside_episode"):
        block = report[section]
        for key in ("sellers", "gap_pp", "ci_low_pp", "ci_high_pp", "weighted_gap_pp"):
            assert key in block
            assert block[key] is not None
        assert block["sellers"] > 0
        assert block["ci_low_pp"] <= block["gap_pp"] <= block["ci_high_pp"]

    assert report["overall"]["sellers"] == 182
    assert report["in_episode"]["sellers"] == 69
    assert report["outside_episode"]["sellers"] == 108
    assert report["overall"]["sellers"] >= report["in_episode"]["sellers"]
    assert report["overall"]["sellers"] >= report["outside_episode"]["sellers"]


def test_route_artifact_quarterly_and_destination_tables_are_well_formed() -> None:
    report = _report()
    assert len(report["quarterly"]) > 0
    for row in report["quarterly"]:
        assert {
            "purchase_quarter",
            "customer_state",
            "delivered_orders",
            "late_orders",
            "late_pct",
        } <= row.keys()
        assert row["delivered_orders"] >= row["late_orders"] >= 0
        assert 0.0 <= row["late_pct"] <= 100.0

    states = {row["customer_state"] for row in report["destinations"]}
    assert {"SP", "RJ"} <= states
    for row in report["destinations"]:
        assert row["episode_orders"] > 0
        assert row["reference_orders"] > 0
        assert 0.0 <= row["episode_late_pct"] <= 100.0
        assert 0.0 <= row["reference_late_pct"] <= 100.0
