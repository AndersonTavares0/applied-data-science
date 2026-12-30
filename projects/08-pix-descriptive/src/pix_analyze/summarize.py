"""Pure-Python descriptive summary for exported Pix dbt marts.

No database or network access. Computes municipal concentration metrics
(top-10 / top-50 share, Herfindahl-Hirschman Index, Gini coefficient, and the
unassigned `N/D` bucket share) and summarizes monthly reconciliation residuals.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from typing import Any

ATTRIBUTION = "Banco Central do Brasil — Pix_DadosAbertos (ODbL 1.0)"

_ND_MARKERS = frozenset({"", "0", "n/d", "nd", "nao informado", "não informado"})


def compute_hhi(values: Sequence[float]) -> float | None:
    """Herfindahl-Hirschman Index on shares (`sum(s_i^2)` in `[0, 1]`)."""
    if not values:
        return None
    floats = [float(v) for v in values]
    if any(v < 0 for v in floats):
        raise ValueError("HHI values must be non-negative")
    total = sum(floats)
    if total <= 0:
        return None
    return sum((v / total) ** 2 for v in floats)


def compute_gini(values: Sequence[float]) -> float | None:
    """Gini coefficient for non-negative values (`0` = equality, approaches `1` = monopoly)."""
    if not values:
        return None
    ordered = sorted(float(v) for v in values)
    if ordered[0] < 0:
        raise ValueError("Gini values must be non-negative")
    total = sum(ordered)
    if total <= 0:
        return None
    n = len(ordered)
    weighted_sum = sum((i + 1) * val for i, val in enumerate(ordered))
    gini = (2.0 * weighted_sum) / (n * total) - (n + 1) / n
    return max(0.0, min(1.0, gini))


def _is_nd_bucket(row: Mapping[str, Any]) -> bool:
    if row.get("is_unclassified_municipality"):  # the mart leaves its code and name NULL
        return True
    for key in ("municipio_ibge", "municipio", "sigla_regiao"):
        val = row.get(key)
        if val is None:
            continue
        if str(val).strip().lower() in _ND_MARKERS:
            return True
    return False


def _first_numeric(row: Mapping[str, Any], keys: tuple[str, ...]) -> float | None:
    for key in keys:
        val = row.get(key)
        if val is not None and val != "":
            return float(val)
    return None


def _row_value(row: Mapping[str, Any]) -> float:
    direct = _first_numeric(
        row, ("payer_value_brl", "total_value", "valor_total", "vl_total", "valor")
    )
    if direct is not None:
        return direct
    parts = [
        float(row[k])
        for k in ("vl_pagadorpf", "vl_pagadorpj", "vl_recebedorpf", "vl_recebedorpj")
        if row.get(k) not in (None, "")
    ]
    return sum(parts)


def _row_count(row: Mapping[str, Any]) -> float:
    direct = _first_numeric(
        row, ("payer_count", "total_count", "quantidade_total", "qt_total", "quantidade")
    )
    if direct is not None:
        return direct
    parts = [
        float(row[k])
        for k in ("qt_pagadorpf", "qt_pagadorpj", "qt_recebedorpf", "qt_recebedorpj")
        if row.get(k) not in (None, "")
    ]
    return sum(parts)


def _top_k_share(values: Sequence[float], k: int) -> float | None:
    total = sum(values)
    if total <= 0:
        return None
    top = sorted(values, reverse=True)[:k]
    return sum(top) / total


def _summarize_latest_concentration(rows: Sequence[Mapping[str, Any]]) -> dict[str, Any] | None:
    if not rows:
        return None
    latest_anomes = max(int(r["anomes"]) for r in rows if r.get("anomes") is not None)
    latest_rows = [
        r for r in rows if r.get("anomes") is not None and int(r["anomes"]) == latest_anomes
    ]

    known_rows = [r for r in latest_rows if not _is_nd_bucket(r)]
    nd_rows = [r for r in latest_rows if _is_nd_bucket(r)]

    known_values = [_row_value(r) for r in known_rows]
    known_counts = [_row_count(r) for r in known_rows]
    nd_value = sum(_row_value(r) for r in nd_rows)
    nd_count = sum(_row_count(r) for r in nd_rows)

    grand_value = sum(known_values) + nd_value
    grand_count = sum(known_counts) + nd_count

    return {
        "anomes": latest_anomes,
        "municipality_count": len(known_rows),
        "top_10_value_share": _top_k_share(known_values, 10),
        "top_50_value_share": _top_k_share(known_values, 50),
        "top_10_count_share": _top_k_share(known_counts, 10),
        "top_50_count_share": _top_k_share(known_counts, 50),
        "hhi_value": compute_hhi(known_values),
        "hhi_count": compute_hhi(known_counts),
        "gini_value": compute_gini(known_values),
        "gini_count": compute_gini(known_counts),
        "nd_bucket_value_share": (nd_value / grand_value) if grand_value > 0 else None,
        "nd_bucket_count_share": (nd_count / grand_count) if grand_count > 0 else None,
    }


def _summarize_reconciliation(rows: Sequence[Mapping[str, Any]]) -> dict[str, Any]:
    count_residuals: list[float] = []
    value_residuals: list[float] = []
    for row in rows:
        c_res = _first_numeric(
            row, ("payer_count_residual_pct", "count_residual_pct", "abs_count_residual_pct")
        )
        v_res = _first_numeric(
            row, ("payer_value_residual_pct", "value_residual_pct", "abs_value_residual_pct")
        )
        if c_res is not None:
            count_residuals.append(abs(c_res))
        if v_res is not None:
            value_residuals.append(abs(v_res))

    ordered = sorted(rows, key=lambda r: int(r["anomes"])) if rows else []
    return {
        "months_checked": len(ordered),
        "max_abs_count_residual_pct": max(count_residuals) if count_residuals else None,
        "max_abs_value_residual_pct": max(value_residuals) if value_residuals else None,
        "months": list(ordered),
    }


def summarize_pix(payload: Mapping[str, Any]) -> dict[str, Any]:
    """Produce the canonical `pix_summary.json` artifact from exported dbt marts."""
    monthly_flows = list(payload.get("monthly_flows") or [])
    municipality_concentration = list(payload.get("municipality_concentration") or [])
    reconciliation = list(payload.get("reconciliation") or [])

    monthly_flows_sorted = sorted(monthly_flows, key=lambda r: int(r["anomes"]))
    months = sorted({int(r["anomes"]) for r in monthly_flows_sorted if r.get("anomes") is not None})

    return {
        "attribution": ATTRIBUTION,
        "months_covered": {
            "count": len(months),
            "start_ym": months[0] if months else None,
            "end_ym": months[-1] if months else None,
            "months": months,
        },
        "monthly_flows": monthly_flows_sorted,
        "latest_month_concentration": _summarize_latest_concentration(municipality_concentration),
        "reconciliation_summary": _summarize_reconciliation(reconciliation),
    }
