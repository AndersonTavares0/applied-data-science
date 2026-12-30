-- Grain: target year x origin (Jan/Apr/Jul/Oct) x baseCalculo. See docs/decisions/0010.
-- Origin = first survey date on or after the 15th of the origin month. Benchmarks use only
-- IPCA months released strictly before the origin date.
with realised as (
    select
        cast(extract(year from reference_month) as integer)        as target_year,
        (exp(sum(ln(1 + ipca_pct / 100))) - 1) * 100               as realised_pct
    from {{ ref('stg_sgs_ipca') }}
    group by 1
    having count(*) = 12
),

origins as (
    select
        f.target_year,
        o.origin_month,
        f.base_calculo,
        min(f.survey_date) as origin_date
    from {{ ref('stg_focus_annual') }} as f
    cross join (values (1), (4), (7), (10)) as o (origin_month)
    where f.indicator = 'IPCA'
      and f.survey_date >= make_date(f.target_year, o.origin_month, 15)
      and f.survey_date < make_date(f.target_year + 1, 1, 1)
    group by 1, 2, 3
),

forecast as (
    select o.target_year, o.origin_month, o.base_calculo, o.origin_date, f.median_pct
    from origins as o
    inner join {{ ref('stg_focus_annual') }} as f
        on f.target_year = o.target_year
       and f.base_calculo = o.base_calculo
       and f.survey_date = o.origin_date
       and f.indicator = 'IPCA'
),

joined as (
    select
        fc.*,
        r.realised_pct,
        last12.reference_month      as bench_last12m_ref_month,
        last12.ipca_12m_pct         as bench_last12m_pct,
        last12.release_date         as bench_last12m_release_date,
        last12.release_is_approximate as bench_last12m_release_approx,
        prev.reference_month        as bench_prev_year_ref_month,
        prev_year.realised_pct      as bench_prev_year_pct,
        prev.release_date           as bench_prev_year_release_date,
        prev.release_is_approximate as bench_prev_year_release_approx,
        last12_approx.reference_month as bench_last12m_approx_ref_month,
        last12_approx.ipca_12m_pct    as bench_last12m_approx_pct,
        prev_approx.reference_month   as bench_prev_year_approx_ref_month,
        prev_year_approx.realised_pct as bench_prev_year_approx_pct
    from forecast as fc
    inner join realised as r on r.target_year = fc.target_year
    left join lateral (
        select d.*
        from {{ ref('dim_ipca_release') }} as d
        where d.release_date < fc.origin_date and d.ipca_12m_pct is not null
        order by d.reference_month desc
        limit 1
    ) as last12 on true
    -- Previous calendar year's IPCA is known once December is released. If that is not
    -- before the origin, the benchmark is left empty rather than leaked.
    left join {{ ref('dim_ipca_release') }} as prev
        on prev.reference_month = make_date(fc.target_year - 1, 12, 1)
       and prev.release_date < fc.origin_date
    left join realised as prev_year
        on prev_year.target_year = fc.target_year - 1
       and prev.reference_month is not null
    -- Sensitivity fixed in decision 0010: approximate every release as day 10 of the
    -- following month, ignoring the IBGE calendar where it exists. Same no-lookahead rule.
    left join lateral (
        select d.*
        from {{ ref('dim_ipca_release') }} as d
        where cast(d.reference_month + interval '1 month' + interval '9 days' as date)
              < fc.origin_date
          and d.ipca_12m_pct is not null
        order by d.reference_month desc
        limit 1
    ) as last12_approx on true
    left join {{ ref('dim_ipca_release') }} as prev_approx
        on prev_approx.reference_month = make_date(fc.target_year - 1, 12, 1)
       and cast(prev_approx.reference_month + interval '1 month' + interval '9 days' as date)
           < fc.origin_date
    left join realised as prev_year_approx
        on prev_year_approx.target_year = fc.target_year - 1
       and prev_approx.reference_month is not null
)

select
    target_year || '|' || origin_month || '|' || base_calculo   as forecast_key,
    target_year,
    origin_month,
    base_calculo,
    origin_date,
    median_pct                                                  as focus_median_pct,
    realised_pct,
    bench_last12m_pct,
    bench_last12m_ref_month,
    bench_last12m_release_date,
    bench_last12m_release_approx,
    bench_prev_year_pct,
    bench_prev_year_ref_month,
    bench_prev_year_release_date,
    bench_prev_year_release_approx,
    bench_last12m_approx_ref_month,
    bench_last12m_approx_pct,
    bench_prev_year_approx_ref_month,
    bench_prev_year_approx_pct,
    median_pct - realised_pct                                   as focus_error,
    bench_last12m_pct - realised_pct                            as bench_last12m_error,
    bench_prev_year_pct - realised_pct                          as bench_prev_year_error,
    -- Headline scoring window fixed in docs/decisions/0010; 2000-2001 are a sensitivity.
    target_year between 2002 and 2025                           as in_headline_window
from joined
