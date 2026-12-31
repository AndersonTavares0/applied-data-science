"""Offline contract tests for committed web data exports and bilingual copy parity.

No network or database access is required. These tests catch schema drift in
`web/src/data/p0*.json`, divergence between the committed artifact-backed JSON
exports and `web/scripts/export_data.py`, and mismatched headline figures
between the English and Portuguese site copy.
"""

from __future__ import annotations

import importlib.util
import json
from contextlib import nullcontext
from pathlib import Path
from types import ModuleType, SimpleNamespace

import pytest

REPO = Path(__file__).resolve().parents[3]
DATA_DIR = REPO / "web" / "src" / "data"
EXPORT_SCRIPT = REPO / "web" / "scripts" / "export_data.py"
EN_COPY = REPO / "web" / "src" / "content" / "en.ts"
PT_COPY = REPO / "web" / "src" / "content" / "pt.ts"

REQUIRED_KEYS: dict[str, tuple[str, ...]] = {
    "p01.json": (
        "totals",
        "deliverySummary",
        "repeatSummary",
        "revenueMonthly",
        "categories",
        "deliveryBuckets",
        "states",
        "lanes",
        "cohort",
        "repeatDistribution",
        "rfm",
        "orderStatus",
    ),
    "p02.json": (
        "target",
        "split_cutoff",
        "validation_cutoff",
        "label_maturity_months",
        "train",
        "test",
        "maturity_gap",
        "excluded",
        "selection",
        "models",
        "selected_model",
        "rolling_origin",
        "baselines",
        "importance",
    ),
    "p03.json": (
        "delivered_orders",
        "by_outcome",
        "corpus",
        "groups",
        "groups_k4",
        "model",
        "tables",
    ),
    "p04.json": (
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
    ),
    "p05.json": (
        "origins",
        "errors",
        "sensitivities",
    ),
    "p06.json": (
        "start_year",
        "end_year",
        "panel_companies",
        "attrition",
        "n_middle_unused",
        "scenarios",
    ),
    "p07.json": (
        "protocol_version",
        "run_id",
        "commit_sha",
        "rq1",
        "rq2",
    ),
    "p09.json": (
        "provenance",
        "safe_ceiling_mib",
        "knee_model_id",
        "models",
        "varejosul_ops",
        "tco_curve",
        "breakeven_m_tokens",
        "monte_carlo",
        "predictive_ml",
        "architectures",
        "scenarios",
    ),
}

CRITICAL_NUMBER_PAIRS: list[tuple[str, str]] = [
    ("99,441", "99.441"),
    ("6.77%", "6,77%"),
    ("2.27", "2,27"),
    ("4.29", "4,29"),
    ("9,139", "9.139"),
    ("0.723", "0,723"),
    ("139 of 374", "139 de 374"),
    ("235", "235"),
    ("24", "24"),
    ("31.07", "31,07"),
    ("31.1", "31,1"),
    ("10/10", "10/10"),
    ("5/5", "5/5"),
    ("15/15", "15/15"),
    ("69.2%", "69,2%"),
    ("47.8%", "47,8%"),
    ("$3.30", "$3,30"),
    ("$83.57", "$83,57"),
    ("$13.57", "$13,57"),
    ("495.2", "495,2"),
    ("2,005.2", "2.005,2"),
    ("60.6", "60,6"),
    ("414.8", "414,8"),
    ("586.7", "586,7"),
    ("668.1", "668,1"),
    ("30/30", "30/30"),
    ("18/30", "18/30"),
    ("0.000488", "0,000488"),
    ("34.3", "34,3"),
    ("0.520", "0,520"),
    ("4,530", "4.530"),
    ("2,131", "2.131"),
    ("39.8", "39,8"),
    ("0.0%", "0,0%"),
    ("83.11", "83,11"),
    ("144.71", "144,71"),
    ("330.4", "330,4"),
    ("104.5", "104,5"),
]


