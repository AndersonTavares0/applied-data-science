"""Total Cost of Ownership (TCO), closed-form break-even, and Monte Carlo engine.

Why this module exists:
    Hardware-only comparisons ("$7.50/mo GPU vs cloud API") ignore Brazilian
    MLOps maintenance labor (h_eng * r_eng), electricity taxes, and multi-node
    scaling above a single GPU's sustainable throughput ceiling. Separating the
    0 h/mo (sunk-ops) and 4 h/mo (burdened enterprise) regimes, scaling nodes
    when volume exceeds the 70% daemon ceiling (with 0.5x partial ops
    amortization per additional node), and running a 10,000-draw Monte Carlo
    simulation makes the economic boundary transparent.
"""

from __future__ import annotations

import math
from typing import Any

import numpy as np

VOLUME_GRID_M: tuple[float, ...] = (5.0, 10.0, 21.75, 50.0, 100.0, 150.0, 250.0, 500.0)
MONTE_CARLO_CHECKPOINTS_M: tuple[float, ...] = (21.75, 100.0, 250.0)
DAEMON_HOURS_PER_MONTH = 720.0
DEFAULT_DAEMON_CEILING_M = 330.4  # Gemma-4:E2B 70% daemon ceiling from capacity.py
DEFAULT_UTILIZATION_CAP = 0.70
MULTI_NODE_OPS_AMORTIZATION = 0.5  # Each extra node adds 0.5x base ops hours


def blended_api_usd_per_1m(
    input_usd_per_1m: float,
    output_usd_per_1m: float,
    *,
    input_share: float = 1200.0 / 1450.0,
) -> float:
    """Return blended USD per 1M total tokens for a given input/output split."""
    output_share = 1.0 - input_share
    return input_share * input_usd_per_1m + output_share * output_usd_per_1m


def local_edge_monthly_usd(
    volume_m: float,
    tariffs: dict[str, Any],
    *,
    ops_hours_per_month: float = 4.0,
    r_eng_usd_per_hr: float | None = None,
    electricity_usd_per_kwh: float | None = None,
    utilization: float | None = None,
    daemon_ceiling_m: float = DEFAULT_DAEMON_CEILING_M,
    utilization_cap: float = DEFAULT_UTILIZATION_CAP,
) -> dict[str, float | int]:
    """Compute deterministic monthly Local 4 GB Edge TCO breakdown in USD.

    When `volume_m` exceeds `daemon_ceiling_m` (70% sustainable daemon capacity
    of a single node), hardware CapEx and idle power scale linearly by
    `nodes = max(1, ceil(volume_m / daemon_ceiling_m))`, while ops hours scale
    with partial multi-node amortization: `ops_hours * (1 + 0.5 * (nodes - 1))`.
    Per-node utilization is evaluated against 100% physical capacity
    (`full_cap = daemon_ceiling_m / utilization_cap`).
    """
    hw = tariffs["edge_hardware"]
    labor = tariffs["labor"]
    elec_rate = (
        electricity_usd_per_kwh
        if electricity_usd_per_kwh is not None
        else float(tariffs["electricity"]["brazil_commercial_taxed_est"]["usd_per_kwh"])
    )
    hourly_rate = (
        r_eng_usd_per_hr if r_eng_usd_per_hr is not None else float(labor["r_eng_base_usd_per_hr"])
    )

    nodes = max(1, math.ceil(volume_m / daemon_ceiling_m))
    full_cap = daemon_ceiling_m / utilization_cap

    capex_monthly = (float(hw["capex_usd"]) / float(hw["amortization_months"])) * nodes
    idle_w = float(hw["idle_watts"])
    load_w = float(hw["load_watts"])
    util = (
        min(1.0, max(0.0, utilization))
        if utilization is not None
        else min(1.0, max(0.0, (volume_m / nodes) / full_cap))
    )
    idle_power_monthly = nodes * (idle_w * DAEMON_HOURS_PER_MONTH / 1000.0) * elec_rate
    active_power_monthly = (
        nodes * (load_w - idle_w) * util * (DAEMON_HOURS_PER_MONTH / 1000.0) * elec_rate
    )
    power_monthly = idle_power_monthly + active_power_monthly
    ops_scale = 1.0 + MULTI_NODE_OPS_AMORTIZATION * (nodes - 1)
    ops_monthly = ops_hours_per_month * ops_scale * hourly_rate
    total_monthly = capex_monthly + power_monthly + ops_monthly

    return {
        "nodes": nodes,
        "capex_monthly_usd": round(capex_monthly, 2),
        "power_monthly_usd": round(power_monthly, 2),
        "ops_monthly_usd": round(ops_monthly, 2),
        "total_monthly_usd": round(total_monthly, 2),
        "utilization": round(util, 4),
    }


