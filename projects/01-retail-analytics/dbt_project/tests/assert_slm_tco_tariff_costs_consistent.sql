-- Singular test: TCO baseline rows must keep deployment modes separate.
-- Cloud API rows carry API spend only; the edge_local row carries CapEx + energy
-- only; electricity reference rows are not deployments and carry no monthly cost.
select
    tariff_id,
    deployment_mode,
    monthly_api_cost_usd,
    monthly_capex_usd,
    monthly_energy_cost_usd,
    monthly_total_cost_usd
from {{ ref('mart_slm_tco_baseline') }}
where (lower(coalesce(deployment_mode, '')) like 'cloud%'
       and (monthly_api_cost_usd <= 0
            or monthly_capex_usd <> 0
            or monthly_energy_cost_usd <> 0))
   or (lower(coalesce(deployment_mode, '')) = 'edge_local'
       and (monthly_api_cost_usd <> 0
            or monthly_capex_usd <= 0
            or monthly_energy_cost_usd <= 0))
   or (lower(coalesce(deployment_mode, '')) not like 'cloud%'
       and lower(coalesce(deployment_mode, '')) <> 'edge_local'
       and (monthly_api_cost_usd <> 0
            or monthly_capex_usd <> 0
            or monthly_energy_cost_usd <> 0))
   or monthly_total_cost_usd <> round(
          monthly_api_cost_usd + monthly_capex_usd + monthly_energy_cost_usd,
          2
      )
