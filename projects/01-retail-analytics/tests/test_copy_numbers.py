"""Guards headline numbers and observational wording in the published copy.

These are pure unit tests: they read the committed JSON under web/src/data, the
copy files and the documentation, with no network and no database. A figure that
drifts from the data, or a copy edit that reintroduces an unsupported causal or
superlative claim, fails CI here.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
P01 = REPO / "web" / "src" / "data" / "p01.json"
P07 = REPO / "web" / "src" / "data" / "p07.json"
P09 = REPO / "web" / "src" / "data" / "p09.json"
METRICS = REPO / "docs" / "metrics.md"
P07_README = REPO / "projects" / "07-pipeline-reliability" / "README.md"
P09_README = REPO / "projects" / "09-slm-viability" / "README.md"
COPY_FILES = [
    REPO / "web" / "src" / "content" / "en.ts",
    REPO / "web" / "src" / "content" / "pt.ts",
]
P07_COPY_FILES = [
    *COPY_FILES,
    REPO / "README.md",
    P07_README,
]
P07_BANNED_OVERCLAIMS = [
    "elite dora",
    "proves production reliability",
]
P09_DOC_FILES = [
    REPO / "README.md",
    P09_README,
]
P09_BANNED_OVERCLAIMS = [
    "proves local slm is always cheaper",
    "beats cloud at all volumes",
]
PUBLIC_COPY = [
    *COPY_FILES,
    REPO / "README.md",
    REPO / "AGENTS.md",
    REPO / "projects" / "01-retail-analytics" / "README.md",
    REPO / "web" / "scripts" / "spa-fallback.mjs",
]
ROUTE_COPY = [
    *COPY_FILES,
    REPO / "web" / "scripts" / "spa-fallback.mjs",
]
BANNED_CLAIMS = [
    "strongest signal of customer",
    "sinal mais forte de insatisfação",
    "acquisition business",
    "negócio de aquisição",
    "levers actually move",
    "alavancas realmente movem",
    "self-selected",
    "autosselecionad",
    "results are pending",
    "resultados estão pendentes",
    "fell less, not more",
    "caiu menos, não mais",
    "127 of 374",
    "127 de 374",
    "the approximation has its own sensitivity",
    "a aproximação tem sensibilidade própria",
]
BANNED_IN_COPY = [
    "pre-registered",
    "pre-registrad",
    "pré-registrad",
]


def _revenue_for_month(prefix: str) -> float:
    rows = json.loads(P01.read_text(encoding="utf-8"))["revenueMonthly"]
    return next(row["revenue_brl"] for row in rows if row["month"].startswith(prefix))


def _text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def test_nov_over_oct_2017_revenue_growth_rounds_to_53_3() -> None:
    growth_pct = (_revenue_for_month("2017-11") / _revenue_for_month("2017-10") - 1) * 100
    assert round(growth_pct, 1) == 53.3


@pytest.mark.parametrize("path", COPY_FILES, ids=lambda p: p.name)
def test_copy_quotes_53_percent_and_not_the_old_63(path: Path) -> None:
    text = _text(path)
    assert "63%" not in text
    assert "53%" in text


@pytest.mark.parametrize("path", PUBLIC_COPY, ids=lambda p: p.name)
def test_public_copy_does_not_reintroduce_banned_claims(path: Path) -> None:
    text = _text(path)
    for phrase in BANNED_CLAIMS:
        assert phrase not in text, f"{phrase!r} is not supported by the analysis"


@pytest.mark.parametrize(
    "path",
    [*COPY_FILES, PUBLIC_COPY[-1], P09_README, METRICS],
    ids=lambda p: p.name,
)
def test_internal_pre_specification_is_not_called_preregistered(path: Path) -> None:
    text_lower = _text(path).lower()
    for phrase in BANNED_IN_COPY:
        assert phrase.lower() not in text_lower, (
            f"{phrase!r} overstates the git-only pre-specification in {path.name}"
        )


@pytest.mark.parametrize(
    ("path", "required"),
    [
        (
            COPY_FILES[0],
            [
                "observed association",
                "Late orders average 2.27 stars",
                "Review scores are near-census",
                "57.57% of late orders and 39.07% of on-time orders",
                "An illustrative scenario makes its assumptions explicit",
                "940 × 53.12 percentage points",
                "assumes composition and score propensities stay fixed",
                "internal pre-specification recorded in git",
            ],
        ),
        (
            COPY_FILES[1],
            [
                "associação observada",
                "pedidos atrasados têm média de 2,27 estrelas",
                "As notas de avaliação são quase censitárias",
                "57,57% dos pedidos atrasados e 39,07% dos pontuais",
                "Um cenário ilustrativo explicita suas premissas",
                "940 × 53,12 pontos percentuais",
                "supõe composição e propensões de nota fixas",
                "pré-especificação interna registrada no git",
            ],
        ),
    ],
    ids=["en", "pt"],
)
def test_copy_states_association_scenario_and_selection_limits(
    path: Path, required: list[str]
) -> None:
    text = _text(path)
    for phrase in required:
        assert phrase in text, f"missing required scope language: {phrase!r}"


@pytest.mark.parametrize(
    ("path", "required"),
    [
        (
            COPY_FILES[0],
            [
                "Focus survey median compiled by the Banco Central",
                "139 of 374",
                "127 lack a filing in one of the two years and 12 have filings in both",
                "fourth pre-specified sensitivity",
                "no evidence of a difference",
            ],
        ),
        (
            COPY_FILES[1],
            [
                "mediana da pesquisa Focus, compilada pelo Banco Central",
                "139 de 374",
                "127 não têm demonstração em um dos dois anos e 12 têm nos dois",
                "quarta sensibilidade pré-especificada",
                "sem evidência de diferença",
            ],
        ),
    ],
    ids=["en", "pt"],
)
def test_copy_states_attrition_sensitivity_and_focus_definition(
    path: Path, required: list[str]
) -> None:
    text = _text(path)
    for phrase in required:
        assert phrase in text, f"missing required copy fact: {phrase!r}"


@pytest.mark.parametrize("path", ROUTE_COPY, ids=lambda p: p.name)
def test_route_period_copy_names_post_hoc_scope_and_other_destinations(path: Path) -> None:
    text = _text(path)
    required = (
        ("post hoc episode", "interval includes zero", "Other destinations")
        if path.name != "pt.ts"
        else ("posteriori", "intervalo inclui zero", "Outros destinos")
    )
    for phrase in required:
        assert phrase.lower() in text.lower(), f"missing route-period scope language: {phrase!r}"
    assert (
        "not a clean route-versus-period test" in text
        if path.name != "pt.ts"
        else ("não um teste puro de rota contra período" in text)
    )


def test_metrics_states_scenario_assumptions_and_review_selection() -> None:
    text = _text(METRICS)
    for phrase in (
        "illustrative scenario",
        "not a causal forecast",
        "Review scores are near-census; written comments are selected",
        "127 lack a filing in one of the two years",
        "12 more have",
        "internal pre-specification",
    ):
        assert phrase in text, f"docs/metrics.md is missing {phrase!r}"


# ---------------------------------------------------------------------------
# Project 07 — Pipeline Reliability & Reproducibility
# ---------------------------------------------------------------------------


def _fmt_locale(value: str, *, is_pt: bool) -> str:
    return value.replace(".", ",") if is_pt else value


@pytest.mark.parametrize("path", P07_COPY_FILES, ids=lambda p: str(p.relative_to(REPO)))
def test_p07_headline_values_match_json_in_copy(path: Path) -> None:
    payload = json.loads(P07.read_text(encoding="utf-8"))
    rq1 = payload["rq1"]
    rq2 = payload["rq2"]
    assert len(rq2) == 3

    is_pt = path.name == "pt.ts"
    median_2dp = _fmt_locale(f"{rq1['rebuild_median_s']:.2f}", is_pt=is_pt)
    median_1dp = _fmt_locale(f"{rq1['rebuild_median_s']:.1f}", is_pt=is_pt)
    rq1_ratio = f"{rq1['n_success']}/{rq1['n_valid']}"
    rq1_ci_low = _fmt_locale(f"{rq1['ci_low'] * 100:.1f}%", is_pt=is_pt)
    rq2_ratio = f"{rq2[0]['n_detected']}/{rq2[0]['n_valid']}"
    rq2_ci_low = _fmt_locale(f"{rq2[0]['detection_ci_low'] * 100:.1f}%", is_pt=is_pt)

    text = _text(path)
    for token in (median_2dp, rq1_ratio, rq2_ratio, rq1_ci_low, rq2_ci_low):
        assert token in text, f"{path.relative_to(REPO)} is missing p07 headline value {token!r}"
    if path in COPY_FILES:
        assert median_1dp in text, (
            f"{path.relative_to(REPO)} is missing p07 rounded median {median_1dp!r}"
        )


@pytest.mark.parametrize(
    "path",
    [COPY_FILES[0], P07_README],
    ids=lambda p: str(p.relative_to(REPO)),
)
def test_p07_mandatory_caveats_are_preserved(path: Path) -> None:
    text_lower = _text(path).lower()
    for caveat in ("Clopper–Pearson", "mock_provider", "ceiling", "52747211762"):
        assert caveat.lower() in text_lower, (
            f"{path.relative_to(REPO)} dropped mandatory p07 caveat {caveat!r}"
        )


@pytest.mark.parametrize(
    "path",
    [*P07_COPY_FILES, METRICS],
    ids=lambda p: str(p.relative_to(REPO)),
)
def test_p07_copy_has_no_banned_overclaims(path: Path) -> None:
    text_lower = _text(path).lower()
    if path == METRICS:
        # docs/metrics.md explicitly disclaims reporting "elite DORA" labels.
        text_lower = text_lower.replace('or "elite dora" labels are reported', "")
    for phrase in P07_BANNED_OVERCLAIMS:
        assert phrase not in text_lower, (
            f"{path.relative_to(REPO)} contains banned p07 overclaim {phrase!r}"
        )


# ---------------------------------------------------------------------------
# Project 09 — Edge SLM Viability & Risk Decision Study
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "path",
    P09_DOC_FILES,
    ids=lambda p: str(p.relative_to(REPO)),
)
def test_p09_mandatory_caveats_are_preserved(path: Path) -> None:
    text_lower = _text(path).lower()
    for caveat in ("GTX 1050 Ti", "VarejoSul", "llm-research-bench"):
        assert caveat.lower() in text_lower, (
            f"{path.relative_to(REPO)} dropped mandatory p09 caveat {caveat!r}"
        )
    assert "unmeasured" in text_lower or "ready" in text_lower, (
        f"{path.relative_to(REPO)} dropped defensive-track unmeasured/ready caveat"
    )


@pytest.mark.parametrize(
    "path",
    [*P09_DOC_FILES, METRICS],
    ids=lambda p: str(p.relative_to(REPO)),
)
def test_p09_docs_have_no_banned_overclaims(path: Path) -> None:
    text_lower = _text(path).lower()
    for phrase in P09_BANNED_OVERCLAIMS:
        assert phrase not in text_lower, (
            f"{path.relative_to(REPO)} contains banned p09 overclaim {phrase!r}"
        )


# ---------------------------------------------------------------------------
# Project 09 — numeric guards tied to the committed report export
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("path", COPY_FILES, ids=lambda p: p.name)
def test_p09_headline_values_match_json_in_copy(path: Path) -> None:
    payload = json.loads(P09.read_text(encoding="utf-8"))
    vs = payload["varejosul_ops"]
    ml = payload["predictive_ml"]
    be = payload["breakeven_m_tokens"]
    mc = payload["monte_carlo"]
    knee = next(m for m in payload["models"] if m["model_id"] == payload["knee_model_id"])
    is_pt = path.name == "pt.ts"

    def fmt(value: float, digits: int) -> str:
        return _fmt_locale(f"{value:.{digits}f}", is_pt=is_pt)

    required = [
        fmt(vs["local_edge_4h_usd"], 2),
        fmt(vs["local_edge_0h_usd"], 2),
        fmt(vs["gemini_flash_lite_usd"], 2),
        fmt(ml["vram_delta_oom_mib"], 1),
        fmt(be["gpt54_mini_4h"], 1),
        fmt(be["gemini_4h"], 1),
        fmt(mc["p_edge_wins_21_75m_gemini"] * 100, 1) + "%",
        fmt(knee["effective_pt_words_s"], 1),
    ]
    text = _text(path)
    for token in required:
        assert token in text, f"{path.relative_to(REPO)} missing p09 headline value {token!r}"
