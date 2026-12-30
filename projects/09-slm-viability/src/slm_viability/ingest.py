"""Verified ingestion and normalization of pinned SLM benchmark snapshots.

Why this module exists:
    Project 09 consumes MIT-licensed hardware telemetry snapshotted from
    `AndersonTavares0/llm-research-bench`. Verifying SHA-256 digests on load
    prevents silent drift between the upstream commit, the Python decision
    engine, and the PostgreSQL `raw.slm_*` staging tables.
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any

import numpy as np

UPSTREAM_REPO = "https://github.com/AndersonTavares0/llm-research-bench"
UPSTREAM_LICENSE = "MIT"
UPSTREAM_COMMIT = "d4fbafa025654a6822870e6da178a2d5ce38b504"

RESEARCH_DATA_FILENAME = "researchData.json"
RESEARCH_DATA_SHA256 = "90f3a9f559a3a91c19b2dd3e52f667eac69674e74668a282d351132a28af3a83"

CASCADE_ORACLE_FILENAME = "quant-cascade-oracle-v1.json"
CASCADE_ORACLE_SHA256 = "110b7f176d494cb5dad436fd2f5d0ce0412866dbe640916f326c73f1f0baa744"

SYSTEM_METRICS_FILENAME = "system_metrics.json"
SYSTEM_METRICS_SHA256 = "c65733e7e2511891f81ebea959c71fb0fab033d984293713083b4946d2eb74a2"

EMPIRICAL_BENCHMARK_FILENAME = "empirical_slm_benchmark_results.json"
EMPIRICAL_BENCHMARK_SHA256 = "172783331d7dabe32d2df3cbd6588a6b21f9ef22172164b0adf866940c2c0b5b"

QUANT_COMPARISON_FILENAME = "quant_comparison_results.json"
QUANT_COMPARISON_SHA256 = "00a99687f37b5450661b6d3dc1b196ef786975980fd98e08bdcc958cac676197"

MTP_ABLATION_FILENAME = "mtp_ablation_results.json"
MTP_ABLATION_SHA256 = "8c059c545badd348b74b90035dbb04c8357a5eaf8c0c0069070d459ec0e1c2f7"

TARIFFS_FILENAME = "tariffs_2026.json"

# Maps the project model identifiers to the empirical benchmark identifier. The
# empirical file was collected as a second, separate measurement condition from
# the primary system_metrics run; the mapping exists only to join summaries,
# never to overwrite primary top-level values.
EMPIRICAL_MODEL_ID_MAP: dict[str, str] = {
    "gemma4-e2b": "gemma4:E2B",
    "gemma4-base": "gemma4:MTP",
    "qwen35-2b": "qwen3.5:2B",
    "llama32-3b": "llama3.2:3B",
    "qwen35-4b": "qwen3.5:4B",
    "qwen25-05b": "qwen2.5-0.5b",
    "smollm2-17b": "smollm2-1.7b",
}

SYSTEM_METRICS_MODEL_ID_MAP: dict[str, str] = {
    "gemma4-e2b": "gemma4:E2B",
    "qwen35-4b": "qwen3.5:4B",
    "qwen35-2b": "qwen3.5:2B",
    "llama32-3b": "llama3.2:3B",
}

PRIMARY_TELEMETRY_FIELDS: tuple[str, ...] = (
    "vram_static_mib",
    "vram_peak_mib",
    "prompt_eval_tok_s",
    "generation_tok_s",
    "ttft_ms",
    "speculative_decoding",
    "context_window_tested",
)

DEFAULT_SNAPSHOT_DIR = Path(__file__).resolve().parents[2] / "data_snapshot"

_PAR_RE = re.compile(r"par(\d+)")
_LAYERS_RE = re.compile(r"layers(\d+)")

# Exact column contracts expected by dbt staging models `stg_slm_*.sql`.
RAW_SLM_MODELS_COLUMNS: tuple[str, ...] = (
    "model_id",
    "model_name",
    "model_family",
    "parameters_b",
    "quantization",
    "decoding_mode",
    "vram_static_mib",
    "vram_peak_mib",
    "prompt_eval_tok_s",
    "generation_tok_s",
    "ttft_ms",
    "pt_br_fertility",
    "en_us_fertility",
    "arc_challenge",
    "hellaswag",
    "gsm8k_flex",
    "ifeval_strict",
    "evidence_status",
    "provenance_sha256",
)

RAW_SLM_BENCHMARKS_COLUMNS: tuple[str, ...] = (
    "benchmark_id",
    "title",
    "track",
    "evidence_status",
    "sample_size",
    "hardware",
    "metric_name",
    "results_summary",
    "provenance_sha256",
)

RAW_SLM_SWEEPS_COLUMNS: tuple[str, ...] = (
    "sweep_row_key",
    "sweep_group",
    "campaign",
    "ctx_tokens",
    "kv_precision",
    "status",
    "duration_s",
    "peak_vram_mib",
    "has_error",
    "provenance_sha256",
)

RAW_SLM_COST_TARIFFS_COLUMNS: tuple[str, ...] = (
    "tariff_id",
    "provider_or_region",
    "deployment_mode",
    "tier_name",
    "input_usd_per_1m",
    "output_usd_per_1m",
    "supports_zdr_caching",
    "supports_zdr_batch",
    "kwh_usd",
    "hardware_capex_usd",
    "amortization_months",
    "effective_date",
)


def compute_sha256(path: Path) -> str:
    """Return the lowercase hex SHA-256 digest of a file."""
    hasher = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            hasher.update(chunk)
    return hasher.hexdigest()


def verify_snapshot_sha256(path: Path, expected_sha256: str) -> str:
    """Verify a snapshot file matches its pinned SHA-256 digest.

    Raises ValueError on digest mismatch so tampered or stale snapshots fail
    loudly rather than silently producing unreproducible metrics.
    """
    actual = compute_sha256(path)
    if actual != expected_sha256:
        raise ValueError(
            f"SHA-256 mismatch for {path.name}: expected {expected_sha256}, got {actual}"
        )
    return actual


def load_research_data(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> dict[str, Any]:
    """Load and optionally verify `researchData.json`."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / RESEARCH_DATA_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, RESEARCH_DATA_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def load_cascade_oracle(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> dict[str, Any]:
    """Load and optionally verify `quant-cascade-oracle-v1.json`."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / CASCADE_ORACLE_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, CASCADE_ORACLE_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def load_tariffs(snapshot_dir: Path | None = None) -> dict[str, Any]:
    """Load the dated 2026 cost and business-scenario tariff table."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / TARIFFS_FILENAME
    return json.loads(path.read_text(encoding="utf-8"))