def _load_export_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location("export_data", EXPORT_SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.mark.parametrize(("filename", "keys"), sorted(REQUIRED_KEYS.items()))
def test_committed_json_has_required_non_empty_keys(filename: str, keys: tuple[str, ...]) -> None:
    path = DATA_DIR / filename
    assert path.exists(), f"missing committed data export: {path}"
    payload = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(payload, dict)
    for key in keys:
        assert key in payload, f"{filename} missing required key {key!r}"
        value = payload[key]
        if isinstance(value, (list, dict)):
            assert len(value) > 0, f"{filename}[{key!r}] must be non-empty"


@pytest.mark.parametrize(
    ("filename", "builder_name"),
    [
        ("p02.json", "p02"),
        ("p03.json", "p03"),
        ("p04.json", "p04"),
        ("p06.json", "p06"),
        ("p07.json", "p07"),
        ("p09.json", "p09"),
    ],
)
def test_offline_exports_match_committed_json(filename: str, builder_name: str) -> None:
    module = _load_export_module()
    builder = getattr(module, builder_name)
    fresh = builder()
    committed = json.loads((DATA_DIR / filename).read_text(encoding="utf-8"))
    assert fresh == committed, f"{filename} drifted from {builder_name}() output"


def test_selective_olist_export_needs_only_the_olist_marts(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    module = _load_export_module()
    connection = object()
    monkeypatch.setattr(
        module, "build_engine", lambda _: SimpleNamespace(connect=lambda: nullcontext(connection))
    )
    monkeypatch.setattr(module, "p01", lambda conn: {"olist": conn is connection})
    monkeypatch.setattr(module, "p02", lambda: {"model": True})
    monkeypatch.setattr(module, "p03", lambda: {"topics": True})
    monkeypatch.setattr(module, "REPO", tmp_path)
    monkeypatch.setattr(module, "OUT", tmp_path)

    projects = ["--project", "p01", "--project", "p02", "--project", "p03"]
    assert module.main(projects) == 0
    assert json.loads((tmp_path / "p01.json").read_text()) == {"olist": True}
    assert {path.name for path in tmp_path.iterdir()} == {"p01.json", "p02.json", "p03.json"}
    assert module.main([*projects, "--check"]) == 0


def test_out_dir_export_leaves_the_committed_files_alone(tmp_path: Path) -> None:
    before = (DATA_DIR / "p04.json").stat().st_mtime_ns
    module = _load_export_module()
    assert module.main(["--project", "p04", "--out-dir", str(tmp_path / "new")]) == 0
    fresh = (tmp_path / "new" / "p04.json").read_text(encoding="utf-8")
    assert fresh == (DATA_DIR / "p04.json").read_text(encoding="utf-8")
    assert (DATA_DIR / "p04.json").stat().st_mtime_ns == before


@pytest.mark.parametrize(("en_num", "pt_num"), CRITICAL_NUMBER_PAIRS)
def test_bilingual_copy_number_parity(en_num: str, pt_num: str) -> None:
    en_text = EN_COPY.read_text(encoding="utf-8")
    pt_text = PT_COPY.read_text(encoding="utf-8")
    en_count = en_text.count(en_num)
    pt_count = pt_text.count(pt_num)
    assert en_count > 0, f"{en_num!r} missing from en.ts"
    assert pt_count > 0, f"{pt_num!r} missing from pt.ts"
    assert en_count == pt_count, (
        f"parity mismatch: {en_num!r} appears {en_count}x in en.ts, "
        f"{pt_num!r} appears {pt_count}x in pt.ts"
    )


def test_p01_export_uses_the_missing_category_bucket() -> None:
    payload = json.loads((DATA_DIR / "p01.json").read_text(encoding="utf-8"))
    categories = {row["category"] for row in payload["categories"]}
    assert "" not in categories
    assert "uncategorized" in categories


@pytest.mark.parametrize("copy_path", [EN_COPY, PT_COPY])
def test_olist_headlines_use_refreshed_artifacts(copy_path: Path) -> None:
    model = json.loads((DATA_DIR / "p02.json").read_text(encoding="utf-8"))
    metrics = model["models"][model["selected_model"]["kind"]]["metrics"]
    topics = json.loads((DATA_DIR / "p03.json").read_text(encoding="utf-8"))
    delivery = next(
        row for row in topics["groups"] if row["group"] == "Delivery timing and waiting"
    )
    text = copy_path.read_text(encoding="utf-8")
    model_copy, topic_copy = text.split("    'late-delivery': {", maxsplit=1)[1].split(
        "    'voice-of-customer': {", maxsplit=1
    )
    topic_copy = topic_copy.split("    'route-or-period': {", maxsplit=1)[0]
    for value, block in (
        (f"{metrics['roc_auc']:.3f}", model_copy),
        (f"{metrics['top_decile']['lift']:.2f}×", model_copy),
        (f"{delivery['late_share_pct']:.1f}%", topic_copy),
        (f"{delivery['on_time_share_pct']:.1f}%", topic_copy),
    ):
        assert (value.replace(".", ",") if copy_path == PT_COPY else value) in block


def test_p06_export_carries_grouped_attrition_and_explicit_placebo_labels() -> None:
    p06 = json.loads((DATA_DIR / "p06.json").read_text(encoding="utf-8"))
    by_group = p06["attrition"]["by_group"]
    assert set(by_group) == {"low", "middle", "high", "no_baseline_leverage"}
    for row in by_group.values():
        assert set(row) == {
            "non_financial_with_filing",
            "both_years_present",
            "coverage_defined_both_years",
            "leverage_defined_panel",
        }
    placebo = next(s for s in p06["scenarios"] if s["name"] == "placebo")
    assert placebo["group_high_label"] == "A-M"
    assert placebo["group_low_label"] == "N-Z"
    assert placebo["n_excluded_non_letter"] == 1
    assert placebo["excluded_non_letter_names"] == ["2W ECOBANK S.A."]
    stratified = next(s for s in p06["scenarios"] if s["name"] == "stratified_baseline_coverage")
    assert (
        abs((stratified["median_high"] - stratified["median_low"]) - stratified["difference"])
        < 1e-9
    )
