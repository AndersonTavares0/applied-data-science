"""Focus survey freshness SLO check extracted from the refresh workflow."""

from __future__ import annotations

import datetime as dt
from typing import Any

from sqlalchemy import Engine, text


def _coerce_date(value: Any) -> dt.date | None:
    if value is None:
        return None
    if isinstance(value, dt.datetime):
        return value.date()
    if isinstance(value, dt.date):
        return value
    if isinstance(value, str):
        return dt.date.fromisoformat(value)
    raise TypeError(f"Unsupported survey_date type: {type(value).__name__}")


def check_focus_freshness(
    engine: Engine,
    *,
    max_age_days: int = 14,
    today: dt.date | None = None,
) -> dict[str, Any]:
    """Check whether `stg_focus_annual` meets the freshness SLO window."""
    if max_age_days < 0:
        raise ValueError(f"max_age_days must be non-negative, got {max_age_days}")

    reference_date = today if today is not None else dt.date.today()

    with engine.connect() as conn:
        raw_latest, n_rows = conn.execute(
            text("select max(survey_date), count(*) from analytics_staging.stg_focus_annual")
        ).one()
        n_mart = conn.execute(
            text("select count(*) from analytics_marts.fct_ipca_forecast_vs_actual")
        ).scalar_one()

    latest_date = _coerce_date(raw_latest)
    age_days = (reference_date - latest_date).days if latest_date is not None else None
    breached = age_days is None or age_days > max_age_days

    return {
        "checked_at_utc": dt.datetime.now(dt.UTC).isoformat(),
        "latest_survey_date": latest_date.isoformat() if latest_date is not None else None,
        "age_days": age_days,
        "slo_max_age_days": max_age_days,
        "stg_focus_annual_rows": int(n_rows),
        "fct_ipca_forecast_vs_actual_rows": int(n_mart),
        "breached": breached,
    }
