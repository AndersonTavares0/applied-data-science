-- Deterministic monthly TCO baseline at the VarejoSul Ops workload:
-- 15,000 tickets/month = 18.0 M input tokens + 3.75 M output tokens (21.75 M total).
-- Edge baseline uses straight-line hardware CapEx amortization plus 720 h/mo
-- electricity at the Python capacity model's utilization:
--   util = (21.75 / nodes) / (daemon_ceiling_m / 0.70),
--   power W = nodes * (40 idle W + (135 - 40) W * utc),
-- excluding ops labor which is varied in Python Monte Carlo sensitivity
-- (decision 0017). `daemon_ceiling_m_tokens` is derived from the measured
-- Gemma-4:E2B (MTP) service time at 70% utilization over 720 h/mo so this mart
-- stays in parity with `capacity.py` + `tco.py`.
-- Grain: one row per tariff_id.

with tariffs as (

    select * from {{ ref('stg_slm_cost_tariffs') }}

),

gemma_model as (

    select
        (1200.0 / nullif(prompt_eval_tok_s, 0))
        + (250.0 / nullif(generation_tok_s, 0))          as service_time_s
    from {{ ref('stg_slm_models') }}
    where model_id = 'gemma4-e2b'

),

capacity as (

    select
        (3600.0 / nullif(service_time_s, 0))
        * 0.70
        * 720.0
        * 1450.0
        / 1000000.0                                      as daemon_ceiling_m_tokens
    from gemma_model

),

costed as (

    select
        t.tariff_id,
        t.provider_or_region,
        t.deployment_mode,
        t.tier_name,
        t.input_usd_per_1m,
        t.output_usd_per_1m,
        t.supports_zdr_caching,
        t.supports_zdr_batch,
        t.kwh_usd,
        t.hardware_capex_usd,
        t.amortization_months,
        t.effective_date,

        cast(18.00 as numeric(10, 2))                    as baseline_input_m_tokens,
        cast(3.75 as numeric(10, 2))                     as baseline_output_m_tokens,
        cast(21.75 as numeric(10, 2))                    as baseline_total_m_tokens,

        case
            when lower(coalesce(t.deployment_mode, '')) like 'cloud%' then
                round(
                    coalesce(t.input_usd_per_1m, 0) * 18.0
                    + coalesce(t.output_usd_per_1m, 0) * 3.75,
                    2
                )
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_api_cost_usd,

        case
            when lower(coalesce(t.deployment_mode, '')) = 'edge_local'
                 and t.hardware_capex_usd is not null
                 and t.amortization_months > 0 then
                round(
                    t.hardware_capex_usd / nullif(t.amortization_months, 0),
                    2
                )
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_capex_usd,

        case
            when lower(coalesce(t.deployment_mode, '')) = 'edge_local'
                 and t.kwh_usd is not null then
                round(
                    greatest(
                        1,
                        ceil(21.75 / nullif(c.daemon_ceiling_m_tokens, 0))
                    ) * (
                        40.0 * 720.0 / 1000.0
                        + (135.0 - 40.0)
                        * least(
                            1.0,
                            greatest(
                                0.0,
                                (21.75 / greatest(
                                    1,
                                    ceil(21.75 / nullif(c.daemon_ceiling_m_tokens, 0))
                                ))
                                / nullif(c.daemon_ceiling_m_tokens / 0.70, 0)
                            )
                        )
                        * 720.0 / 1000.0
                    ) * t.kwh_usd,
                    2
                )
            else cast(0.00 as numeric(10, 2))
        end                                              as monthly_energy_cost_usd

    from tariffs as t
    cross join capacity as c

)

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
    baseline_input_m_tokens,
    baseline_output_m_tokens,
    baseline_total_m_tokens,
    monthly_api_cost_usd,
    monthly_capex_usd,
    monthly_energy_cost_usd,
    round(
        monthly_api_cost_usd + monthly_capex_usd + monthly_energy_cost_usd,
        2
    )                                                    as monthly_total_cost_usd,
    round(
        (monthly_api_cost_usd + monthly_capex_usd + monthly_energy_cost_usd) / 21.75,
        4
    )                                                    as cost_per_1m_tokens_usd
from costed