def compute_breakeven_m(
    fixed_monthly_usd: float,
    blended_api_rate_usd_per_1m: float,
    *,
    marginal_edge_usd_per_1m: float = 0.0,
) -> float | None:
    """Closed-form break-even volume M* (M tokens/month) where Edge == Cloud."""
    net_savings_per_1m = blended_api_rate_usd_per_1m - marginal_edge_usd_per_1m
    if net_savings_per_1m <= 0:
        return None
    return round(fixed_monthly_usd / net_savings_per_1m, 2)


def run_tco_analysis(
    tariffs: dict[str, Any],
    *,
    daemon_ceiling_m: float = DEFAULT_DAEMON_CEILING_M,
    utilization_cap: float = DEFAULT_UTILIZATION_CAP,
    n_simulations: int = 10_000,
    seed: int = 42,
    electricity_key: str = "brazil_commercial_taxed_est",
    cascade_local_share: float = 0.80,
    cascade_cloud_model: str = "gemini-2.5-flash-lite",
) -> dict[str, Any]:
    """Run deterministic TCO sweep, closed-form break-even, and Monte Carlo simulation."""
    biz = tariffs["business_case"]
    input_share = float(biz["input_tokens_per_ticket"]) / float(biz["total_tokens_per_ticket"])
    hw = tariffs["edge_hardware"]
    labor = tariffs["labor"]
    elec_rate = float(tariffs["electricity"][electricity_key]["usd_per_kwh"])
    r_eng_base = float(labor["r_eng_base_usd_per_hr"])
    ops_h_base = float(labor["ops_hours_per_month_base"])
    full_cap = daemon_ceiling_m / utilization_cap

    # Blended USD per 1M tokens for each reference cloud API.
    blended_rates: dict[str, float] = {}
    for model_key, cfg in tariffs["cloud_apis"].items():
        blended_rates[model_key] = blended_api_usd_per_1m(
            float(cfg["input_usd_per_1m"]),
            float(cfg["output_usd_per_1m"]),
            input_share=input_share,
        )

    # Deterministic curve across VOLUME_GRID_M (with multi-node scaling above daemon_ceiling_m).
    curve: list[dict[str, Any]] = []
    for vol_m in VOLUME_GRID_M:
        edge_0h = local_edge_monthly_usd(
            vol_m,
            tariffs,
            ops_hours_per_month=0.0,
            r_eng_usd_per_hr=r_eng_base,
            electricity_usd_per_kwh=elec_rate,
            daemon_ceiling_m=daemon_ceiling_m,
            utilization_cap=utilization_cap,
        )
        edge_4h = local_edge_monthly_usd(
            vol_m,
            tariffs,
            ops_hours_per_month=ops_h_base,
            r_eng_usd_per_hr=r_eng_base,
            electricity_usd_per_kwh=elec_rate,
            daemon_ceiling_m=daemon_ceiling_m,
            utilization_cap=utilization_cap,
        )
        cloud_costs = {
            model_key: round(vol_m * rate, 2) for model_key, rate in blended_rates.items()
        }
        # 2-Tier Cascade: 80% handled locally on gemma4-e2b, 20% escalated to cloud.
        # Local nodes scale identically when 0.8 * vol_m > daemon_ceiling_m.
        cascade_cloud_vol = (1.0 - cascade_local_share) * vol_m
        cascade_local_vol = cascade_local_share * vol_m
        cascade_edge_0h = local_edge_monthly_usd(
            cascade_local_vol,
            tariffs,
            ops_hours_per_month=0.0,
            r_eng_usd_per_hr=r_eng_base,
            electricity_usd_per_kwh=elec_rate,
            daemon_ceiling_m=daemon_ceiling_m,
            utilization_cap=utilization_cap,
        )
        cascade_edge_4h = local_edge_monthly_usd(
            cascade_local_vol,
            tariffs,
            ops_hours_per_month=ops_h_base,
            r_eng_usd_per_hr=r_eng_base,
            electricity_usd_per_kwh=elec_rate,
            daemon_ceiling_m=daemon_ceiling_m,
            utilization_cap=utilization_cap,
        )
        escalation_usd = cascade_cloud_vol * blended_rates[cascade_cloud_model]

        curve.append(
            {
                "volume_m_tokens": vol_m,
                "edge_nodes": int(edge_4h["nodes"]),
                "cascade_nodes": int(cascade_edge_4h["nodes"]),
                "local_edge_0h_usd": edge_0h["total_monthly_usd"],
                "local_edge_4h_usd": edge_4h["total_monthly_usd"],
                "cascade_2tier_0h_usd": round(
                    float(cascade_edge_0h["total_monthly_usd"]) + escalation_usd, 2
                ),
                "cascade_2tier_4h_usd": round(
                    float(cascade_edge_4h["total_monthly_usd"]) + escalation_usd, 2
                ),
                "cloud_apis_usd": cloud_costs,
            }
        )

    # Single-node closed-form break-even M* for 0 h/mo and 4 h/mo ops regimes.
    # Marginal power uses 100% physical capacity (full_cap = daemon_ceiling_m / 0.70).
    capex_monthly = float(hw["capex_usd"]) / float(hw["amortization_months"])
    idle_power_monthly = (float(hw["idle_watts"]) * DAEMON_HOURS_PER_MONTH / 1000.0) * elec_rate
    delta_power_full_load = (
        (float(hw["load_watts"]) - float(hw["idle_watts"])) * DAEMON_HOURS_PER_MONTH / 1000.0
    ) * elec_rate
    marginal_power_per_1m = delta_power_full_load / full_cap

    fixed_0h = capex_monthly + idle_power_monthly
    fixed_4h = fixed_0h + (ops_h_base * r_eng_base)

    breakeven: dict[str, dict[str, float | bool | None]] = {}
    for model_key, rate in blended_rates.items():
        m_0h = compute_breakeven_m(fixed_0h, rate, marginal_edge_usd_per_1m=marginal_power_per_1m)
        m_4h = compute_breakeven_m(fixed_4h, rate, marginal_edge_usd_per_1m=marginal_power_per_1m)
        breakeven[model_key] = {
            "blended_usd_per_1m": round(rate, 4),
            "breakeven_m_0h_ops": m_0h,
            "breakeven_m_4h_ops": m_4h,
            "exceeds_single_node_ceiling": bool(m_4h is not None and m_4h > daemon_ceiling_m),
        }

    # Monte Carlo simulation (N = 10,000, fixed seed = 42).
    rng = np.random.default_rng(seed)
    api_mult = rng.uniform(0.50, 1.50, size=n_simulations)  # +/- 50%
    elec_mult = rng.uniform(0.70, 1.30, size=n_simulations)  # +/- 30%
    util_draws = rng.uniform(0.10, 0.80, size=n_simulations)  # 10%-80%
    ops_h_draws = rng.uniform(0.0, 8.0, size=n_simulations)  # 0-8 h/mo
    r_eng_min, r_eng_max = (
        float(labor["r_eng_range_usd_per_hr"][0]),
        float(labor["r_eng_range_usd_per_hr"][1]),
    )
    r_eng_draws = rng.uniform(r_eng_min, r_eng_max, size=n_simulations)  # $14-$21/hr
    capex_min, capex_max = (
        float(hw["capex_range_usd"][0]),
        float(hw["capex_range_usd"][1]),
    )
    capex_mo_draws = rng.uniform(capex_min, capex_max, size=n_simulations) / float(
        hw["amortization_months"]
    )

    idle_w = float(hw["idle_watts"])
    load_w = float(hw["load_watts"])
    avg_watts_draws = idle_w + util_draws * (load_w - idle_w)
    power_mo_draws = (avg_watts_draws * DAEMON_HOURS_PER_MONTH / 1000.0) * (elec_rate * elec_mult)
    ops_mo_draws = ops_h_draws * r_eng_draws
    edge_total_draws = capex_mo_draws + power_mo_draws + ops_mo_draws

    edge_p10, edge_p50, edge_p90 = np.quantile(edge_total_draws, [0.10, 0.50, 0.90])

    # Volume-indexed Monte Carlo bands + win probabilities (with multi-node scaling).
    mc_by_volume: list[dict[str, Any]] = []
    for vol_m in VOLUME_GRID_M:
        nodes = max(1, math.ceil(vol_m / daemon_ceiling_m))
        ops_scale = 1.0 + MULTI_NODE_OPS_AMORTIZATION * (nodes - 1)
        eff_util = np.clip(np.maximum(util_draws, (vol_m / nodes) / full_cap), 0.10, 1.0)
        vol_idle_power = (
            nodes * (idle_w * DAEMON_HOURS_PER_MONTH / 1000.0) * (elec_rate * elec_mult)
        )
        vol_active_power = (
            nodes
            * (load_w - idle_w)
            * eff_util
            * (DAEMON_HOURS_PER_MONTH / 1000.0)
            * (elec_rate * elec_mult)
        )
        vol_edge_total = (
            (nodes * capex_mo_draws)
            + vol_idle_power
            + vol_active_power
            + (ops_scale * ops_mo_draws)
        )
        p10, p50, p90 = np.quantile(vol_edge_total, [0.10, 0.50, 0.90])

        win_probs = {
            model_key: round(float(np.mean(vol_edge_total < (vol_m * rate * api_mult))), 4)
            for model_key, rate in blended_rates.items()
        }
        mc_by_volume.append(
            {
                "volume_m_tokens": vol_m,
                "edge_nodes": nodes,
                "local_edge_p10_usd": round(float(p10), 2),
                "local_edge_p50_usd": round(float(p50), 2),
                "local_edge_p90_usd": round(float(p90), 2),
                "p_edge_wins": win_probs,
            }
        )

    checkpoint_win_probs = {
        str(row["volume_m_tokens"]): row["p_edge_wins"]
        for row in mc_by_volume
        if row["volume_m_tokens"] in MONTE_CARLO_CHECKPOINTS_M
    }

    # VarejoSul Ops summary at 21.75 M tokens/month.
    varejosul_row = next(r for r in curve if r["volume_m_tokens"] == 21.75)

    return {
        "evidence_status": "scenario",
        "assumptions": {
            "electricity_tariff_key": electricity_key,
            "electricity_usd_per_kwh": elec_rate,
            "daemon_ceiling_m_tokens": round(daemon_ceiling_m, 2),
            "physical_capacity_100pct_m_tokens": round(full_cap, 2),
            "multi_node_ops_amortization_factor": MULTI_NODE_OPS_AMORTIZATION,
            "input_share": round(input_share, 4),
            "output_share": round(1.0 - input_share, 4),
            "capex_monthly_usd": round(capex_monthly, 2),
            "idle_power_monthly_usd": round(idle_power_monthly, 2),
            "fixed_floor_0h_usd": round(fixed_0h, 2),
            "fixed_floor_4h_usd": round(fixed_4h, 2),
            "r_eng_base_usd_per_hr": r_eng_base,
            "ops_hours_base": ops_h_base,
            "cascade_local_share": cascade_local_share,
            "cascade_cloud_model": cascade_cloud_model,
        },
        "varejosul_ops_21_75m": varejosul_row,
        "deterministic_curve": curve,
        "breakeven_m_tokens": breakeven,
        "monte_carlo": {
            "n_simulations": n_simulations,
            "seed": seed,
            "local_edge_overall_quantiles_usd": {
                "p10": round(float(edge_p10), 2),
                "p50": round(float(edge_p50), 2),
                "p90": round(float(edge_p90), 2),
            },
            "by_volume": mc_by_volume,
            "p_edge_wins_checkpoints": checkpoint_win_probs,
        },
    }
