"""Committed Focus artifacts must report their effective tested sample."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
REPORT = ROOT / "projects" / "05-focus-vs-naive" / "reports" / "focus_scorecard.json"
WEB = ROOT / "web" / "src" / "data" / "p05.json"


def test_web_sensitivity_sample_sizes_match_the_scorecard_tests() -> None:
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    exported = json.loads(WEB.read_text(encoding="utf-8"))
    web_sensitivities = {item["name"]: item for item in exported["sensitivities"]}

    assert web_sensitivities.keys() == report["sensitivities"].keys()
    for name, sensitivity in report["sensitivities"].items():
        effective_sizes = {cell["test"]["n"] for cell in sensitivity["cells"]}
        assert len(effective_sizes) == 1
        assert web_sensitivities[name]["n_years"] == effective_sizes.pop()


def test_base_calculo_one_reports_only_years_with_observed_forecasts() -> None:
    exported = json.loads(WEB.read_text(encoding="utf-8"))
    base_calculo_one = next(
        item for item in exported["sensitivities"] if item["name"] == "base_calculo_1"
    )
    assert base_calculo_one["n_years"] == 12
