-- Fails (returns rows) if any naive benchmark uses an IPCA figure that was not public before
-- the forecast origin. Release dates are re-derived here from staging, not read back from
-- the mart's own columns, so a wrong release date in the mart cannot vouch for itself.
-- The `*_approx` benchmarks ignore the IBGE calendar by design (decision 0010); their
-- expected release date is always day 10 of the month after the reference month.
with used as (
    select forecast_key, origin_date, 'last12m' as benchmark, bench_last12m_ref_month as ref_month,
           false as uses_approx_rule
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_last12m_pct is not null
    union all
    select forecast_key, origin_date, 'prev_year', bench_prev_year_ref_month, false
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_prev_year_pct is not null
    union all
    select forecast_key, origin_date, 'last12m_approx', bench_last12m_approx_ref_month, true
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_last12m_approx_pct is not null
    union all
    select forecast_key, origin_date, 'prev_year_approx', bench_prev_year_approx_ref_month, true
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_prev_year_approx_pct is not null
)

select u.forecast_key, u.benchmark, u.origin_date, u.ref_month
from used as u
left join {{ ref('stg_ibge_ipca_release') }} as r on r.reference_month = u.ref_month
where u.ref_month is null
   or case
          when u.uses_approx_rule
              then cast(u.ref_month + interval '1 month' + interval '9 days' as date)
          else coalesce(r.release_date, cast(u.ref_month + interval '1 month' + interval '9 days' as date))
      end >= u.origin_date
