"""Guards the step-by-step project pages: numbers, limits, code excerpts and parity.

The pages keep their copy in ``web/src/story/projects/<slug>.tsx``, once in Portuguese
and once in English. These tests rebuild the main numbers from the committed JSON and
look for them in both, so a number cannot drift from the data it came from.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
STORY = REPO / "web" / "src" / "story"
DATA = REPO / "web" / "src" / "data"
HOME = REPO / "web" / "src" / "home" / "HomePage.tsx"
ABOUT = REPO / "web" / "src" / "pages" / "AboutPage.tsx"
SLUGS = {
    "retail-analytics": "p01",
    "late-delivery": "p02",
    "voice-of-customer": "p03",
    "route-or-period": "p04",
    "focus-vs-naive": "p05",
    "cvm-leverage": "p06",
    "pipeline-reliability": "p07",
    "slm-viability": "p09",
}


def _load(name: str) -> dict:
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def _copy(slug: str) -> tuple[str, str]:
    """The Portuguese and the English half of one project."""
    text = (STORY / "projects" / f"{slug}.tsx").read_text(encoding="utf-8")
    pt, en = text.split("const pt: Story = {", 1)[1].split("const en: Story = {", 1)
    return pt, en.split("export const story", 1)[0]


def _both(value: float, digits: int = 0) -> tuple[str, str]:
    english = f"{value:,.{digits}f}".replace("-", "−")
    swapped = english.translate(str.maketrans(",.", ".,"))
    return swapped, english


def _facts() -> list[tuple[str, float, int]]:
    p1, p2, p3, p4 = (_load(f"p0{n}") for n in range(1, 5))
    p5, p6, p7, p9 = _load("p05"), _load("p06"), _load("p07"), _load("p09")
    lane = {row["lane"]: row for row in p1["lanes"]}
    rio, minas = lane["SP -> RJ"], lane["SP -> MG"]
    quarter = {(row["purchase_quarter"], row["customer_state"]): row for row in p4["quarterly"]}
    model = p2["models"]["logistic"]["metrics"]
    topics = {row["topic"]: row for row in p3["tables"]["topic_prevalence"]}
    group, group4 = p3["groups"][0], p3["groups_k4"][0]
    outcome = p3["by_outcome"]
    rows5 = {row["origin"]: row for row in p5["origins"]}
    main6 = p6["scenarios"][0]
    ops = p9["varejosul_ops"]
    even = p9["breakeven_m_tokens"]
    buckets = p1["deliveryBuckets"]
    return [
        ("retail-analytics", p1["deliverySummary"]["late_pct"], 2),
        ("retail-analytics", p1["deliverySummary"]["delivered_orders"], 0),
        ("retail-analytics", p1["deliverySummary"]["late_orders"], 0),
        ("retail-analytics", buckets[1]["pct_review_score_le2"], 1),
        ("retail-analytics", buckets[2]["pct_review_score_le2"], 1),
        ("retail-analytics", buckets[3]["reviewed_orders"], 0),
        ("retail-analytics", rio["delivered_orders"], 0),
        ("retail-analytics", rio["p50_delivery_days"], 1),
        ("retail-analytics", minas["p90_delivery_days"], 1),
        ("route-or-period", rio["late_orders"], 0),
        ("route-or-period", rio["late_pct"], 2),
        ("route-or-period", lane["SP -> SP"]["late_pct"], 2),
        ("route-or-period", p4["in_episode"]["gap_pp"], 2),
        ("route-or-period", p4["in_episode"]["ci_low_pp"], 2),
        ("route-or-period", p4["outside_episode"]["ci_high_pp"], 2),
        ("route-or-period", p4["outside_episode"]["weighted_gap_pp"], 2),
        ("route-or-period", quarter["2017-10-01", "RJ"]["delivered_orders"], 0),
        ("late-delivery", model["n"], 0),
        ("late-delivery", p2["train"]["n"], 0),
        ("late-delivery", model["roc_auc"], 3),
        ("late-delivery", p2["excluded"]["n"], 0),
        ("late-delivery", p2["selection"]["mean_average_precision"]["boosting"], 3),
        ("voice-of-customer", p3["corpus"]["usable_comments"], 0),
        ("voice-of-customer", p3["corpus"]["late_comments"], 0),
        ("voice-of-customer", outcome["late"]["low_star_comments"], 0),
        ("voice-of-customer", topics[0]["diff_pp"], 1),
        ("voice-of-customer", topics[0]["ci_low_pp"], 1),
        ("voice-of-customer", group["late_share_pct"], 1),
        ("voice-of-customer", group4["late_share_pct"], 1),
        ("voice-of-customer", p3["model"]["stability"]["mean_adjusted_rand"], 2),
        ("focus-vs-naive", rows5["jan"]["focus_rmse"], 2),
        ("focus-vs-naive", rows5["oct"]["focus_rmse"], 2),
        ("focus-vs-naive", rows5["oct"]["rel_rmse_last12m"], 2),
        ("focus-vs-naive", rows5["oct"]["holm_p_prev_year"], 3),
        ("cvm-leverage", p6["panel_companies"], 0),
        ("cvm-leverage", p6["attrition"]["left_panel"], 0),
        ("cvm-leverage", main6["median_low"], 2),
        ("cvm-leverage", main6["ci_low"], 2),
        ("cvm-leverage", main6["p_value"], 3),
        ("cvm-leverage", p6["scenarios"][1]["p_value"], 3),
        ("pipeline-reliability", p7["rq1"]["ci_low"], 4),
        ("pipeline-reliability", p7["rq2"][0]["detection_ci_low"], 4),
        ("slm-viability", ops["gemini_flash_lite_usd"], 2),
        ("slm-viability", ops["local_edge_4h_usd"], 2),
        ("slm-viability", ops["local_edge_0h_usd"], 2),
        ("slm-viability", even["gemini_4h"], 0),
        ("slm-viability", even["gemini_0h"], 0),
        ("slm-viability", even["gpt54_mini_4h"], 0),
    ]


@pytest.mark.parametrize(("slug", "value", "digits"), _facts())
def test_number_is_in_both_languages(slug: str, value: float, digits: int) -> None:
    pt, en = _copy(slug)
    in_pt, in_en = _both(value, digits)
    assert in_pt in pt, f"{slug}: {in_pt} missing in Portuguese"
    assert in_en in en, f"{slug}: {in_en} missing in English"


@pytest.mark.parametrize("slug", SLUGS)
def test_both_languages_quote_the_same_numbers(slug: str) -> None:
    """A number edited in one language only is the usual way the two drift apart."""

    def numbers(text: str, decimal: str) -> list[str]:
        text = re.sub(r"GPT-\S+|Gemini \S+", "", text)  # versions, not quantities
        found = re.findall(r"\d[\d.,]*\d|\d", text)
        thousands = "." if decimal == "," else ","
        return sorted({n.replace(thousands, "").replace(decimal, ".") for n in found})

    pt, en = _copy(slug)
    # Times of day and ordinals are written differently in each language.
    only_pt = set(numbers(pt, ",")) - set(numbers(en, "."))
    only_en = set(numbers(en, ".")) - set(numbers(pt, ","))
    assert {n for n in only_pt | only_en if len(n) > 2} == set()


@pytest.mark.parametrize("slug", SLUGS)
def test_story_has_the_same_shape_in_both_languages(slug: str) -> None:
    text = (STORY / "projects" / f"{slug}.tsx").read_text(encoding="utf-8")
    pt, en = _copy(slug)
    for field in ("question:", "found:", "how:", "title:", "code:", "why:"):
        assert pt.count(field) == en.count(field), field
    steps = pt.count("found:")
    assert 4 <= steps <= 5
    figures = text.split("const figures: FigDef[] = [", 1)[1].split("\n]\n", 1)[0]
    assert figures.count("Body:") == steps, "one figure per step"


REQUIRED_LIMITS = {
    "retail-analytics": ("não prova que o atraso causou", "does not prove the delay caused"),
    "late-delivery": ("não para informar uma probabilidade", "not for stating a probability"),
    "voice-of-customer": ("Só aparece quem escreveu", "Only those who wrote appear"),
    "route-or-period": ("depois de ver o gráfico", "after seeing the chart"),
    "focus-vs-naive": ("0,049", "0.049"),
    "cvm-leverage": ("exigia os dois", "asked for both"),
    "pipeline-reliability": ("amostra sintética", "synthetic sample"),
    "slm-viability": ("A empresa é hipotética", "The company is hypothetical"),
}


@pytest.mark.parametrize("slug", SLUGS)
def test_main_limit_is_stated_in_both_languages(slug: str) -> None:
    for text, phrase in zip(_copy(slug), REQUIRED_LIMITS[slug], strict=True):
        assert phrase in text.split("limits: [", 1)[1].split("],", 1)[0]


def test_copy_avoids_what_the_owner_ruled_out() -> None:
    files = [*(STORY / "projects").glob("*.tsx"), HOME, ABOUT, REPO / "web" / "src" / "seo.json"]
    for path in files:
        text = path.read_text(encoding="utf-8").casefold()
        for phrase in (
            "engenharia de dados e ml",
            "em busca de vaga",
            "looking for a job",
            "open to work",
            "1.285",
            "1,285",
        ):
            assert phrase not in text, f"{path.name}: {phrase!r}"


def test_code_excerpts_match_the_repository() -> None:
    script = REPO / "web" / "scripts" / "export_snippets.py"
    result = subprocess.run(
        [sys.executable, str(script), "--check"], capture_output=True, text=True, check=False
    )
    assert result.returncode == 0, result.stdout + result.stderr


def test_late_order_groups_quoted_by_the_model_page_add_up() -> None:
    groups = _load("p02")["models"]["logistic"]["calibration"]
    late = [round(group["observed"] * group["n"]) for group in groups]
    assert late[-1] == 395 and sum(late) == 1421 and late[0] == 12
    pt, en = _copy("late-delivery")
    assert "395 em 3.215" in pt and "1.421 atrasos" in pt
    assert "395 of 3,215" in en and "1,421 late orders" in en
    rule = _load("p02")["baselines"]["state_rate"]["top_decile"]["recall"]
    assert round(rule * sum(late)) == 173 and "173" in pt and "173" in en


def test_shock_years_weight_quoted_by_the_inflation_page() -> None:
    errors = [row for row in _load("p05")["errors"] if row["origin"] == "jan"]
    total = sum(row["error"] ** 2 for row in errors)
    shocks = sum(row["error"] ** 2 for row in errors if row["target_year"] in {2002, 2015, 2021})
    rest = ((total - shocks) / (len(errors) - 3)) ** 0.5
    assert round(shocks / total * 100) == 85 and round(rest, 1) == 1.0
    pt, en = _copy("focus-vs-naive")
    assert "85% da soma" in pt and "85% of the sum" in en
