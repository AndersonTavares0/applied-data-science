"""Extract the code excerpts shown in the detailed reading of each project.

Each excerpt is named by its file, the text of its first line and its length, so it
follows the code when lines move. ``--check`` fails when the committed JSON no longer
matches the source, which is what CI runs.

    uv run python web/scripts/export_snippets.py [--check]
"""

from __future__ import annotations

import argparse
import json
import sys
import textwrap
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "web" / "src" / "story" / "snippets.json"
MARTS = "projects/01-retail-analytics/dbt_project/models/marts/"
TESTS = "projects/01-retail-analytics/dbt_project/tests/"
FEATURES = "projects/02-late-delivery/src/late_delivery/features.py"
VOICE = "projects/03-voice-of-customer/src/voice/"
ROUTE = "projects/04-route-or-period/src/route_period/estimate.py"
SCORE = "projects/05-focus-vs-naive/src/focus_score/score.py"
CVM = "projects/06-cvm-leverage/src/cvm_leverage/estimate.py"
RELIABILITY = "projects/07-pipeline-reliability/src/reliability/"
TCO = "projects/09-slm-viability/src/slm_viability/tco.py"

# id: (Portuguese title, English title, file, text that starts the first line, lines)
SNIPPETS: dict[str, tuple[str, str, str, str, int]] = {
    "lateRule": (
        "A regra do atraso, em dias inteiros",
        "The lateness rule, in whole days",
        MARTS + "fct_orders.sql",
        "case\n            when o.delivered_to_customer_at is not null",
        4,
    ),
    "quarter": (
        "O trimestre vem da data da compra",
        "The quarter comes from the purchase date",
        MARTS + "mart_seller_route_quarter.sql",
        "select\n        s.seller_id,\n        sel.state",
        7,
    ),
    "sellerBootstrap": (
        "A margem de erro, sorteando vendedores",
        "The margin of error, resampling sellers",
        ROUTE,
        'values = gaps["gap"].to_numpy()',
        4,
    ),
    "periodSplit": (
        "Dentro e fora dos dois trimestres",
        "Inside and outside the two quarters",
        ROUTE,
        "inside = (quarter >= pd.Timestamp(episode[0]))",
        4,
    ),
    "oneRowPerOrder": (
        "Somar por pedido antes de juntar",
        "Add up per order before joining",
        MARTS + "fct_orders.sql",
        "items as (",
        26,
    ),
    "lateTest": (
        "O teste que encontrou o erro",
        "The test that found the error",
        TESTS + "assert_late_orders_are_later_than_estimate.sql",
        "select\n    order_id,\n    days_late",
        12,
    ),
    "latestReview": (
        "Uma nota por pedido: a mais recente",
        "One score per order: the latest",
        MARTS + "fct_orders.sql",
        "reviews as (",
        20,
    ),
    "promise": (
        "Simular um prazo maior sem mexer na entrega",
        "Simulating a longer promise without touching the delivery",
        MARTS + "mart_late_delivery_by_lane.sql",
        "round(100.0 * count(*) filter (where days_late >= 4)",
        4,
    ),
    "allowList": (
        "O teste que protege a lista",
        "The test that protects the list",
        "projects/02-late-delivery/tests/test_modeling.py",
        "def test_feature_contract_is_allow_list",
        6,
    ),
    "temporalSplit": (
        "Treinar no passado, com três meses de folga",
        "Training on the past, with a three-month gap",
        FEATURES,
        "cutoff_at = pd.Timestamp(cutoff)\n    train_end",
        6,
    ),
    "capacity": (
        "Quantos atrasos cabem na lista de revisão",
        "How many late orders fit in the review list",
        FEATURES,
        "k = max(1, int(round(n * capacity)))",
        9,
    ),
    "stateRule": (
        "A regra simples: taxa de atraso do estado",
        "The simple rule: the state's late rate",
        FEATURES,
        "prior = prevalence_baseline(train)",
        5,
    ),
    "normalizeText": (
        "A limpeza do texto",
        "Cleaning the text",
        VOICE + "text.py",
        "value = str(text).lower()",
        7,
    ),
    "topicModel": (
        "O modelo só vê o texto",
        "The model only sees the text",
        VOICE + "topics.py",
        "vectorizer = build_vectorizer()\n    matrix",
        9,
    ),
    "fourTopics": (
        "A mesma análise, com quatro assuntos",
        "The same analysis, with four subjects",
        "projects/03-voice-of-customer/scripts/analyze_reviews.py",
        "vectorizer_k4, model_k4, weights_k4 = fit_topic_model(",
        4,
    ),
    "proportions": (
        "A diferença entre duas parcelas e sua margem",
        "The difference between two shares and its margin",
        VOICE + "stats.py",
        "p1 = k1 / n1",
        4,
    ),
    "lookahead": (
        "O teste que impede ver o futuro",
        "The test that forbids seeing the future",
        TESTS + "assert_no_benchmark_lookahead.sql",
        "select u.forecast_key, u.benchmark, u.origin_date",
        9,
    ),
    "rmse": (
        "Como resumo 24 erros em um número",
        "How I sum up 24 errors in one number",
        SCORE,
        "err = np.asarray(err, dtype=float)",
        6,
    ),
    "holm": (
        "A correção para oito comparações",
        "The correction for eight comparisons",
        SCORE,
        "def holm(p_values: list[float])",
        10,
    ),
    "coverage": (
        "A cobertura de juros no banco",
        "Interest coverage in the database",
        MARTS + "fct_company_year.sql",
        "-- No coverage when financial expenses are not a cost",
        2,
    ),
    "balance": (
        "O teste do balanço",
        "The balance test",
        TESTS + "assert_cvm_balance_sheet_balances.sql",
        "select company_year_key, total_assets",
        5,
    ),
    "panel": (
        "Quem entra na comparação",
        "Who enters the comparison",
        CVM,
        'both = w[w["in_start"] & w["in_end"]]',
        4,
    ),
    "permutation": (
        "Quantas vezes o acaso faria igual",
        "How often chance would do the same",
        CVM,
        "perm = np.empty(n_perm)",
        7,
    ),
    "fingerprint": (
        "A impressão digital das tabelas",
        "The fingerprint of the tables",
        RELIABILITY + "fingerprint.py",
        "digest = hashlib.sha256()",
        22,
    ),
    "stages": (
        "As etapas de verificação, em ordem",
        "The verification stages, in order",
        RELIABILITY + "harness.py",
        "verification_stages: list",
        24,
    ),
    "badScore": (
        "Como coloco a nota inválida",
        "How I plant the invalid score",
        RELIABILITY + "harness.py",
        'rows[0]["review_score"] = "9"',
        1,
    ),
    "interval": (
        "O intervalo exato",
        "The exact interval",
        RELIABILITY + "stats.py",
        "lower = 0.0 if k == 0 else float(beta.ppf",
        3,
    ),
    "monthlyCost": (
        "O custo mensal da GPU",
        "The monthly cost of the GPU",
        TCO,
        "idle_power_monthly = nodes * (idle_w",
        8,
    ),
    "breakeven": (
        "O ponto de empate",
        "The break-even point",
        TCO,
        "net_savings_per_1m = blended_api_rate_usd_per_1m",
        4,
    ),
}


def extract() -> dict[str, dict[str, object]]:
    out: dict[str, dict[str, object]] = {}
    for key, (pt, en, path, first, size) in SNIPPETS.items():
        text = (REPO / path).read_text(encoding="utf-8")
        at = text.find(first)
        if at < 0:
            raise SystemExit(f"{key}: {first!r} is no longer in {path}")
        start = text.count("\n", 0, at) + 1
        lines = text.splitlines()[start - 1 : start - 1 + size]
        out[key] = {
            "title": {"pt": pt, "en": en},
            "path": path,
            "start": start,
            "end": start + size - 1,
            "code": textwrap.dedent("\n".join(lines)).strip("\n"),
        }
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    payload = json.dumps(extract(), ensure_ascii=False, indent=1) + "\n"
    if args.check:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != payload:
            print("snippets.json is out of date; run web/scripts/export_snippets.py")
            return 1
        print("snippets.json matches the repository")
        return 0
    OUT.write_text(payload, encoding="utf-8")
    print(f"wrote {OUT.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
