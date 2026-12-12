-- Fails (returns rows) if any naive benchmark uses an IPCA figure that was not public before
-- the forecast origin. Release dates are re-derived here from staging, not read back from
-- the mart's own columns, so a wrong release date in the mart cannot vouch for itself.
with used as (
    select forecast_key, origin_date, 'last12m' as benchmark, bench_last12m_ref_month as ref_month
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_last12m_pct is not null
    union all
    select forecast_key, origin_date, 'prev_year', bench_prev_year_ref_month
    from {{ ref('fct_ipca_forecast_vs_actual') }}
    where bench_prev_year_pct is not null
)

select u.forecast_key, u.benchmark, u.origin_date, u.ref_month
from used as u
left join {{ ref('stg_ibge_ipca_release') }} as r on r.reference_month = u.ref_month
where u.ref_month is null
   or coalesce(r.release_date, cast(u.ref_month + interval '1 month' + interval '9 days' as date))
      >= u.origin_date
