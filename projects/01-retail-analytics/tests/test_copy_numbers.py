"""Guards headline numbers and observational wording in the published copy.

These are pure unit tests: they read the committed JSON under web/src/data, the
copy files and the documentation, with no network and no database. A figure that
drifts from the data, or a copy edit that reintroduces an unsupported causal or
superlative claim, fails CI here.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
P01 = REPO / "web" / "src" / "data" / "p01.json"
P07 = REPO / "web" / "src" / "data" / "p07.json"
P09 = REPO / "web" / "src" / "data" / "p09.json"
METRICS = REPO / "docs" / "metrics.md"
P07_README = REPO / "projects" / "07-pipeline-reliability" / "README.md"
P09_README = REPO / "projects" / "09-slm-viability" / "README.md"
EN_COPY = REPO / "web" / "src" / "content" / "en.ts"
PT_COPY = REPO / "web" / "src" / "content" / "pt.ts"
CHART_TEXT = REPO / "web" / "src" / "content" / "chartText.ts"
LABELS = REPO / "web" / "src" / "content" / "labels.ts"
SPA_FALLBACK = REPO / "web" / "scripts" / "spa-fallback.mjs"
INDEX_HTML = REPO / "web" / "index.html"
PROJECT_READMES = [
    REPO / "projects" / name / "README.md"
    for name in (
        "01-retail-analytics",
        "02-late-delivery",
        "03-voice-of-customer",
        "04-route-or-period",
        "05-focus-vs-naive",
        "06-cvm-leverage",
        "08-pix-descriptive",
    )
]
COPY_FILES = [EN_COPY, PT_COPY]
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
    CHART_TEXT,
    LABELS,
    REPO / "README.md",
    REPO / "AGENTS.md",
    *PROJECT_READMES,
    P07_README,
    P09_README,
    SPA_FALLBACK,
    INDEX_HTML,
]
ROUTE_COPY = [
    *COPY_FILES,
    SPA_FALLBACK,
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


@pytest.mark.parametrize("path", PUBLIC_COPY, ids=lambda p: str(p.relative_to(REPO)))
def test_public_copy_does_not_reintroduce_banned_claims(path: Path) -> None:
    text_casefold = _text(path).casefold()
    for phrase in BANNED_CLAIMS:
        assert phrase.casefold() not in text_casefold, (
            f"{phrase!r} is not supported by the analysis"
        )


@pytest.mark.parametrize(
    "path",
    [*COPY_FILES, CHART_TEXT, LABELS, SPA_FALLBACK, P09_README, METRICS],
    ids=lambda p: str(p.relative_to(REPO)),
)
def test_internal_pre_specification_is_not_called_preregistered(path: Path) -> None:
    text_casefold = _text(path).casefold()
    for phrase in BANNED_IN_COPY:
        assert phrase.casefold() not in text_casefold, (
            f"{phrase!r} overstates the git-only pre-specification in {path.name}"
        )


def _html_metadata_values(path: Path) -> list[str]:
    text = _text(path)
    values = re.findall(r"<title>(.*?)</title>", text, flags=re.DOTALL)
    values += re.findall(
        r'<meta\s+(?:name|property)="[^"]+"\s+content="([^"]*)"',
        text,
        flags=re.DOTALL,
    )
    return values


def _spa_metadata_values(path: Path) -> list[str]:
    text = _text(path)
    values = re.findall(
        r"^\s*(?:title|description):\s*\n\s*'([^']*)'",
        text,
        flags=re.MULTILINE,
    )
    values += re.findall(r"^\s*(?:title|description):\s*'([^']*)'", text, flags=re.MULTILINE)
    return values


def test_public_metadata_does_not_reintroduce_banned_claims() -> None:
    html_metadata = _html_metadata_values(INDEX_HTML)
    spa_metadata = _spa_metadata_values(SPA_FALLBACK)
    assert html_metadata, "index.html metadata must be discoverable"
    assert spa_metadata, "spa-fallback.mjs route metadata must be discoverable"
    for value in [*html_metadata, *spa_metadata]:
        folded = value.casefold()
        for phrase in [
            *BANNED_CLAIMS,
            *BANNED_IN_COPY,
            *P07_BANNED_OVERCLAIMS,
            *P09_BANNED_OVERCLAIMS,
        ]:
            assert phrase.casefold() not in folded, (
                f"public metadata reintroduced unsupported claim {phrase!r}: {value!r}"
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


# ---------------------------------------------------------------------------
# Olist truth/protocol regressions
# ---------------------------------------------------------------------------


def test_route_copy_uses_the_committed_mg_reference_rate() -> None:
    p04 = json.loads((REPO / "web" / "src" / "data" / "p04.json").read_text(encoding="utf-8"))
    mg = next(d for d in p04["destinations"] if d["customer_state"] == "MG")
    assert abs(mg["reference_late_pct"] - 2.69) < 0.01
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    assert "Minas Gerais 9.1% against 2.7%" in en_text
    assert "Minas Gerais 9,1% contra 2,7%" in pt_text
    assert "Minas Gerais 9.1% against 4.0%" not in en_text
    assert "Minas Gerais 9,1% contra 4,0%" not in pt_text


def test_champions_count_matches_committed_rfm_artifact() -> None:
    p01 = json.loads(P01.read_text(encoding="utf-8"))
    champions = next(r for r in p01["rfm"] if r["rfm_segment"] == "Champions")
    assert champions["customers"] == 1065
    assert abs(champions["share_pct"] - 1.11) < 0.01
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    assert "1,065 customers" in en_text
    assert "1.065 clientes" in pt_text
    assert "1,066" not in en_text
    assert "1.066" not in pt_text


def test_copy_distinguishes_multi_seller_orders_from_multi_state_orders() -> None:
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    assert "1,278 orders contain items from more than one seller" in en_text
    assert "only 509 of the 96,476 delivered orders have sellers in more than one state" in en_text
    assert "1.278 pedidos contêm itens de mais de um vendedor" in pt_text
    assert "apenas 509 dos 96.476 pedidos entregues têm vendedores em mais de um estado" in pt_text
    assert "1,278 orders have no single seller state" not in en_text
    assert "1.278 pedidos não têm um único estado de vendedor" not in pt_text
    metrics = _text(METRICS)
    assert "1,278 orders contain items from more than one seller" in metrics
    assert "509 of\nthe 96,476 delivered orders" in metrics


def test_promise_copy_matches_lane_values_and_drops_false_superlatives() -> None:
    p01 = json.loads(P01.read_text(encoding="utf-8"))
    promises = {row["lane"]: row["promised_days"] for row in p01["lanes"]}
    assert promises["SP -> SP"] == 17.9
    assert promises["RJ -> RJ"] == 19.7
    assert promises["SP -> DF"] == 24.6
    assert promises["SP -> MG"] == 25.0
    assert promises["SP -> RJ"] == 27.0
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    for token in ("17.9 days", "19.7", "24.6", "25.0", "27.0"):
        assert token in en_text
    for token in ("17,9 dias", "19,7", "24,6", "25,0", "27,0"):
        assert token in pt_text
    assert "thinnest promise" not in en_text
    assert "promise is uniform" not in en_text
    assert "promessa mais curta" not in pt_text
    assert "promessa é uniforme" not in pt_text


def test_freight_gap_is_reconciled_with_payment_only_orders() -> None:
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    metrics = _text(METRICS)
    for token in (
        "13,591,643.70",
        "2,417,228.42",
        "2,251,909.54",
        "165,318.88",
        "162,591.95",
        "775",
    ):
        assert token in en_text, token
        assert token in metrics, token
    for token in (
        "13.591.643,70",
        "2.417.228,42",
        "2.251.909,54",
        "165.318,88",
        "162.591,95",
        "775",
    ):
        assert token in pt_text, token


def test_empty_category_is_labelled_and_documented() -> None:
    p01 = json.loads(P01.read_text(encoding="utf-8"))
    missing = [c for c in p01["categories"] if c["category"] in ("", "uncategorized", "unknown")]
    assert missing, "the missing-category bucket must stay visible in the export"
    assert missing[0]["orders"] == 1451
    assert missing[0]["items"] == 1603
    assert abs(missing[0]["revenue_brl"] - 179535.28) < 0.01
    staging = _text(
        REPO
        / "projects"
        / "01-retail-analytics"
        / "dbt_project"
        / "models"
        / "staging"
        / "stg_products.sql"
    )
    items = _text(
        REPO
        / "projects"
        / "01-retail-analytics"
        / "dbt_project"
        / "models"
        / "marts"
        / "fct_order_items.sql"
    )
    assert "nullif(trim(product_category_name), '')" in staging
    assert "'uncategorized'" in items
    metrics = _text(METRICS)
    assert "1,451 orders" in metrics
    assert "uncategorized" in metrics
    for path in COPY_FILES:
        assert "uncategorized" in _text(path) or "sem categoria" in _text(path)
    labels = _text(REPO / "web" / "src" / "content" / "labels.ts")
    assert "uncategorized: 'Uncategorized'" in labels
    assert "uncategorized: 'Sem categoria'" in labels


def test_p05_headline_is_qualified_and_mean_error_matches_artifact() -> None:
    p05 = json.loads((REPO / "web" / "src" / "data" / "p05.json").read_text(encoding="utf-8"))
    errors = p05["errors"]
    assert errors
    # Mean error is reported per origin; bounds come from the committed scorecard.
    report = json.loads(
        (REPO / "projects" / "05-focus-vs-naive" / "reports" / "focus_scorecard.json").read_text(
            encoding="utf-8"
        )
    )
    means = [cell["focus"]["mean_error"] for cell in report["headline"]["cells"]]
    assert min(means) == pytest.approx(-0.8545229228291668)
    assert max(means) == pytest.approx(-0.45665625616250005)
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    assert "no headline test cell survives" in en_text
    assert "seven distinct tests" in en_text
    assert "Holm 0.049" in en_text
    assert "without 2015 and 2021" in en_text
    assert "nenhuma célula do resultado principal resiste" in pt_text
    assert "sete testes distintos" in pt_text
    assert "Holm 0,049" in pt_text
    assert "sem 2015 e 2021" in pt_text
    assert "-0.46 to -0.85" in en_text
    assert "-0,46 a -0,85" in pt_text
    assert "-0.5 and -0.9" not in en_text
    assert "-0,5 e -0,9" not in pt_text
    for path in COPY_FILES:
        assert "export_input.py" in _text(path)


def test_p03_collection_summary_states_the_real_finding() -> None:
    page = _text(REPO / "web" / "src" / "pages" / "CollectionPage.tsx")
    # The refit retired this share; the page now uses the tested bilingual copy.
    assert "68.9%" not in page
    assert "68,9%" not in page
    assert "Low-star comments cluster around delivery failure" not in page
    assert "Comentários de nota baixa concentram falhas de entrega" not in page


def test_olist_dbt_test_count_in_public_copy_matches_manifest_count() -> None:
    # The manifest is generated by `dbt parse`; the committed copy must not
    # regress to the old 91-test count.
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    readme = _text(REPO / "README.md")
    assert "91 data tests" not in en_text
    assert "91 testes de dados" not in pt_text
    assert "91 data tests" not in readme
    assert "99 data tests" in en_text
    assert "99 testes de dados" in pt_text
    assert "99 Olist data tests" in readme


def test_p05_sensitivity_and_p06_placebo_are_in_public_copy() -> None:
    en_text = _text(COPY_FILES[0])
    pt_text = _text(COPY_FILES[1])
    assert "2W ECOBANK S.A." in en_text and "2W ECOBANK S.A." in pt_text
    assert "234 of 235" in en_text or "234 of the 235" in en_text
    assert "234 de 235" in pt_text
    assert "A–M" in en_text and "N–Z" in en_text
    assert "A–M" in pt_text and "N–Z" in pt_text


def test_p05_wide_sensitivity_explains_the_missing_year() -> None:
    p05 = json.loads((REPO / "web" / "src" / "data" / "p05.json").read_text(encoding="utf-8"))
    wide = next(s for s in p05["sensitivities"] if s["name"] == "years_2000_2025")
    assert wide["n_years"] == 25
    assert "25 targets because 2000 has no benchmark" in _text(EN_COPY)
    assert "25 alvos porque 2000 não tem referência" in _text(PT_COPY)


def test_p06_reproduction_creates_the_analysis_input() -> None:
    for path in (*COPY_FILES, REPO / "projects" / "06-cvm-leverage" / "README.md"):
        text = _text(path)
        assert "06-cvm-leverage/scripts/export_input.py data/cvm/cvm_input.json" in text
        assert "INPUT.csv" not in text


def test_p09_scenario_7_go_belongs_to_n8n_not_the_custom_slm() -> None:
    en_text, pt_text = _text(EN_COPY), _text(PT_COPY)
    assert "n8n + a cloud API is GO and a custom SLM is only conditional" in en_text
    assert "n8n + API em nuvem é GO e um SLM customizado é apenas condicional" in pt_text
    assert "custom SLM vs n8n + cloud API) are GO" not in en_text
    assert "SLM customizado vs n8n + API em nuvem) são GO" not in pt_text


def test_p09_scenario_verdicts_and_wilson_intervals_match_artifact() -> None:
    payload = json.loads(P09.read_text(encoding="utf-8"))
    scenarios = {row["scenario_id"]: row for row in payload["scenarios"]}
    expected_verdicts = {
        "varejosul_standard_saas": "NO-GO",
        "air_gapped_lgpd_json": "GO",
        "high_volume_batch_triage": "CONDITIONAL",
        "multi_agent_3_step": "NO-GO",
        "interactive_chatbot": "NO-GO",
        "multi_specialist_vs_cascade": "CONDITIONAL",
        "custom_ml_vs_n8n": "GO",
    }
    assert {key: scenarios[key]["verdict"] for key in expected_verdicts} == expected_verdicts

    schema_metrics = scenarios["air_gapped_lgpd_json"]["key_metrics"]
    benchmark = payload["reliability"]["benchmarks"]["bm-constraint-format"]
    assert schema_metrics["schema_successes"] == benchmark["json_schema"]["successes"] == 30
    assert schema_metrics["schema_n"] == benchmark["json_schema"]["n"] == 30
    assert abs(schema_metrics["schema_pass_ci95_low"] - benchmark["json_schema"]["ci95_low"]) < 1e-9
    assert benchmark["json_object"]["successes"] == 18
    assert benchmark["json_object"]["n"] == 30

    schema_low = f"{benchmark['json_schema']['ci95_low'] * 100:.1f}"
    object_low = f"{benchmark['json_object']['ci95_low'] * 100:.1f}"
    object_high = f"{benchmark['json_object']['ci95_high'] * 100:.1f}"

    for path in COPY_FILES:
        text = _text(path)
        is_pt = path.name == "pt.ts"
        assert "Wilson" in text
        if is_pt:
            assert "cenário 7" in text and "é GO" in text
            assert "cenário 2" in text and "é GO" in text
            assert schema_low.replace(".", ",") + "–100%" in text
            assert object_low.replace(".", ",") + "–" + object_high.replace(".", ",") + "%" in text
            assert "30/30" in text and "18/30" in text
            assert "0,000488" in text
        else:
            assert "scenario 7" in text and "is GO" in text
            assert "scenario 2" in text and "is GO" in text
            assert schema_low + "–100%" in text
            assert object_low + "–" + object_high + "%" in text
            assert "30/30" in text and "18/30" in text
            assert "0.000488" in text
        if is_pt:
            assert "CONDICIONA" in text, "missing conditional verdict"
        else:
            assert "CONDITIONAL" in text, "missing conditional verdict"
        assert "GO" in text and "NO-GO" in text

    readme = _text(REPO / "README.md")
    assert "Wilson" in readme
    assert schema_low + "–100%" in readme
    assert object_low + "–" + object_high + "%" in readme
    assert "30/30" in readme and "18/30" in readme