def load_system_metrics(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> list[dict[str, Any]]:
    """Load the primary system_metrics.json snapshot (4 directly measured rows)."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / SYSTEM_METRICS_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, SYSTEM_METRICS_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def load_empirical_benchmarks(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> dict[str, Any]:
    """Load the separate empirical 10-trial measurement condition snapshot."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / EMPIRICAL_BENCHMARK_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, EMPIRICAL_BENCHMARK_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def load_quant_comparison(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> dict[str, Any]:
    """Load the controlled quant comparison snapshot (Gemma-4:E2B)."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / QUANT_COMPARISON_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, QUANT_COMPARISON_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def load_mtp_ablation(
    snapshot_dir: Path | None = None,
    *,
    verify_sha256: bool = True,
) -> dict[str, Any]:
    """Load the controlled MTP ablation snapshot (Gemma-4:E2B)."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    path = base / MTP_ABLATION_FILENAME
    if verify_sha256:
        verify_snapshot_sha256(path, MTP_ABLATION_SHA256)
    return json.loads(path.read_text(encoding="utf-8"))


def _extract_fertility(fertility_rows: list[dict[str, Any]]) -> dict[str, float]:
    ratios: dict[str, float] = {}
    for row in fertility_rows:
        lang = str(row.get("language", ""))
        ratios[lang] = float(row["fertility_ratio"])
    return ratios


def flatten_models(research_data: dict[str, Any]) -> list[dict[str, Any]]:
    """Flatten nested model telemetry, fertility, and quality scores into tabular rows."""
    rows: list[dict[str, Any]] = []
    for item in research_data["models"]:
        fert = _extract_fertility(item.get("fertility", []))
        quality = item.get("quality_scores", {})
        trials = item.get("trials", [])
        temps = [
            float(t["telemetry"]["temp_c"])
            for t in trials
            if "telemetry" in t and "temp_c" in t["telemetry"]
        ]
        clocks = [
            float(t["telemetry"]["clock_mhz"])
            for t in trials
            if "telemetry" in t and "clock_mhz" in t["telemetry"]
        ]
        rows.append(
            {
                "model_id": str(item["id"]),
                "name": str(item["name"]),
                "family": str(item["family"]),
                "parameters_b": float(item["parameters_b"]),
                "quantization": str(item["quantization"]),
                "decoding_mode": str(item["decoding_mode"]),
                "hardware": str(item["hardware"]),
                "host_environment": str(item["host_environment"]),
                "vram_static_mib": float(item["vram_static_mib"]),
                "vram_peak_mib": float(item["vram_peak_mib"]),
                "vram_budget_pct": float(item["vram_budget_pct"]),
                "prompt_eval_tok_s": float(item["prompt_eval_tok_s"]),
                "generation_tok_s": float(item["generation_tok_s"]),
                "ttft_ms": float(item["ttft_ms"]),
                "memory_efficiency_tok_s_gib": float(item["memory_efficiency_tok_s_gib"]),
                "speculative_decoding": bool(item["speculative_decoding"]),
                "context_window_tested": int(item["context_window_tested"]),
                "evidence_status": str(item["evidence_status"]),
                "arc_challenge": float(quality["arc_challenge"]),
                "hellaswag": float(quality["hellaswag"]),
                "gsm8k_flex": float(quality["gsm8k_flex"]),
                "ifeval_strict": float(quality["ifeval_strict"]),
                "pt_br_fertility": fert["pt-BR"],
                "pt_pt_fertility": fert["pt-PT"],
                "en_us_fertility": fert["en-US"],
                "trial_count": len(trials),
                "temp_min_c": min(temps) if temps else None,
                "temp_max_c": max(temps) if temps else None,
                "clock_min_mhz": min(clocks) if clocks else None,
                "clock_max_mhz": max(clocks) if clocks else None,
                "notes": str(item.get("notes", "")),
            }
        )
    return rows


def flatten_benchmarks(research_data: dict[str, Any]) -> list[dict[str, Any]]:
    """Flatten benchmark summaries while preserving `evidence_status` verbatim."""
    rows: list[dict[str, Any]] = []
    for item in research_data["benchmarks"]:
        rows.append(
            {
                "benchmark_id": str(item["id"]),
                "title": str(item["title"]),
                "track": str(item["track"]),
                "evidence_status": str(item["evidence_status"]),
                "sample_size": int(item["sample_size"]),
                "hardware": str(item["hardware"]),
                "metric_name": str(item["metric_name"]),
                "results_summary": str(item["results_summary"]),
                "details": str(item["details"]),
                "limitations": str(item["limitations"]),
                "source_doc": str(item["source_doc"]),
            }
        )
    return rows


def flatten_sweeps(research_data: dict[str, Any]) -> list[dict[str, Any]]:
    """Flatten all physical sweep groups into one row per campaign run."""
    rows: list[dict[str, Any]] = []
    for sweep_group, entries in research_data["sweeps"].items():
        for entry in entries:
            campaign = str(entry["campaign"])
            par_match = _PAR_RE.search(campaign)
            layers_match = _LAYERS_RE.search(campaign)
            rows.append(
                {
                    "sweep_id": f"{sweep_group}__{campaign}",
                    "sweep_group": str(sweep_group),
                    "campaign": campaign,
                    "ctx": int(entry["ctx"]),
                    "kv": str(entry["kv"]),
                    "status": str(entry["status"]),
                    "error": entry.get("error"),
                    "duration_s": float(entry["duration_s"]),
                    "peak_vram_mib": float(entry["peak_vram_mib"]),
                    "parallel_slots": int(par_match.group(1)) if par_match else 1,
                    "gpu_layers": int(layers_match.group(1)) if layers_match else None,
                }
            )
    return rows


def flatten_tariffs(tariffs_data: dict[str, Any]) -> list[dict[str, Any]]:
    """Flatten dated tariffs into the exact `raw.slm_cost_tariffs` contract."""
    as_of = str(tariffs_data["as_of_date"])
    rows: list[dict[str, Any]] = []

    for model_key, cfg in tariffs_data["cloud_apis"].items():
        rows.append(
            {
                "tariff_id": f"cloud_api__{model_key}",
                "provider_or_region": str(cfg["provider"]),
                "deployment_mode": "cloud_api",
                "tier_name": str(cfg["model"]),
                "input_usd_per_1m": float(cfg["input_usd_per_1m"]),
                "output_usd_per_1m": float(cfg["output_usd_per_1m"]),
                "supports_zdr_caching": float(cfg["zdr_prompt_caching_discount"]) > 0.0,
                "supports_zdr_batch": bool(cfg["batch_zdr"]),
                "kwh_usd": None,
                "hardware_capex_usd": None,
                "amortization_months": None,
                "effective_date": as_of,
            }
        )

    electricity = tariffs_data["electricity"]
    edge_kwh = float(electricity["brazil_commercial_taxed_est"]["usd_per_kwh"])
    hardware = tariffs_data["edge_hardware"]
    rows.append(
        {
            "tariff_id": "edge_hardware__gtx1050ti_4gib",
            "provider_or_region": "Brazil",
            "deployment_mode": "edge_local",
            "tier_name": str(hardware["name"]),
            "input_usd_per_1m": None,
            "output_usd_per_1m": None,
            "supports_zdr_caching": True,
            "supports_zdr_batch": True,
            "kwh_usd": edge_kwh,
            "hardware_capex_usd": float(hardware["capex_usd"]),
            "amortization_months": int(hardware["amortization_months"]),
            "effective_date": as_of,
        }
    )

    for elec_key, cfg in electricity.items():
        rows.append(
            {
                "tariff_id": f"electricity__{elec_key}",
                "provider_or_region": str(cfg["label"]),
                "deployment_mode": "electricity",
                "tier_name": elec_key,
                "input_usd_per_1m": None,
                "output_usd_per_1m": None,
                "supports_zdr_caching": None,
                "supports_zdr_batch": None,
                "kwh_usd": float(cfg["usd_per_kwh"]),
                "hardware_capex_usd": None,
                "amortization_months": None,
                "effective_date": as_of,
            }
        )

    return rows


def _stringify_row(row: dict[str, Any]) -> dict[str, str]:
    """Convert every value to TEXT for PostgreSQL `raw.slm_*` compatibility."""
    out: dict[str, str] = {}
    for key, val in row.items():
        if val is None:
            out[key] = ""
        elif isinstance(val, bool):
            out[key] = "true" if val else "false"
        else:
            out[key] = str(val)
    return out


def _raw_model_rows(models: list[dict[str, Any]], provenance_sha256: str) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for item in models:
        rows.append(
            {
                "model_id": item["model_id"],
                "model_name": item["name"],
                "model_family": item["family"],
                "parameters_b": item["parameters_b"],
                "quantization": item["quantization"],
                "decoding_mode": item["decoding_mode"],
                "vram_static_mib": item["vram_static_mib"],
                "vram_peak_mib": item["vram_peak_mib"],
                "prompt_eval_tok_s": item["prompt_eval_tok_s"],
                "generation_tok_s": item["generation_tok_s"],
                "ttft_ms": item["ttft_ms"],
                "pt_br_fertility": item["pt_br_fertility"],
                "en_us_fertility": item["en_us_fertility"],
                "arc_challenge": item["arc_challenge"],
                "hellaswag": item["hellaswag"],
                "gsm8k_flex": item["gsm8k_flex"],
                "ifeval_strict": item["ifeval_strict"],
                "evidence_status": item["evidence_status"],
                "provenance_sha256": provenance_sha256,
            }
        )
    return rows


def _raw_benchmark_rows(
    benchmarks: list[dict[str, Any]], provenance_sha256: str
) -> list[dict[str, Any]]:
    return [
        {
            "benchmark_id": item["benchmark_id"],
            "title": item["title"],
            "track": item["track"],
            "evidence_status": item["evidence_status"],
            "sample_size": item["sample_size"],
            "hardware": item["hardware"],
            "metric_name": item["metric_name"],
            "results_summary": item["results_summary"],
            "provenance_sha256": provenance_sha256,
        }
        for item in benchmarks
    ]


def _raw_sweep_rows(sweeps: list[dict[str, Any]], provenance_sha256: str) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for item in sweeps:
        status = str(item["status"])
        has_error = item.get("error") is not None or status.lower() != "measured"
        rows.append(
            {
                "sweep_row_key": item["sweep_id"],
                "sweep_group": item["sweep_group"],
                "campaign": item["campaign"],
                "ctx_tokens": item["ctx"],
                "kv_precision": item["kv"],
                "status": status,
                "duration_s": item["duration_s"],
                "peak_vram_mib": item["peak_vram_mib"],
                "has_error": has_error,
                "provenance_sha256": provenance_sha256,
            }
        )
    return rows


def _assert_raw_contract(table: str, rows: list[dict[str, Any]], columns: tuple[str, ...]) -> None:
    expected = set(columns)
    for row in rows:
        keys = set(row)
        if keys != expected:
            missing = sorted(expected - keys)
            extra = sorted(keys - expected)
            raise ValueError(
                f"{table}: raw row does not match dbt contract; missing={missing}, extra={extra}"
            )


def to_raw_tables(snapshot_dir: Path | None = None) -> dict[str, list[dict[str, str]]]:
    """Return TEXT-only dicts matching the `raw.slm_*` dbt staging contracts."""
    bundle = load_all_snapshots(snapshot_dir)
    provenance_sha256 = bundle["provenance"]["research_data_sha256"]

    tables: dict[str, list[dict[str, Any]]] = {
        "slm_models": _raw_model_rows(bundle["models"], provenance_sha256),
        "slm_benchmarks": _raw_benchmark_rows(bundle["benchmarks"], provenance_sha256),
        "slm_sweeps": _raw_sweep_rows(bundle["sweeps"], provenance_sha256),
        "slm_cost_tariffs": bundle["tariff_rows"],
    }
    contracts = {
        "slm_models": RAW_SLM_MODELS_COLUMNS,
        "slm_benchmarks": RAW_SLM_BENCHMARKS_COLUMNS,
        "slm_sweeps": RAW_SLM_SWEEPS_COLUMNS,
        "slm_cost_tariffs": RAW_SLM_COST_TARIFFS_COLUMNS,
    }
    for table, rows in tables.items():
        _assert_raw_contract(table, rows, contracts[table])

    return {table: [_stringify_row(r) for r in rows] for table, rows in tables.items()}


def summarize_empirical_trials(
    models: list[dict[str, Any]],
    research_data: dict[str, Any],
    empirical: dict[str, Any],
    *,
    n_boot: int = 2000,
    seed: int = 42,
) -> dict[str, Any]:
    """Summarize the second measured condition (10 empirical trials per model).

    The top-level model rows are the primary system_metrics values (e.g.,
    Gemma-4:E2B 1510 MiB peak). These trials are a *separate* measurement
    condition (Gemma-4:E2B 2036.69 MiB peak) and are kept in their own labelled
    block, with distributions, bootstrap intervals, and explicit caveats. They
    never replace the primary top-level fields.
    """
    from slm_viability.stats import summarize_distribution

    by_research_id = {str(item["id"]): item for item in research_data["models"]}
    rows: dict[str, Any] = {}
    for model in models:
        model_id = model["model_id"]
        raw_model = by_research_id[model_id]
        trials = raw_model.get("trials", [])
        empirical_id = EMPIRICAL_MODEL_ID_MAP[model_id]
        emp = empirical.get(empirical_id)
        if emp is None:
            raise ValueError(f"missing empirical model row {empirical_id!r}")
        vram_values = [float(t["telemetry"]["vram_used_mib"]) for t in trials]
        decode_values = [float(t["decode_tok_per_sec"]) for t in trials]
        prompt_values = [float(t["prompt_tok_per_sec"]) for t in trials]
        ttft_values = [float(t["ttft_ms"]) for t in trials]
        temp_values = [float(t["telemetry"]["temp_c"]) for t in trials]
        clock_values = [float(t["telemetry"]["clock_mhz"]) for t in trials]
        if len(trials) != len(emp.get("perf_trials", [])):
            raise ValueError(
                f"empirical trial count mismatch for {model_id}: "
                f"{len(trials)} != {len(emp.get('perf_trials', []))}"
            )
        # Cross-check against the snapshot's own pre-aggregated means so a
        # stale embedded trials array cannot drift silently.
        if abs(float(np.mean(decode_values)) - float(emp["decode_throughput"]["mean"])) > 0.05:
            raise ValueError(f"empirical decode mean mismatch for {model_id}")
        rows[model_id] = {
            "empirical_model_id": empirical_id,
            "evidence_label": "second_measured_condition",
            "source_file": EMPIRICAL_BENCHMARK_FILENAME,
            "source_sha256": EMPIRICAL_BENCHMARK_SHA256,
            "n_trials": len(trials),
            "vram_mib": summarize_distribution(vram_values, n_boot=n_boot, seed=seed),
            "decode_tok_per_s": summarize_distribution(decode_values, n_boot=n_boot, seed=seed),
            "prompt_tok_per_s": summarize_distribution(prompt_values, n_boot=n_boot, seed=seed),
            "ttft_ms": summarize_distribution(ttft_values, n_boot=n_boot, seed=seed),
            "max_temp_c": max(temp_values) if temp_values else None,
            "clock_mhz_min": min(clock_values) if clock_values else None,
            "clock_mhz_max": max(clock_values) if clock_values else None,
            "upstream_reported": {
                "vram_peak_mib": emp["peak_vram_mib"],
                "decode_mean": emp["decode_throughput"]["mean"],
                "decode_ci95": [
                    emp["decode_throughput"]["ci95_low"],
                    emp["decode_throughput"]["ci95_high"],
                ],
                "prompt_mean": emp["prompt_throughput"]["mean"],
                "prompt_ci95": [
                    emp["prompt_throughput"]["ci95_low"],
                    emp["prompt_throughput"]["ci95_high"],
                ],
                "ttft_mean": emp["ttft"]["mean"],
                "ttft_ci95": [emp["ttft"]["ci95_low"], emp["ttft"]["ci95_high"]],
            },
        }

    primary_vs_empirical = {
        model["model_id"]: {
            "primary_vram_peak_mib": model["vram_peak_mib"],
            "empirical_vram_peak_mib": empirical[EMPIRICAL_MODEL_ID_MAP[model["model_id"]]][
                "peak_vram_mib"
            ],
            "delta_mib": round(
                float(empirical[EMPIRICAL_MODEL_ID_MAP[model["model_id"]]]["peak_vram_mib"])
                - float(model["vram_peak_mib"]),
                2,
            ),
        }
        for model in models
    }

    return {
        "label": "empirical_benchmark_trials",
        "description": (
            "Second measured condition: 10-trial empirical_slm_benchmark_results.json "
            "runs (also embedded as `trials` in researchData.json). Kept separate from "
            "primary_system_performance; never substituted into the primary top-level "
            "model fields."
        ),
        "source_file": EMPIRICAL_BENCHMARK_FILENAME,
        "source_sha256": EMPIRICAL_BENCHMARK_SHA256,
        "n_trials_per_model": 10,
        "models": rows,
        "primary_vs_empirical_vram": primary_vs_empirical,
        "caveats": [
            "Trials are a separate measurement condition from system_metrics.json; "
            "VRAM peaks differ materially (e.g. Gemma-4:E2B 1510 MiB primary vs "
            "2036.69 MiB empirical trials).",
            "n = 10 repeated trials per model on one GTX 1050 Ti; bootstrap intervals "
            "describe trial-to-trial variability, not cross-hardware generalisation.",
            "Some trials include cold-start TTFT outliers (e.g. 4142 ms) and highly "
            "variable prompt throughput; use medians and intervals, not only means.",
        ],
    }


def verify_primary_system_metrics(
    models: list[dict[str, Any]],
    system_metrics: list[dict[str, Any]],
) -> dict[str, Any]:
    """Verify the 4 directly measured rows match system_metrics.json exactly."""

    by_system_name = {str(row["model"]): row for row in system_metrics}
    verified: list[str] = []
    for model in models:
        model_id = model["model_id"]
        system_name = SYSTEM_METRICS_MODEL_ID_MAP.get(model_id)
        if system_name is None:
            continue
        row = by_system_name.get(system_name)
        if row is None:
            raise ValueError(f"system_metrics.json missing {system_name!r}")
        for field in PRIMARY_TELEMETRY_FIELDS:
            expected = row[field]
            actual = model[field]
            if isinstance(expected, bool) or isinstance(actual, bool):
                if bool(expected) != bool(actual):
                    raise ValueError(f"primary telemetry mismatch for {model_id}.{field}")
            elif field in {"context_window_tested"}:
                if int(actual) != int(expected):
                    raise ValueError(f"primary telemetry mismatch for {model_id}.{field}")
            elif abs(float(actual) - float(expected)) > 1e-6:
                raise ValueError(f"primary telemetry mismatch for {model_id}.{field}")
        verified.append(model_id)

    return {
        "label": "primary_system_performance",
        "source_file": SYSTEM_METRICS_FILENAME,
        "source_sha256": SYSTEM_METRICS_SHA256,
        "verified_model_ids": sorted(verified),
        "unmatched_model_ids": sorted(
            m["model_id"] for m in models if m["model_id"] not in verified
        ),
        "description": (
            "Primary top-level model telemetry. The 4 rows present in "
            "system_metrics.json are verified field-for-field on load (Gemma-4:E2B "
            "1510 MiB peak VRAM, 468.2 prompt tok/s, 46.3 decode tok/s). The "
            "remaining 3 models are carried from researchData.json top-level records "
            "because system_metrics.json has no row for them; this gap is reported."
        ),
        "hardware_note": (
            "system_metrics.json is the primary measured base; the 10-trial "
            "empirical benchmark is a separate measured condition."
        ),
    }


def summarize_controlled_experiments(
    quant_comparison: dict[str, Any],
    mtp_ablation: dict[str, Any],
) -> dict[str, Any]:
    """Compact summaries of the controlled quant and MTP snapshots."""
    from slm_viability.stats import summarize_distribution

    quant = {
        arm: {
            "quantization": cfg["quantization"],
            "runs_n": len(cfg["runs"]),
            "throughput_tok_s": summarize_distribution(cfg["runs"]),
            "hardware": cfg["hardware"],
        }
        for arm, cfg in quant_comparison.items()
    }
    mtp = {
        "timestamp": mtp_ablation["timestamp"],
        "experiment": mtp_ablation["experiment"],
        "speedup_ratio": mtp_ablation["speedup_ratio"],
        "delta_throughput_pct": mtp_ablation["delta_throughput_pct"],
        "models": {
            arm: {
                "name": cfg["name"],
                "n": cfg["stats_tok_s"]["n"],
                "mean_tok_s": cfg["stats_tok_s"]["mean"],
                "ci95": [cfg["stats_tok_s"]["ci_low"], cfg["stats_tok_s"]["ci_high"]],
                "throughput_tok_s": summarize_distribution(cfg["individual_runs_tok_s"]),
                "hardware_telemetry": cfg["hardware_telemetry"],
            }
            for arm, cfg in mtp_ablation["models"].items()
        },
        "note": (
            "Controlled experiment snapshot; arm identifiers are upstream labels and "
            "differ from the primary system_metrics condition."
        ),
    }
    return {"quant_comparison": quant, "mtp_ablation": mtp}


def load_all_snapshots(snapshot_dir: Path | None = None) -> dict[str, Any]:
    """Load, SHA-256 verify, and flatten all Project 09 snapshot inputs."""
    base = snapshot_dir or DEFAULT_SNAPSHOT_DIR
    research_data = load_research_data(base, verify_sha256=True)
    cascade_oracle = load_cascade_oracle(base, verify_sha256=True)
    system_metrics = load_system_metrics(base, verify_sha256=True)
    empirical = load_empirical_benchmarks(base, verify_sha256=True)
    quant_comparison = load_quant_comparison(base, verify_sha256=True)
    mtp_ablation = load_mtp_ablation(base, verify_sha256=True)
    tariffs = load_tariffs(base)
    models = flatten_models(research_data)
    primary_system = verify_primary_system_metrics(models, system_metrics)
    empirical_summary = summarize_empirical_trials(models, research_data, empirical)
    controlled = summarize_controlled_experiments(quant_comparison, mtp_ablation)

    return {
        "provenance": {
            "upstream_repo": UPSTREAM_REPO,
            "upstream_license": UPSTREAM_LICENSE,
            "upstream_commit": UPSTREAM_COMMIT,
            "research_data_sha256": RESEARCH_DATA_SHA256,
            "cascade_oracle_sha256": CASCADE_ORACLE_SHA256,
            "system_metrics_sha256": SYSTEM_METRICS_SHA256,
            "empirical_benchmark_sha256": EMPIRICAL_BENCHMARK_SHA256,
            "quant_comparison_sha256": QUANT_COMPARISON_SHA256,
            "mtp_ablation_sha256": MTP_ABLATION_SHA256,
            "tariffs_as_of_date": tariffs["as_of_date"],
            "tariffs_fx_rate_brl_per_usd": tariffs.get("fx_rate_brl_per_usd"),
            "tariffs_fx_source": tariffs.get("fx_source"),
            "primary_hardware": research_data["metadata"]["primary_hardware"],
            "llama_cpp_build": research_data["metadata"]["llama_cpp_build"],
            "primary_system_performance": primary_system,
            "empirical_benchmark_trials": {
                "source_file": EMPIRICAL_BENCHMARK_FILENAME,
                "source_sha256": EMPIRICAL_BENCHMARK_SHA256,
                "n_trials_per_model": 10,
            },
            "controlled_experiments": {
                "quant_comparison_file": QUANT_COMPARISON_FILENAME,
                "quant_comparison_sha256": QUANT_COMPARISON_SHA256,
                "mtp_ablation_file": MTP_ABLATION_FILENAME,
                "mtp_ablation_sha256": MTP_ABLATION_SHA256,
            },
        },
        "models": models,
        "benchmarks": flatten_benchmarks(research_data),
        "sweeps": flatten_sweeps(research_data),
        "tariff_rows": flatten_tariffs(tariffs),
        "tariffs": tariffs,
        "cascade_oracle": cascade_oracle,
        "system_metrics": system_metrics,
        "empirical_summary": empirical_summary,
        "controlled_experiments": controlled,
        "research_questions": research_data.get("research_questions", []),
    }
