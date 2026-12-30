"""The published CVM export must preserve the staged attrition arithmetic."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
REPORT = ROOT / "projects" / "06-cvm-leverage" / "reports" / "cvm_leverage.json"
WEB = ROOT / "web" / "src" / "data" / "p06.json"


def test_published_attrition_distinguishes_both_exclusion_stages() -> None:
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    exported = json.loads(WEB.read_text(encoding="utf-8"))
    steps = report["attrition"]["steps"]
    attrition = exported["attrition"]

    missing_filing = steps["non_financial_with_filing"] - steps["both_years_present"]
    undefined_coverage = steps["both_years_present"] - steps["coverage_defined_both_years"]
    left_panel = steps["non_financial_with_filing"] - steps["coverage_defined_both_years"]

    assert attrition["missing_filing"] == missing_filing == 127
    assert attrition["undefined_coverage"] == undefined_coverage == 12
    assert attrition["left_panel"] == left_panel == 139


def test_published_attrition_groups_partition_each_stage() -> None:
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    steps = report["attrition"]["steps"]
    groups = report["attrition"]["by_group"]

    assert set(groups) == {"low", "middle", "high", "no_baseline_leverage"}
    for step, total in steps.items():
        assert sum(row[step] for row in groups.values()) == total
