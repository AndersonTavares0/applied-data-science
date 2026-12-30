-- One row per company x fiscal year x statement scope (consolidated or individual), built from
-- the filing that decision 0011 selects. See docs/metrics.md, "Interest coverage and leverage".
--
-- Which filing: only lines from the file of their own fiscal year (ORDEM_EXERC = ULTIMO), as the
-- decision says. For each company, scope and year the latest period end wins (a handful of
-- companies file a short transition period in the same year), then the highest VERSAO.
-- Which value: if a filing repeats an account with different values, the account is ambiguous
-- and left NULL rather than guessed; `ambiguous_accounts` counts them.
with own_year as (
    select *
    from {{ ref('stg_cvm_statement_lines') }}
    where is_own_year
      and amount is not null
      and cd_cvm is not null
      and statement_scope is not null
),

latest_filing as (
    select cd_cvm, statement_scope, fiscal_year, reference_date, versao
    from (
        select
            cd_cvm, statement_scope, fiscal_year, reference_date, versao,
            row_number() over (
                partition by cd_cvm, statement_scope, fiscal_year
                order by reference_date desc, versao desc
            ) as filing_rank
        from (select distinct cd_cvm, statement_scope, fiscal_year, reference_date, versao from own_year) f
    ) ranked
    where filing_rank = 1
),

accounts as (
    select
        l.cd_cvm,
        l.statement_scope,
        l.fiscal_year,
        l.account_code,
        max(l.company_name)                                   as company_name,
        max(l.cnpj)                                           as cnpj,
        max(l.versao)                                         as versao,
        count(distinct l.amount)                              as distinct_amounts,
        min(l.amount)                                         as amount
    from own_year l
    join latest_filing f
      on f.cd_cvm = l.cd_cvm
     and f.statement_scope = l.statement_scope
     and f.fiscal_year = l.fiscal_year
     and f.reference_date = l.reference_date
     and f.versao = l.versao
    group by 1, 2, 3, 4
),

pivoted as (
    select
        cd_cvm,
        statement_scope,
        fiscal_year,
        max(company_name)                                                    as company_name,
        max(cnpj)                                                            as cnpj,
        max(versao)                                                          as source_versao,
        count(*) filter (where distinct_amounts > 1)                         as ambiguous_accounts,
        count(*) filter (where distinct_amounts > 1
                           and account_code in ('2.01.04', '2.02.01'))       as ambiguous_debt_accounts,
        max(amount) filter (where account_code = '1'       and distinct_amounts = 1) as total_assets,
        max(amount) filter (where account_code = '2'       and distinct_amounts = 1) as total_liabilities_and_equity,
        max(amount) filter (where account_code = '3.05'    and distinct_amounts = 1) as ebit,
        -(max(amount) filter (where account_code = '3.06.02' and distinct_amounts = 1)) as financial_expenses,
        max(amount) filter (where account_code = '2.01.04' and distinct_amounts = 1) as short_term_debt,
        max(amount) filter (where account_code = '2.02.01' and distinct_amounts = 1) as long_term_debt
    from accounts
    group by 1, 2, 3
)

select
    p.cd_cvm::text || '|' || p.fiscal_year::text || '|' || p.statement_scope as company_year_key,
    p.cd_cvm,
    p.fiscal_year,
    p.statement_scope,
    p.company_name,
    p.cnpj,
    c.sector,
    {{ cvm_is_financial_or_holding('c.sector') }}                            as is_financial_or_holding,
    p.source_versao,
    p.ambiguous_accounts,
    p.total_assets,
    p.total_liabilities_and_equity,
    p.ebit,
    p.financial_expenses,
    -- An ambiguous loan account is unknown, not zero, so the sum is unknown too. A loan account
    -- the filing does not carry counts as zero when the other one is there.
    case
        when p.ambiguous_debt_accounts > 0 then null
        when p.short_term_debt is null and p.long_term_debt is null then null
        else coalesce(p.short_term_debt, 0) + coalesce(p.long_term_debt, 0)
    end                                                                      as gross_debt,
    case
        when p.ambiguous_debt_accounts > 0 then null
        when p.short_term_debt is null and p.long_term_debt is null then null
        else (coalesce(p.short_term_debt, 0) + coalesce(p.long_term_debt, 0))
             / nullif(p.total_assets, 0)
    end                                                                      as leverage,
    -- No coverage when financial expenses are not a cost (zero or positive): decision 0011.
    case when p.financial_expenses > 0 then p.ebit / p.financial_expenses end as interest_coverage
from pivoted p
left join {{ ref('stg_cvm_companies') }} c using (cd_cvm)
