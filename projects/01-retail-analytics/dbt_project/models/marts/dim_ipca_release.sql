-- One row per IPCA month: the realised value, when it became public, and the 12-month
-- compounded rate ending in that month. This is the point-in-time table: a benchmark
-- may only use a row whose `release_date` is before the forecast origin.
with released as (
    select
        s.reference_month,
        s.ipca_pct,
        r.release_date is null                                    as release_is_approximate,
        -- IBGE publishes its calendar from 2017. Earlier releases are approximated as
        -- day 10 of the following month (docs/decisions/0010) and flagged.
        coalesce(
            r.release_date,
            cast(s.reference_month + interval '1 month' + interval '9 days' as date)
        )                                                         as release_date
    from {{ ref('stg_sgs_ipca') }} as s
    left join {{ ref('stg_ibge_ipca_release') }} as r using (reference_month)
),

windowed as (
    select
        *,
        count(*) over w                                           as months_in_window,
        min(reference_month) over w                               as window_start,
        sum(ln(1 + ipca_pct / 100)) over w                        as log_growth
    from released
    window w as (order by reference_month rows between 11 preceding and current row)
)

select
    reference_month,
    ipca_pct,
    release_date,
    release_is_approximate,
    -- Only a full, gap-free 12-month window counts.
    case
        when months_in_window = 12
         and window_start = cast(reference_month - interval '11 months' as date)
        then (exp(log_growth) - 1) * 100
    end                                                           as ipca_12m_pct
from windowed
