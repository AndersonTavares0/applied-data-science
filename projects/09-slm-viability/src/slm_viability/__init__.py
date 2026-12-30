"""Edge SLM Viability & Risk Decision Study (Project 09).

Provides SHA-256-verified ingestion of pinned GTX 1050 Ti benchmark telemetry,
Pareto frontier analysis, queueing/KV-cache capacity bounds, TCO and Monte Carlo
sensitivity modelling, leakage-free small-sample predictive ML, and a
pre-registered Go / Conditional / No-Go enterprise decision engine.
"""

from slm_viability.capacity import evaluate_capacity
from slm_viability.decision import evaluate_architectures, evaluate_scenarios
from slm_viability.ingest import (
    CASCADE_ORACLE_SHA256,
    RESEARCH_DATA_SHA256,
    UPSTREAM_COMMIT,
    UPSTREAM_REPO,
    load_all_snapshots,
    to_raw_tables,
)
from slm_viability.pareto import compute_pareto_frontier
from slm_viability.predict import ALLOWED_STATIC_FEATURES, run_predictive_cv
from slm_viability.tco import run_tco_analysis

__all__ = [
    "ALLOWED_STATIC_FEATURES",
    "CASCADE_ORACLE_SHA256",
    "RESEARCH_DATA_SHA256",
    "UPSTREAM_COMMIT",
    "UPSTREAM_REPO",
    "compute_pareto_frontier",
    "evaluate_architectures",
    "evaluate_capacity",
    "evaluate_scenarios",
    "load_all_snapshots",
    "run_predictive_cv",
    "run_tco_analysis",
    "to_raw_tables",
]
