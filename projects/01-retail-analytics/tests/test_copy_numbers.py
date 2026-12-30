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
METRICS = REPO / "docs" / "metrics.md"
COPY_FILES = [
    REPO / "web" / "src" / "content" / "en.ts",
    REPO / "web" / "src" / "content" / "pt.ts",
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


@pytest.mark.parametrize("path", [*COPY_FILES, PUBLIC_COPY[-1]], ids=lambda p: p.name)
def test_internal_pre_specification_is_not_called_preregistered(path: Path) -> None:
    text = _text(path)
    for phrase in BANNED_IN_COPY:
        assert phrase not in text, f"{phrase!r} overstates the git-only pre-specification"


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
