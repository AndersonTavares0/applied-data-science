-- Deterministic monthly TCO baseline at the VarejoSul Ops workload:
-- 15,000 tickets/month = 18.0 M input tokens + 3.75 M output tokens (21.75 M total).
-- Edge baseline uses straight-line hardware CapEx amortization plus 730 h/mo
-- electricity at 20% active inference load (135 W) + 80% idle (40 W) = 59 W
-- average (43.07 kWh/mo), excluding ops labor which is varied in Python Monte Carlo
-- sensitivity (decision 0017).
-- Grain: one row per tariff_id.

with tariffs as (

    select * from {{ ref('stg_slm_cost_tariffs') }}

),

costed as (

    select
        tariff_id,
        provider_or_region,
        deployment_mode,
        tier_name,
        input_usd_per_1m,
        output_usd_per_1m,
        supports_zdr_caching,
        supports_zdr_batch,
        kwh_usd,
        hardware_capex_usd,
        amortization_months,
        effective_date,

        cast(18.00 as numeric(10, 2))                    as baseline_input_m_tokens,
        cast(3.75 as numeric(10, 2))                     as baseline_output_m_tokens,
        cast(21.75 as numeric(10, 2))                    as baseline_total_m_tokens,

        case
            when lower(coalesce(deployment_mode, '')) like 'cloud%' then
                round(
                    coalesce(input_usd_per_1m, 0) * 18.0
                    + coalesce(output_usd_per_1m, 0) * 3.75,
                    2
                )
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_api_cost_usd,

        case
            when not (lower(coalesce(deployment_mode, '')) like 'cloud%')
                 and hardware_capex_usd is not null
                 and amortization_months > 0 then
                round(
                    hardware_capex_usd / nullif(amortization_months, 0),
                    2
                )
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_capex_usd,

        case
            when not (lower(coalesce(deployment_mode, '')) like 'cloud%')
                 and kwh_usd is not null then
                round(kwh_usd * 43.07, 2)
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_energy_cost_usd

    from tariffs

)

select
    *,
    round(
        monthly_api_cost_usd + monthly_capex_usd + monthly_energy_cost_usd,
        2
    )                                                    as monthly_total_cost_usd,
    round(
        (monthly_api_cost_usd + monthly_capex_usd + monthly_energy_cost_usd) / 21.75,
        4
    )                                                    as cost_per_1m_tokens_usd
from costed
