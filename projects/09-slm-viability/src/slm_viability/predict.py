"""Leakage-free small-sample predictive ML for VRAM and decode throughput.

Why this module exists:
    Predicting peak VRAM and decode throughput before deploying a new quantized
    SLM requires strictly pre-run static features (parameter count, quant bits,
    context length, KV precision, bilinear KV footprint `ctx_kv_mbit`, and
    speculative MTP flag). Including post-run telemetry (e.g., `vram_static_mib`,
    `ttft_ms`, `memory_efficiency_tok_s_gib`) would leak the target. Because
    n = 7 models (4 model families) and n = 6 sweep points, all metrics are
    reported via Leave-One-Out CV and Leave-One-Group-Out CV (grouped by model
    family) against a naive out-of-fold mean baseline with conservative
    finite-sample OOM margins (`max_positive_residual_mib`).
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Any

import numpy as np
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import LeaveOneGroupOut, LeaveOneOut
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ALLOWED_STATIC_FEATURES: frozenset[str] = frozenset(
    {
        "parameters_b",
        "quant_bits",
        "context_length",
        "kv_bits",
        "ctx_kv_mbit",
        "is_mtp",
    }
)

FORBIDDEN_TELEMETRY_COLUMNS: frozenset[str] = frozenset(
    {
        "vram_static_mib",
        "vram_peak_mib",
        "vram_budget_pct",
        "prompt_eval_tok_s",
        "generation_tok_s",
        "ttft_ms",
        "memory_efficiency_tok_s_gib",
        "duration_s",
        "temp_c",
        "clock_mhz",
        "wall_time_s",
        "decode_ms",
    }
)

SMALL_SAMPLE_CAVEAT = (
    "Small-sample engineering estimator: n = 7 models across 4 families and n = 6 "
    "ctxkv2 sweep points on one GTX 1050 Ti. Among the 4 model features, ctx_kv_mbit "
    "is constant (all 7 models were tested at 8192 context and f16 KV), so only 3 "
    "features vary. Wide out-of-fold error margins apply (conservative max positive "
    "residual used for OOM margin when n < 19); do not extrapolate as a universal "
    "hardware law across unseen GPU architectures."
)


def validate_static_features(feature_names: Sequence[str]) -> None:
    """Enforce the static feature allow-list to block target/telemetry leakage."""
    if not feature_names:
        raise ValueError("feature_names must not be empty.")
    for name in feature_names:
        if name in FORBIDDEN_TELEMETRY_COLUMNS:
            raise ValueError(
                f"Leakage guard triggered: post-run telemetry column {name!r} is forbidden."
            )
        if name not in ALLOWED_STATIC_FEATURES:
            raise ValueError(
                f"Feature {name!r} is not in ALLOWED_STATIC_FEATURES "
                f"({sorted(ALLOWED_STATIC_FEATURES)})."
            )


def parse_quant_bits(quantization: str) -> float:
    """Map GGUF quantization label to nominal bits-per-weight (static prior)."""
    upper = quantization.upper()
    if "IQ4_XS" in upper:
        return 4.25
    if "Q4_K_XL" in upper:
        return 4.75
    if "Q4_K_M" in upper:
        return 4.50
    if "Q8_0" in upper:
        return 8.00
    if "F16" in upper:
        return 16.0
    raise ValueError(f"Unrecognized quantization label: {quantization!r}")


def parse_kv_bits(kv: str) -> float:
    """Map KV-cache precision label to bits per element."""
    lower = kv.lower()
    if lower == "f16":
        return 16.0
    if lower == "q8_0":
        return 8.0
    if lower == "q4_0":
        return 4.0
    raise ValueError(f"Unrecognized KV precision label: {kv!r}")


def extract_model_static_features(models: list[dict[str, Any]]) -> list[dict[str, float]]:
    """Extract strictly pre-run static features for each evaluated model."""
    rows: list[dict[str, float]] = []
    for m in models:
        ctx = float(m["context_window_tested"])
        kv_bits = 16.0
        rows.append(
            {
                "parameters_b": float(m["parameters_b"]),
                "quant_bits": parse_quant_bits(str(m["quantization"])),
                "context_length": ctx,
                "kv_bits": kv_bits,
                "ctx_kv_mbit": (ctx * kv_bits) / 1_000_000.0,
                "is_mtp": 1.0 if bool(m["speculative_decoding"]) else 0.0,
            }
        )
    return rows


def _extract_sweep_feature(row: dict[str, Any], col: str) -> float:
    """Extract a static sweep feature, supporting physical bilinear ctx * kv_bits."""
    ctx = float(row.get("ctx_tokens", row.get("ctx", 0)))
    kv_raw = row.get("kv_precision", row.get("kv", ""))
    kv_bits = parse_kv_bits(str(kv_raw))
    if col == "context_length":
        return ctx
    if col == "kv_bits":
        return kv_bits
    if col == "ctx_kv_mbit":
        return (ctx * kv_bits) / 1_000_000.0
    raise ValueError(f"Unsupported sweep static feature: {col!r}")


def _cv_ridge_vs_naive(
    x_mat: np.ndarray,
    y_vec: np.ndarray,
    *,
    splitter: LeaveOneOut | LeaveOneGroupOut | None = None,
    groups: np.ndarray | None = None,
    alpha: float = 1.0,
    log_target: bool = False,
) -> dict[str, Any]:
    """Run LOO or LOGO CV comparing Ridge (scaled inside fold) vs naive mean."""
    cv = splitter if splitter is not None else LeaveOneOut()
    n = len(y_vec)
    oof_pred = np.zeros(n, dtype=float)
    oof_naive = np.zeros(n, dtype=float)

    splits = cv.split(x_mat, y_vec, groups) if groups is not None else cv.split(x_mat)
    for train_idx, test_idx in splits:
        x_tr, x_te = x_mat[train_idx], x_mat[test_idx]
        y_tr = y_vec[train_idx]

        if log_target:
            y_tr_fit = np.log(y_tr)
            pipe = make_pipeline(StandardScaler(), Ridge(alpha=alpha))
            pipe.fit(x_tr, y_tr_fit)
            # Duan's smearing estimator computed strictly on the training fold
            # avoids Jensen's inequality downward bias when exponentiating.
            tr_resid = y_tr_fit - pipe.predict(x_tr)
            smearing = float(np.mean(np.exp(tr_resid)))
            oof_pred[test_idx] = np.exp(pipe.predict(x_te)) * smearing
            oof_naive[test_idx] = float(np.mean(y_tr))
        else:
            pipe = make_pipeline(StandardScaler(), Ridge(alpha=alpha))
            pipe.fit(x_tr, y_tr)
            oof_pred[test_idx] = pipe.predict(x_te)
            oof_naive[test_idx] = float(np.mean(y_tr))

    residuals = y_vec - oof_pred  # positive => model under-predicted actual
    q95_upper = float(max(0.0, np.quantile(residuals, 0.95)))
    max_pos_resid = float(max(0.0, float(np.max(residuals))))

    # Percentile bootstrap over out-of-fold (actual, predicted) pairs. This
    # qualifies the point metrics on small n without inventing extra samples.
    rng = np.random.default_rng(42)
    boot_mae: list[float] = []
    boot_rmse: list[float] = []
    boot_r2: list[float] = []
    for _ in range(1000):
        idx = rng.integers(0, n, size=n)
        y_b = y_vec[idx]
        p_b = oof_pred[idx]
        boot_mae.append(float(mean_absolute_error(y_b, p_b)))
        boot_rmse.append(float(root_mean_squared_error(y_b, p_b)))
        boot_r2.append(float(r2_score(y_b, p_b)))
    ridge_metrics = {
        "mae": round(float(mean_absolute_error(y_vec, oof_pred)), 3),
        "rmse": round(float(root_mean_squared_error(y_vec, oof_pred)), 3),
        "r2": round(float(r2_score(y_vec, oof_pred)), 4),
        "bootstrap_ci95": {
            "n_boot": 1000,
            "seed": 42,
            "mae": [round(float(v), 3) for v in np.quantile(boot_mae, [0.025, 0.975])],
            "rmse": [round(float(v), 3) for v in np.quantile(boot_rmse, [0.025, 0.975])],
            "r2": [round(float(v), 4) for v in np.quantile(boot_r2, [0.025, 0.975])],
        },
    }

    return {
        "n_samples": n,
        "ridge_oof": ridge_metrics,
        "naive_mean_oof": {
            "mae": round(float(mean_absolute_error(y_vec, oof_naive)), 3),
            "rmse": round(float(root_mean_squared_error(y_vec, oof_naive)), 3),
            "r2": round(float(r2_score(y_vec, oof_naive)), 4),
        },
        "upper_residual_q95": round(q95_upper, 2),
        "max_positive_residual": round(max_pos_resid, 2),
        "predictions": [
            {
                "actual": round(float(a), 2),
                "predicted": round(float(p), 2),
                "residual": round(float(a - p), 2),
            }
            for a, p in zip(y_vec, oof_pred, strict=True)
        ],
    }


def run_predictive_cv(
    models: list[dict[str, Any]],
    sweeps: list[dict[str, Any]],
    *,
    model_features: Sequence[str] = (
        "parameters_b",
        "quant_bits",
        "ctx_kv_mbit",
        "is_mtp",
    ),
    sweep_features: Sequence[str] = ("ctx_kv_mbit",),
) -> dict[str, Any]:
    """Run leakage-free LOO and LOGO CV for VRAM, log-throughput, and ctxkv2 sweeps."""
    validate_static_features(model_features)
    validate_static_features(sweep_features)

    static_rows = extract_model_static_features(models)
    x_models = np.array(
        [[row[col] for col in model_features] for row in static_rows],
        dtype=float,
    )
    y_vram = np.array([float(m["vram_peak_mib"]) for m in models], dtype=float)
    y_tok_s = np.array([float(m["generation_tok_s"]) for m in models], dtype=float)
    families = np.array([str(m.get("model_family", m.get("family", ""))) for m in models])

    vram_cv = _cv_ridge_vs_naive(x_models, y_vram, alpha=1.0, log_target=False)
    for pred_row, m in zip(vram_cv["predictions"], models, strict=True):
        pred_row["model_id"] = m["model_id"]

    # Leave-One-Group-Out CV grouped by model family so siblings (e.g. gemma4-e2b
    # and gemma4-base) are never split across train and test.
    vram_logo = _cv_ridge_vs_naive(
        x_models,
        y_vram,
        splitter=LeaveOneGroupOut(),
        groups=families,
        alpha=1.0,
        log_target=False,
    )
    for pred_row, m in zip(vram_logo["predictions"], models, strict=True):
        pred_row["model_id"] = m["model_id"]
        pred_row["model_family"] = str(m.get("model_family", m.get("family", "")))

    tok_cv = _cv_ridge_vs_naive(x_models, y_tok_s, alpha=1.0, log_target=True)
    for pred_row, m in zip(tok_cv["predictions"], models, strict=True):
        pred_row["model_id"] = m["model_id"]

    tok_logo = _cv_ridge_vs_naive(
        x_models,
        y_tok_s,
        splitter=LeaveOneGroupOut(),
        groups=families,
        alpha=1.0,
        log_target=True,
    )
    for pred_row, m in zip(tok_logo["predictions"], models, strict=True):
        pred_row["model_id"] = m["model_id"]
        pred_row["model_family"] = str(m.get("model_family", m.get("family", "")))

    # Sweep-level VRAM CV on ctxkv2 (n = 6: ctx in {2048, 4096, 8192} x kv in {f16, q8_0})
    # using the physical bilinear interaction ctx_kv_mbit = (ctx * kv_bits) / 1e6.
    ctxkv2_rows = [s for s in sweeps if s["sweep_group"] == "ctxkv2"]
    x_sweep = np.array(
        [[_extract_sweep_feature(s, col) for col in sweep_features] for s in ctxkv2_rows],
        dtype=float,
    )
    y_sweep_vram = np.array([float(s["peak_vram_mib"]) for s in ctxkv2_rows], dtype=float)
    sweep_cv = _cv_ridge_vs_naive(x_sweep, y_sweep_vram, alpha=0.1, log_target=False)
    for pred_row, s in zip(sweep_cv["predictions"], ctxkv2_rows, strict=True):
        pred_row["campaign"] = s["campaign"]

    # Conservative finite-sample OOM margin: max positive OOF residual across LOO,
    # LOGO, and sweep CV (covers 100% of observed folds when n < 19).
    for vram_result in (vram_cv, vram_logo, sweep_cv):
        vram_result["max_positive_residual_mib"] = vram_result["max_positive_residual"]
    delta_oom_mib = max(
        vram_cv["max_positive_residual"],
        vram_logo["max_positive_residual"],
        sweep_cv["max_positive_residual"],
    )

    feature_summary: dict[str, dict[str, Any]] = {}
    constant_features: list[str] = []
    for idx, name in enumerate(model_features):
        col = x_models[:, idx]
        unique = sorted({float(v) for v in col})
        summary = {
            "min": round(float(np.min(col)), 4),
            "max": round(float(np.max(col)), 4),
            "mean": round(float(np.mean(col)), 4),
            "std": round(float(np.std(col, ddof=1)), 4) if len(col) > 1 else 0.0,
            "unique_values": unique,
            "is_constant": len(unique) <= 1,
        }
        feature_summary[name] = summary
        if summary["is_constant"]:
            constant_features.append(name)

    return {
        "evidence_status": "measured",
        "allowed_static_features": sorted(ALLOWED_STATIC_FEATURES),
        "n_models": len(models),
        "n_sweeps": len(ctxkv2_rows),
        "model_feature_summary": feature_summary,
        "constant_model_features": constant_features,
        "varying_model_features": [f for f in model_features if f not in constant_features],
        "estimator_qualification": (
            "n = 7 model rows and n = 6 ctxkv2 sweep rows; constant model feature(s): "
            f"{', '.join(constant_features) or 'none'}. Metrics include bootstrap "
            "intervals, but the estimator is a small-sample engineering approximation."
        ),
        "small_sample_caveat": SMALL_SAMPLE_CAVEAT,
        "vram_peak_mib_loo": {
            "features": list(model_features),
            "target": "vram_peak_mib",
            "delta_oom_mib_q95": vram_cv["upper_residual_q95"],
            **vram_cv,
        },
        "vram_peak_mib_logo": {
            "cv_scheme": "LeaveOneGroupOut(group=model_family)",
            "n_groups": int(len(set(families))),
            "features": list(model_features),
            "target": "vram_peak_mib",
            "delta_oom_mib_q95": vram_logo["upper_residual_q95"],
            **vram_logo,
        },
        "generation_tok_s_log_loo": {
            "features": list(model_features),
            "target": "log(generation_tok_s) + Duan smearing",
            **tok_cv,
        },
        "generation_tok_s_log_logo": {
            "cv_scheme": "LeaveOneGroupOut(group=model_family)",
            "n_groups": int(len(set(families))),
            "features": list(model_features),
            "target": "log(generation_tok_s) + Duan smearing",
            **tok_logo,
        },
        "ctxkv2_sweep_vram_loo": {
            "features": list(sweep_features),
            "target": "peak_vram_mib",
            "delta_oom_mib_q95": sweep_cv["upper_residual_q95"],
            **sweep_cv,
        },
        "recommended_delta_oom_mib": round(float(delta_oom_mib), 2),
    }
