var e={lateRule:{title:{pt:`A regra do atraso, em dias inteiros`,en:`The lateness rule, in whole days`},path:`projects/01-retail-analytics/dbt_project/models/marts/fct_orders.sql`,start:120,end:123,code:`case
    when o.delivered_to_customer_at is not null
        then o.delivered_to_customer_at::date - o.estimated_delivery_at::date
end as days_late,`},quarter:{title:{pt:`O trimestre vem da data da compra`,en:`The quarter comes from the purchase date`},path:`projects/01-retail-analytics/dbt_project/models/marts/mart_seller_route_quarter.sql`,start:38,end:44,code:`select
    s.seller_id,
    sel.state                                    as seller_state,
    o.customer_state,
    date_trunc('quarter', o.purchased_at)::date  as purchase_quarter,
    o.is_late`},sellerBootstrap:{title:{pt:`A margem de erro, sorteando vendedores`,en:`The margin of error, resampling sellers`},path:`projects/04-route-or-period/src/route_period/estimate.py`,start:94,end:97,code:`values = gaps["gap"].to_numpy()
harmonic_weights = (gaps["n_dest"] * gaps["n_base"]) / (gaps["n_dest"] + gaps["n_base"])
rng = np.random.default_rng(seed)
draws = values[rng.integers(0, len(values), size=(n_boot, len(values)))].mean(axis=1)`},periodSplit:{title:{pt:`Dentro e fora dos dois trimestres`,en:`Inside and outside the two quarters`},path:`projects/04-route-or-period/src/route_period/estimate.py`,start:203,end:206,code:`inside = (quarter >= pd.Timestamp(episode[0])) & (quarter <= pd.Timestamp(episode[1]))
sub["period"] = np.where(inside, "episode", "reference")
sub = sub[inside | (quarter >= pd.Timestamp(reference_start))]
index = pd.MultiIndex.from_product([destinations, ("episode", "reference")])`},oneRowPerOrder:{title:{pt:`Somar por pedido antes de juntar`,en:`Add up per order before joining`},path:`projects/01-retail-analytics/dbt_project/models/marts/fct_orders.sql`,start:31,end:56,code:`items as (

    select
        order_id,
        count(*)                   as item_count,
        count(distinct product_id) as product_count,
        count(distinct seller_id)  as seller_count,
        sum(price)                 as items_value,
        sum(freight_value)         as freight_value

    from {{ ref('stg_order_items') }}
    group by order_id

),

payments as (

    select
        order_id,
        count(*)           as payment_count,
        sum(payment_value) as order_value

    from {{ ref('stg_order_payments') }}
    group by order_id

),`},lateTest:{title:{pt:`O teste que encontrou o erro`,en:`The test that found the error`},path:`projects/01-retail-analytics/dbt_project/tests/assert_late_orders_are_later_than_estimate.sql`,start:13,end:24,code:`select
    order_id,
    days_late,
    is_late
from {{ ref('fct_orders') }}
where
    -- flagged late, but the number says otherwise
    (is_late is true  and (days_late is null or days_late <= 0))
    -- flagged on time, but the number says otherwise
    or (is_late is false and (days_late is null or days_late > 0))
    -- a number with no flag at all
    or (days_late is not null and is_late is null)`},latestReview:{title:{pt:`Uma nota por pedido: a mais recente`,en:`One score per order: the latest`},path:`projects/01-retail-analytics/dbt_project/models/marts/fct_orders.sql`,start:64,end:83,code:`reviews as (

    select
        order_id,
        review_score

    from (
        select
            order_id,
            review_score,
            row_number() over (
                partition by order_id
                order by review_created_at desc nulls last, review_id desc
            ) as rn

        from {{ ref('stg_order_reviews') }}
    ) ranked
    where rn = 1

),`},promise:{title:{pt:`Simular um prazo maior sem mexer na entrega`,en:`Simulating a longer promise without touching the delivery`},path:`projects/01-retail-analytics/dbt_project/models/marts/mart_late_delivery_by_lane.sql`,start:119,end:122,code:`round(100.0 * count(*) filter (where days_late >= 4) / count(*), 2)
                                                                as late_pct_if_promise_plus3,
round(100.0 * count(*) filter (where days_late >= 8) / count(*), 2)
                                                                as late_pct_if_promise_plus7`},allowList:{title:{pt:`O teste que protege a lista`,en:`The test that protects the list`},path:`projects/02-late-delivery/tests/test_modeling.py`,start:45,end:50,code:`def test_feature_contract_is_allow_list_and_excludes_post_purchase_columns() -> None:
    assert set(FEATURES).isdisjoint(FORBIDDEN_FEATURES)
    assert TARGET not in FEATURES
    assert TARGET in FORBIDDEN_FEATURES
    assert "order_status" in FORBIDDEN_FEATURES
    assert "delivered_to_customer_at" in FORBIDDEN_FEATURES`},temporalSplit:{title:{pt:`Treinar no passado, com três meses de folga`,en:`Training on the past, with a three-month gap`},path:`projects/02-late-delivery/src/late_delivery/features.py`,start:121,end:126,code:`cutoff_at = pd.Timestamp(cutoff)
train_end = cutoff_at - pd.DateOffset(months=maturity_months)

is_train = (purchased_at < train_end) & (delivered_at < cutoff_at)
is_test = purchased_at >= cutoff_at
return delivered.loc[is_train].copy(), delivered.loc[is_test].copy()`},capacity:{title:{pt:`Quantos atrasos cabem na lista de revisão`,en:`How many late orders fit in the review list`},path:`projects/02-late-delivery/src/late_delivery/features.py`,start:268,end:276,code:`k = max(1, int(round(n * capacity)))
order = np.argsort(-score, kind="stable")
selected = truth[order[:k]]
late_total = int(truth.sum())
prevalence = late_total / n
hits = int(selected.sum())
precision = hits / k
recall = hits / late_total if late_total else 0.0
lift = precision / prevalence if prevalence else 0.0`},stateRule:{title:{pt:`A regra simples: taxa de atraso do estado`,en:`The simple rule: the state's late rate`},path:`projects/02-late-delivery/src/late_delivery/features.py`,start:212,end:216,code:`prior = prevalence_baseline(train)
prior_weight = 100.0
grouped = train.groupby("customer_state")[TARGET].agg(["sum", "count"])
rates = (grouped["sum"] + prior_weight * prior) / (grouped["count"] + prior_weight)
return test["customer_state"].map(rates).fillna(prior).to_numpy(dtype=float)`},normalizeText:{title:{pt:`A limpeza do texto`,en:`Cleaning the text`},path:`projects/03-voice-of-customer/src/voice/text.py`,start:56,end:62,code:`value = str(text).lower()
value = re.sub(r"https?://\\S+|www\\.\\S+", " ", value)
value = re.sub(r"\\d+", " ", value)
value = re.sub(r"[^\\w\\s]", " ", value, flags=re.UNICODE)
value = value.replace("_", " ")
value = _fold_accents(value)
tokens = value.split()`},topicModel:{title:{pt:`O modelo só vê o texto`,en:`The model only sees the text`},path:`projects/03-voice-of-customer/src/voice/topics.py`,start:48,end:56,code:`vectorizer = build_vectorizer()
matrix = vectorizer.fit_transform(texts)
model = LatentDirichletAllocation(
    n_components=n_topics,
    random_state=seed,
    learning_method="batch",
    max_iter=max_iter,
)
weights = model.fit_transform(matrix)`},fourTopics:{title:{pt:`A mesma análise, com quatro assuntos`,en:`The same analysis, with four subjects`},path:`projects/03-voice-of-customer/scripts/analyze_reviews.py`,start:288,end:291,code:`vectorizer_k4, model_k4, weights_k4 = fit_topic_model(texts, n_topics=4, seed=SEED, max_iter=30)
check_topic_anchors(top_terms(vectorizer_k4, model_k4, n=12), K4_ANCHORS)
corpus_k4 = corpus.assign(topic=weights_k4.argmax(axis=1))
grouped_k4 = group_prevalence(corpus_k4, weights_k4, K4_GROUPS)`},proportions:{title:{pt:`A diferença entre duas parcelas e sua margem`,en:`The difference between two shares and its margin`},path:`projects/03-voice-of-customer/src/voice/stats.py`,start:25,end:28,code:`p1 = k1 / n1
p2 = k2 / n2
diff = p1 - p2
se = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)`},lookahead:{title:{pt:`O teste que impede ver o futuro`,en:`The test that forbids seeing the future`},path:`projects/01-retail-analytics/dbt_project/tests/assert_no_benchmark_lookahead.sql`,start:25,end:33,code:`select u.forecast_key, u.benchmark, u.origin_date, u.ref_month
from used as u
left join {{ ref('stg_ibge_ipca_release') }} as r on r.reference_month = u.ref_month
where u.ref_month is null
   or case
          when u.uses_approx_rule
              then cast(u.ref_month + interval '1 month' + interval '9 days' as date)
          else coalesce(r.release_date, cast(u.ref_month + interval '1 month' + interval '9 days' as date))
      end >= u.origin_date`},rmse:{title:{pt:`Como resumo 24 erros em um número`,en:`How I sum up 24 errors in one number`},path:`projects/05-focus-vs-naive/src/focus_score/score.py`,start:39,end:44,code:`err = np.asarray(err, dtype=float)
return {
    "rmse": float(np.sqrt(np.mean(err**2))),
    "mae": float(np.mean(np.abs(err))),
    "mean_error": float(np.mean(err)),
}`},holm:{title:{pt:`A correção para oito comparações`,en:`The correction for eight comparisons`},path:`projects/05-focus-vs-naive/src/focus_score/score.py`,start:131,end:140,code:`def holm(p_values: list[float]) -> list[float]:
    """Holm step-down adjusted p-values, returned in the input order."""
    m = len(p_values)
    order = np.argsort(p_values)
    adj = [0.0] * m
    running = 0.0
    for rank, i in enumerate(order):
        running = max(running, (m - rank) * p_values[i])
        adj[i] = min(1.0, running)
    return adj`},coverage:{title:{pt:`A cobertura de juros no banco`,en:`Interest coverage in the database`},path:`projects/01-retail-analytics/dbt_project/models/marts/fct_company_year.sql`,start:102,end:103,code:`-- No coverage when financial expenses are not a cost (zero or positive): decision 0011.
case when p.financial_expenses > 0 then p.ebit / p.financial_expenses end as interest_coverage`},balance:{title:{pt:`O teste do balanço`,en:`The balance test`},path:`projects/01-retail-analytics/dbt_project/tests/assert_cvm_balance_sheet_balances.sql`,start:12,end:16,code:`select company_year_key, total_assets, total_liabilities_and_equity
from {{ ref('fct_company_year') }}
where total_assets is not null
  and total_liabilities_and_equity is not null
  and abs(total_assets - total_liabilities_and_equity) > 1`},panel:{title:{pt:`Quem entra na comparação`,en:`Who enters the comparison`},path:`projects/06-cvm-leverage/src/cvm_leverage/estimate.py`,start:83,end:86,code:`both = w[w["in_start"] & w["in_end"]]
cov = both[both["cov_start"].notna() & both["cov_end"].notna()]
panel = cov[cov["leverage"].notna()].copy()
panel["change"] = panel["cov_end"] - panel["cov_start"]`},permutation:{title:{pt:`Quantas vezes o acaso faria igual`,en:`How often chance would do the same`},path:`projects/06-cvm-leverage/src/cvm_leverage/estimate.py`,start:200,end:206,code:`perm = np.empty(n_perm)
for i in range(n_perm):
    lab = high.copy()
    for g in groups:
        lab[g] = rng.permutation(high[g])
    perm[i] = _stat(y, lab, strata, min_cell)
p = (np.sum(np.abs(perm) >= abs(obs) - 1e-12) + 1) / (n_perm + 1)`},fingerprint:{title:{pt:`A impressão digital das tabelas`,en:`The fingerprint of the tables`},path:`projects/07-pipeline-reliability/src/reliability/fingerprint.py`,start:54,end:75,code:`digest = hashlib.sha256()

for table_name in sorted(table_rows):
    columns, rows = table_rows[table_name]
    col_order = sorted(range(len(columns)), key=lambda idx: columns[idx])
    sorted_cols = [columns[idx] for idx in col_order]

    digest.update(f"TABLE:{table_name}\\n".encode())
    digest.update(
        json.dumps(sorted_cols, ensure_ascii=False, separators=(",", ":")).encode() + b"\\n"
    )

    serialised_rows = sorted(
        json.dumps(
            [_canonical_value(row[idx]) for idx in col_order],
            ensure_ascii=False,
            separators=(",", ":"),
        )
        for row in rows
    )
    for row_json in serialised_rows:
        digest.update(row_json.encode() + b"\\n")`},stages:{title:{pt:`As etapas de verificação, em ordem`,en:`The verification stages, in order`},path:`projects/07-pipeline-reliability/src/reliability/harness.py`,start:396,end:419,code:`verification_stages: list[tuple[str, list[tuple[list[str], Path]]]] = [
    (
        "lint",
        [
            (["uv", "run", "ruff", "check", "."], repo_root),
            (["uv", "run", "ruff", "format", "--check", "."], repo_root),
        ],
    ),
    ("pytest", [(["uv", "run", "pytest"], repo_root)]),
    (
        "offline_contract",
        [
            (
                ["uv", "run", "python", "web/scripts/export_data.py", "--check", "--offline"],
                repo_root,
            )
        ],
    ),
    ("dbt_ci", [(["uv", "run", "python", "tasks.py", "dbt-ci"], repo_root)]),
    (
        "backup_verify",
        [(["uv", "run", "python", "tasks.py", "db-backup-verify", "--via-docker"], repo_root)],
    ),
]`},badScore:{title:{pt:`Como coloco a nota inválida`,en:`How I plant the invalid score`},path:`projects/07-pipeline-reliability/src/reliability/harness.py`,start:482,end:482,code:`rows[0]["review_score"] = "9"`},interval:{title:{pt:`O intervalo exato`,en:`The exact interval`},path:`projects/07-pipeline-reliability/src/reliability/stats.py`,start:39,end:41,code:`lower = 0.0 if k == 0 else float(beta.ppf(alpha / 2.0, k, n - k + 1))
upper = 1.0 if k == n else float(beta.ppf(1.0 - alpha / 2.0, k + 1, n - k))
return (round(lower, 4), round(upper, 4))`},monthlyCost:{title:{pt:`O custo mensal da GPU`,en:`The monthly cost of the GPU`},path:`projects/09-slm-viability/src/slm_viability/tco.py`,start:88,end:95,code:`idle_power_monthly = nodes * (idle_w * DAEMON_HOURS_PER_MONTH / 1000.0) * elec_rate
active_power_monthly = (
    nodes * (load_w - idle_w) * util * (DAEMON_HOURS_PER_MONTH / 1000.0) * elec_rate
)
power_monthly = idle_power_monthly + active_power_monthly
ops_scale = 1.0 + MULTI_NODE_OPS_AMORTIZATION * (nodes - 1)
ops_monthly = ops_hours_per_month * ops_scale * hourly_rate
total_monthly = capex_monthly + power_monthly + ops_monthly`},breakeven:{title:{pt:`O ponto de empate`,en:`The break-even point`},path:`projects/09-slm-viability/src/slm_viability/tco.py`,start:115,end:118,code:`net_savings_per_1m = blended_api_rate_usd_per_1m - marginal_edge_usd_per_1m
if net_savings_per_1m <= 0:
    return None
return round(fixed_monthly_usd / net_savings_per_1m, 2)`}};export{e as default};