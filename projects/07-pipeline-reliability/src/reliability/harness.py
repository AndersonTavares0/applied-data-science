"""Trial execution harness and fault injection scenarios for Project 07.

All primary durations use `time.monotonic()` rather than wall-clock timestamps
or scrape-resolution metrics. Every fault scenario separates preparation
(excluded from timers) from timed detection and timed recovery.
"""

from __future__ import annotations

import csv
import datetime as dt
import hashlib
import io
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

SCENARIOS = (
    "S1_backup_integrity",
    "S2_fixture_schema",
    "S3_freshness_slo",
)

_DOCKER_IMAGE = "postgres:18"
_HASH_CHUNK_BYTES = 65_536
_SAFE_DB_NAME = re.compile(r"^[a-zA-Z0-9_]+$")
_VERIFY_SUFFIX = "_restore_verify"
_REVIEWS_FIXTURE_REL = Path(
    "projects/01-retail-analytics/tests/fixtures/ci/olist_order_reviews_dataset.csv"
)
_FRESHNESS_SCRIPT_REL = Path("projects/07-pipeline-reliability/scripts/check_focus_freshness.py")
_FINGERPRINT_SCRIPT_REL = Path("projects/07-pipeline-reliability/scripts/compute_fingerprint.py")


class PreparationError(RuntimeError):
    """Raised when fault/trial preparation fails before measurement begins.

    Only these failures invalidate a trial. Once a fault has been injected, any
    later exception is a valid observed failure outcome and must be retained.
    """


@dataclass(frozen=True)
class DbConfig:
    """PostgreSQL connection parameters loaded from environment variables."""

    host: str
    port: int
    user: str
    password: str
    database: str


def load_db_config() -> DbConfig:
    """Read PostgreSQL connection settings from `POSTGRES_*` environment variables."""
    return DbConfig(
        host=os.environ.get("POSTGRES_HOST", "localhost"),
        port=int(os.environ.get("POSTGRES_PORT", "5433")),
        user=os.environ.get("POSTGRES_USER", "portfolio"),
        password=os.environ.get("POSTGRES_PASSWORD", "portfolio"),
        database=os.environ.get("POSTGRES_DB", "olist"),
    )


def _quote_ident(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'


def _verify_db_name(source_db: str) -> str:
    if not source_db or not _SAFE_DB_NAME.fullmatch(source_db):
        raise ValueError(f"Unsafe database name: {source_db!r}")
    return f"{source_db}{_VERIFY_SUFFIX}"


def _require_ci_database(database: str, *, scenario: str) -> None:
    if not database.endswith("_ci"):
        raise PreparationError(
            f"[REFUSED] {scenario} truncates analytics_staging/analytics_marts tables; "
            f"POSTGRES_DB={database!r} does not end in '_ci'. Point it at a throwaway "
            "database (see docs/ci-fixture.md)."
        )


def _make_engine(
    config: DbConfig,
    database: str,
    *,
    autocommit: bool = False,
    connect_timeout: int | None = None,
) -> Any:
    from sqlalchemy import create_engine
    from sqlalchemy.engine import URL

    url = URL.create(
        drivername="postgresql+psycopg",
        username=config.user,
        password=config.password,
        host=config.host,
        port=config.port,
        database=database,
    )
    kwargs: dict[str, Any] = {}
    if autocommit:
        kwargs["isolation_level"] = "AUTOCOMMIT"
    if connect_timeout is not None:
        kwargs["connect_args"] = {"connect_timeout": connect_timeout}
    return create_engine(url, **kwargs)


def _sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(_HASH_CHUNK_BYTES), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _probe_version(cmd: list[str]) -> str | None:
    if shutil.which(cmd[0]) is None:
        return None
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=10, check=False)
    except (OSError, subprocess.SubprocessError):
        return None
    output = (proc.stdout or proc.stderr or "").strip()
    if not output:
        return None
    return output.splitlines()[0].strip()


def _memory_total_mb() -> int | None:
    """Total physical memory in MiB from /proc/meminfo when available."""
    try:
        for line in Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
            if line.startswith("MemTotal:"):
                return round(int(line.split()[1]) / 1024)
    except (OSError, ValueError, IndexError):
        return None
    return None


def _postgres_server_version() -> str | None:
    """Ask the running PostgreSQL server for `select version()`.

    The `psql` client binary on a GitHub-hosted runner can be a different major
    version from the `postgres:18` service container; recording both separately
    avoids reporting the client version as the server version.
    """
    try:
        from sqlalchemy import text

        config = load_db_config()
        engine = _make_engine(config, config.database, connect_timeout=3)
        try:
            with engine.connect() as conn:
                value = conn.execute(text("select version()")).scalar()
        finally:
            engine.dispose()
        return str(value).strip() if value else None
    except Exception:
        return None


def collect_environment() -> dict[str, str | int | None]:
    """Capture runner OS, CPU/RAM, toolchain and server provenance."""
    return {
        "os": platform.platform(),
        "cpu_count": os.cpu_count(),
        "memory_total_mb": _memory_total_mb(),
        "python": platform.python_version(),
        "uv": _probe_version(["uv", "--version"]),
        "node": _probe_version(["node", "--version"]),
        "postgres_client": _probe_version(["psql", "--version"]),
        "postgres_server": _postgres_server_version(),
        "postgres_image": _DOCKER_IMAGE,
        "postgres_image_id": _probe_version(
            ["docker", "image", "inspect", "--format", "{{.Id}}", _DOCKER_IMAGE]
        ),
        "terraform": _probe_version(["terraform", "version"]),
    }


def _run_cmd(
    cmd: list[str],
    *,
    cwd: Path,
    env: dict[str, str] | None = None,
) -> subprocess.CompletedProcess[str]:
    merged_env = dict(os.environ)
    if env:
        merged_env.update(env)
    return subprocess.run(
        cmd,
        cwd=cwd,
        env=merged_env,
        capture_output=True,
        text=True,
        check=False,
    )


def _escape_prom_label(value: str) -> str:
    return value.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")


def _prom_labels(labels: dict[str, str]) -> str:
    inner = ",".join(f'{k}="{_escape_prom_label(str(v))}"' for k, v in labels.items())
    return f"{{{inner}}}"


def format_prometheus_metrics(
    trial: dict[str, Any],
    reference_fingerprint: str | None = None,
) -> str:
    """Render a trial record in Prometheus textfile exposition format.

    `pipeline_fingerprint_match` is emitted only for an RQ1 trial with a known
    artifact fingerprint and a supplied reference; without either the comparison
    is unknown and the metric is omitted rather than faked as a match.
    """
    mode = str(trial.get("mode", "unknown"))
    trial_id = str(trial.get("trial_id", "unknown"))
    valid_val = 1 if trial.get("valid", False) else 0

    lines: list[str] = [
        "# HELP pipeline_reliability_trial_valid Whether the trial produced a valid observation.",
        "# TYPE pipeline_reliability_trial_valid gauge",
    ]

    if mode == "rq1":
        lines.append(
            f"pipeline_reliability_trial_valid"
            f"{_prom_labels({'mode': mode, 'trial_id': trial_id})} {valid_val}"
        )
        success_val = 1 if trial.get("rebuild_success", False) else 0
        lines.extend(
            [
                "# HELP pipeline_rebuild_success Whether the RQ1 rebuild passed.",
                "# TYPE pipeline_rebuild_success gauge",
                f"pipeline_rebuild_success{_prom_labels({'trial_id': trial_id})} {success_val}",
            ]
        )
        if trial.get("rebuild_seconds") is not None:
            lines.extend(
                [
                    "# HELP pipeline_rebuild_duration_seconds Total RQ1 rebuild wall time.",
                    "# TYPE pipeline_rebuild_duration_seconds gauge",
                    f"pipeline_rebuild_duration_seconds"
                    f"{_prom_labels({'trial_id': trial_id})} {trial['rebuild_seconds']}",
                ]
            )
        stage_seconds = trial.get("stage_seconds") or {}
        if any(v is not None for v in stage_seconds.values()):
            lines.extend(
                [
                    "# HELP pipeline_stage_duration_seconds Duration of each RQ1 stage.",
                    "# TYPE pipeline_stage_duration_seconds gauge",
                ]
            )
            for stage, seconds in stage_seconds.items():
                if seconds is not None:
                    lines.append(
                        f"pipeline_stage_duration_seconds"
                        f"{_prom_labels({'trial_id': trial_id, 'stage': stage})} {seconds}"
                    )
        trial_fingerprint = trial.get("artifact_fingerprint")
        if reference_fingerprint and trial_fingerprint:
            match_val = 1 if str(trial_fingerprint) == reference_fingerprint else 0
            lines.extend(
                [
                    "# HELP pipeline_fingerprint_match Whether the trial artifact "
                    "fingerprint matches the reference SHA-256.",
                    "# TYPE pipeline_fingerprint_match gauge",
                    f"pipeline_fingerprint_match{_prom_labels({'trial_id': trial_id})} {match_val}",
                ]
            )
    elif mode == "rq2":
        scenario = str(trial.get("scenario", "unknown"))
        base = {"scenario": scenario, "trial_id": trial_id}
        lines.append(
            f"pipeline_reliability_trial_valid{_prom_labels({'mode': mode, **base})} {valid_val}"
        )
        detected_val = 1 if trial.get("detected", False) else 0
        recovered_val = 1 if trial.get("recovered", False) else 0
        lines.extend(
            [
                "# HELP pipeline_fault_detected Whether the fault was detected.",
                "# TYPE pipeline_fault_detected gauge",
                f"pipeline_fault_detected{_prom_labels(base)} {detected_val}",
            ]
        )
        if trial.get("detection_seconds") is not None:
            lines.extend(
                [
                    "# HELP pipeline_fault_detection_seconds Seconds to detect the fault.",
                    "# TYPE pipeline_fault_detection_seconds gauge",
                    f"pipeline_fault_detection_seconds"
                    f"{_prom_labels(base)} {trial['detection_seconds']}",
                ]
            )
        lines.extend(
            [
                "# HELP pipeline_fault_recovered Whether the system recovered cleanly.",
                "# TYPE pipeline_fault_recovered gauge",
                f"pipeline_fault_recovered{_prom_labels(base)} {recovered_val}",
            ]
        )
        if trial.get("recovery_seconds") is not None:
            lines.extend(
                [
                    "# HELP pipeline_fault_recovery_seconds Seconds to recover cleanly.",
                    "# TYPE pipeline_fault_recovery_seconds gauge",
                    f"pipeline_fault_recovery_seconds"
                    f"{_prom_labels(base)} {trial['recovery_seconds']}",
                ]
            )
    else:
        lines.append(
            f"pipeline_reliability_trial_valid"
            f"{_prom_labels({'mode': mode, 'trial_id': trial_id})} {valid_val}"
        )

    return "\n".join(lines) + "\n"


def _run_stage_commands(
    commands: list[tuple[list[str], Path]],
) -> tuple[bool, float, str | None]:
    start = time.monotonic()
    for cmd, cwd in commands:
        try:
            proc = _run_cmd(cmd, cwd=cwd)
        except OSError as exc:
            elapsed = round(time.monotonic() - start, 3)
            return False, elapsed, f"{cmd[0]}: {exc}"
        if proc.returncode != 0:
            elapsed = round(time.monotonic() - start, 3)
            detail = (proc.stderr or proc.stdout or "").strip().splitlines()
            tail = detail[-1] if detail else f"exit code {proc.returncode}"
            return False, elapsed, f"{' '.join(cmd)} failed (rc={proc.returncode}): {tail}"
    return True, round(time.monotonic() - start, 3), None


def run_rq1_trial(
    repo_root: Path,
    *,
    trial_id: str,
    commit_sha: str,
    run_id: str,
    skip_install: bool = False,
) -> dict[str, Any]:
    """Execute one verification-pipeline rebuild trial on the synthetic fixture."""
    started_at = dt.datetime.now(dt.UTC).isoformat()
    environment = collect_environment()
    stage_seconds: dict[str, float | None] = {
        "deps_install": None,
        "lint": None,
        "pytest": None,
        "offline_contract": None,
        "dbt_ci": None,
        "backup_verify": None,
        "fingerprint": None,
    }
    valid = True
    invalid_reason: str | None = None
    rebuild_success = False
    failed_stage: str | None = None
    artifact_fingerprint: str | None = None

    overall_start = time.monotonic()

    # Stage 1: deps_install (failures before verification begins mark the trial invalid).
    if not skip_install:
        ok, elapsed, err = _run_stage_commands(
            [
                (["uv", "sync", "--locked"], repo_root),
                (["npm", "ci"], repo_root / "web"),
            ]
        )
        stage_seconds["deps_install"] = elapsed
        if not ok:
            valid = False
            invalid_reason = f"deps_install failed before verification: {err}"
            failed_stage = "deps_install"

    # Stages 2-6: verification commands. Failures here are valid study data.
    verification_stages: list[tuple[str, list[tuple[list[str], Path]]]] = [
        (
            "lint",
            [
                (["uv", "run", "ruff", "check", "."], repo_root),
                (["uv", "run", "ruff", "format", "--check", "."], repo_root),
            ],
        ),
        ("pytest", [(["uv", "run", "pytest"], repo_root)]),
        (
            "offline_contract",
            [
                (
                    ["uv", "run", "python", "web/scripts/export_data.py", "--check", "--offline"],
                    repo_root,
                )
            ],
        ),
        ("dbt_ci", [(["uv", "run", "python", "tasks.py", "dbt-ci"], repo_root)]),
        (
            "backup_verify",
            [(["uv", "run", "python", "tasks.py", "db-backup-verify", "--via-docker"], repo_root)],
        ),
    ]

    if valid:
        all_passed = True
        for stage_name, commands in verification_stages:
            ok, elapsed, _err = _run_stage_commands(commands)
            stage_seconds[stage_name] = elapsed
            if not ok:
                all_passed = False
                failed_stage = stage_name
                break

        # Stage 7: deterministic artifact fingerprint (executed via uv run so the
        # outer harness stays stdlib-only on clean runners before Stage 1).
        if all_passed:
            fp_start = time.monotonic()
            try:
                fp_proc = _run_cmd(
                    ["uv", "run", "python", str(_FINGERPRINT_SCRIPT_REL)],
                    cwd=repo_root,
                )
                if fp_proc.returncode == 0 and fp_proc.stdout.strip():
                    fp_info = json.loads(fp_proc.stdout.strip().splitlines()[-1])
                    artifact_fingerprint = str(fp_info["sha256"])
                    rebuild_success = True
                else:
                    failed_stage = "fingerprint"
                    rebuild_success = False
            except Exception:
                failed_stage = "fingerprint"
                rebuild_success = False
            finally:
                stage_seconds["fingerprint"] = round(time.monotonic() - fp_start, 3)

    rebuild_seconds = round(time.monotonic() - overall_start, 3)
    finished_at = dt.datetime.now(dt.UTC).isoformat()

    return {
        "mode": "rq1",
        "trial_id": trial_id,
        "commit_sha": commit_sha,
        "run_id": run_id,
        "started_at_utc": started_at,
        "finished_at_utc": finished_at,
        "valid": valid,
        "invalid_reason": invalid_reason,
        "rebuild_success": rebuild_success,
        "failed_stage": failed_stage,
        "rebuild_seconds": rebuild_seconds,
        "stage_seconds": stage_seconds,
        "artifact_fingerprint": artifact_fingerprint,
        "environment": environment,
    }


def _mutate_reviews_csv(original_text: str) -> str:
    """Set the first data row's `review_score` to '9' to violate dbt range/accepted tests."""
    reader = csv.DictReader(io.StringIO(original_text))
    if not reader.fieldnames or "review_score" not in reader.fieldnames:
        raise ValueError("review_score column not found in CI reviews fixture")
    rows = list(reader)
    if not rows:
        raise ValueError("CI reviews fixture has no data rows")
    rows[0]["review_score"] = "9"

    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=reader.fieldnames, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue()


def _run_s1_backup_integrity(repo_root: Path) -> tuple[bool, float, bool, float]:
    """Run S1: truncated dump detection + clean backup/restore recovery."""
    from sqlalchemy import text

    config = load_db_config()
    verify_db = _verify_db_name(config.database)
    pg_env = {"PGPASSWORD": config.password}

    # Prep (excluded from timers): ensure dbt-ci DB is built, dump, hash, then truncate 50%.
    try:
        prep = _run_cmd(["uv", "run", "python", "tasks.py", "dbt-ci"], cwd=repo_root)
    except Exception as exc:
        raise PreparationError(f"S1 prep dbt-ci raised: {exc}") from exc
    if prep.returncode != 0:
        raise PreparationError(f"S1 prep dbt-ci failed (rc={prep.returncode})")

    with tempfile.TemporaryDirectory(prefix="p07_s1_") as tmp_dir:
        backup_dir = Path(tmp_dir)
        dump_path = backup_dir / "dump.pg"
        docker_user = f"{os.getuid()}:{os.getgid()}" if hasattr(os, "getuid") else None
        user_flags = ["--user", docker_user] if docker_user else []

        dump_cmd = [
            "docker",
            "run",
            "--rm",
            *user_flags,
            "--network",
            "host",
            "-e",
            "PGPASSWORD",
            "-v",
            f"{backup_dir}:/backup",
            _DOCKER_IMAGE,
            "pg_dump",
            "-h",
            config.host,
            "-p",
            str(config.port),
            "-U",
            config.user,
            "-Fc",
            "-f",
            "/backup/dump.pg",
            config.database,
        ]
        try:
            dump_proc = _run_cmd(dump_cmd, cwd=repo_root, env=pg_env)
        except Exception as exc:
            raise PreparationError(f"S1 prep pg_dump raised: {exc}") from exc
        if dump_proc.returncode != 0 or not dump_path.exists():
            raise PreparationError(f"S1 prep pg_dump failed (rc={dump_proc.returncode})")

        try:
            expected_sha256 = _sha256_file(dump_path)
            original_size = dump_path.stat().st_size
            if original_size < 2:
                raise RuntimeError(f"dump unexpectedly small ({original_size} bytes)")
            with dump_path.open("r+b") as handle:
                handle.truncate(original_size // 2)
        except Exception as exc:
            raise PreparationError(f"S1 prep truncate failed: {exc}") from exc

        # Detection (timed): check SHA-256 first; only attempt pg_restore if the
        # checksum did not already catch the corruption.
        det_start = time.monotonic()
        actual_sha256 = _sha256_file(dump_path)
        if actual_sha256 != expected_sha256:
            detected = True
        else:
            admin_engine = _make_engine(config, "postgres", autocommit=True)
            try:
                with admin_engine.connect() as conn:
                    conn.execute(
                        text(f"DROP DATABASE IF EXISTS {_quote_ident(verify_db)} WITH (FORCE)")
                    )
                    conn.execute(text(f"CREATE DATABASE {_quote_ident(verify_db)}"))

                restore_cmd = [
                    "docker",
                    "run",
                    "--rm",
                    *user_flags,
                    "--network",
                    "host",
                    "-e",
                    "PGPASSWORD",
                    "-v",
                    f"{backup_dir}:/backup",
                    _DOCKER_IMAGE,
                    "pg_restore",
                    "-h",
                    config.host,
                    "-p",
                    str(config.port),
                    "-U",
                    config.user,
                    "--no-owner",
                    "--no-privileges",
                    "-d",
                    verify_db,
                    "/backup/dump.pg",
                ]
                restore_proc = _run_cmd(restore_cmd, cwd=repo_root, env=pg_env)
            finally:
                try:
                    with admin_engine.connect() as conn:
                        conn.execute(
                            text(f"DROP DATABASE IF EXISTS {_quote_ident(verify_db)} WITH (FORCE)")
                        )
                finally:
                    admin_engine.dispose()

            detected = restore_proc.returncode != 0
        detection_seconds = round(time.monotonic() - det_start, 3)

    # Recovery (timed): clean db-backup-verify run returning exit 0 and status=ok.
    rec_start = time.monotonic()
    rec_proc = _run_cmd(
        ["uv", "run", "python", "tasks.py", "db-backup-verify", "--via-docker"],
        cwd=repo_root,
    )
    recovered = rec_proc.returncode == 0 and "status=ok" in (rec_proc.stdout or "")
    recovery_seconds = round(time.monotonic() - rec_start, 3)

    return detected, detection_seconds, recovered, recovery_seconds


def _run_s2_fixture_schema(repo_root: Path) -> tuple[bool, float, bool, float]:
    """Run S2: invalid review_score in CI fixture -> dbt-ci detection -> restore & rerun."""
    fixture_path = repo_root / _REVIEWS_FIXTURE_REL
    try:
        original_bytes = fixture_path.read_bytes()
        mutated_text = _mutate_reviews_csv(original_bytes.decode("utf-8"))
        fixture_path.write_text(mutated_text, encoding="utf-8")
    except Exception as exc:
        raise PreparationError(f"S2 prep fixture mutation failed: {exc}") from exc

    try:
        # Detection (timed): dbt-ci must exit non-zero.
        det_start = time.monotonic()
        det_proc = _run_cmd(["uv", "run", "python", "tasks.py", "dbt-ci"], cwd=repo_root)
        detected = det_proc.returncode != 0
        detection_seconds = round(time.monotonic() - det_start, 3)

        # Recovery (timed): restore original CSV and rerun dbt-ci to exit 0.
        rec_start = time.monotonic()
        fixture_path.write_bytes(original_bytes)
        rec_proc = _run_cmd(["uv", "run", "python", "tasks.py", "dbt-ci"], cwd=repo_root)
        recovered = rec_proc.returncode == 0
        recovery_seconds = round(time.monotonic() - rec_start, 3)
    finally:
        fixture_path.write_bytes(original_bytes)

    return detected, detection_seconds, recovered, recovery_seconds


def _run_s3_freshness_slo(repo_root: Path) -> tuple[bool, float, bool, float]:
    """Run S3: stale Focus survey_date -> freshness script breach -> fresh update & pass."""
    from sqlalchemy import text

    config = load_db_config()
    _require_ci_database(config.database, scenario="S3_freshness_slo")
    engine = _make_engine(config, config.database)
    today = dt.date.today()
    stale_date = today - dt.timedelta(days=21)
    fresh_date = today - dt.timedelta(days=2)

    script_path = repo_root / _FRESHNESS_SCRIPT_REL
    src_path = str(repo_root / "projects" / "07-pipeline-reliability" / "src")
    existing_pp = os.environ.get("PYTHONPATH")
    script_env = {
        "PYTHONPATH": os.pathsep.join([src_path, existing_pp] if existing_pp else [src_path])
    }

    # Prep (excluded from timers): seed stale Focus staging + mart row.
    try:
        with engine.begin() as conn:
            conn.execute(text("CREATE SCHEMA IF NOT EXISTS analytics_staging"))
            conn.execute(text("CREATE SCHEMA IF NOT EXISTS analytics_marts"))
            conn.execute(
                text(
                    "CREATE TABLE IF NOT EXISTS analytics_staging.stg_focus_annual "
                    "(survey_date date)"
                )
            )
            conn.execute(
                text(
                    "CREATE TABLE IF NOT EXISTS analytics_marts.fct_ipca_forecast_vs_actual "
                    "(target_year integer)"
                )
            )
            conn.execute(text("TRUNCATE TABLE analytics_staging.stg_focus_annual"))
            conn.execute(text("TRUNCATE TABLE analytics_marts.fct_ipca_forecast_vs_actual"))
            conn.execute(
                text(
                    "INSERT INTO analytics_staging.stg_focus_annual (survey_date) "
                    "VALUES (:survey_date)"
                ),
                {"survey_date": stale_date},
            )
            conn.execute(
                text(
                    "INSERT INTO analytics_marts.fct_ipca_forecast_vs_actual (target_year) "
                    "VALUES (2026)"
                )
            )
    except Exception as exc:
        engine.dispose()
        raise PreparationError(f"S3 prep freshness seed failed: {exc}") from exc

    try:
        # Detection (timed): freshness check exits non-zero.
        det_start = time.monotonic()
        det_proc = _run_cmd([sys.executable, str(script_path)], cwd=repo_root, env=script_env)
        detected = det_proc.returncode != 0
        detection_seconds = round(time.monotonic() - det_start, 3)

        # Recovery (timed): update survey_date within SLO window and rerun check.
        rec_start = time.monotonic()
        with engine.begin() as conn:
            conn.execute(
                text("UPDATE analytics_staging.stg_focus_annual SET survey_date = :survey_date"),
                {"survey_date": fresh_date},
            )
        rec_proc = _run_cmd([sys.executable, str(script_path)], cwd=repo_root, env=script_env)
        recovered = rec_proc.returncode == 0
        recovery_seconds = round(time.monotonic() - rec_start, 3)
    finally:
        engine.dispose()

    return detected, detection_seconds, recovered, recovery_seconds


def run_rq2_trial(
    repo_root: Path,
    *,
    scenario: str,
    trial_id: str,
    commit_sha: str,
    run_id: str,
) -> dict[str, Any]:
    """Execute one controlled RQ2 fault-injection trial for S1, S2, or S3."""
    if scenario not in SCENARIOS:
        raise ValueError(f"Unknown RQ2 scenario {scenario!r}; expected one of {SCENARIOS}")

    started_at = dt.datetime.now(dt.UTC).isoformat()
    environment = collect_environment()

    runners = {
        "S1_backup_integrity": _run_s1_backup_integrity,
        "S2_fixture_schema": _run_s2_fixture_schema,
        "S3_freshness_slo": _run_s3_freshness_slo,
    }

    valid = True
    invalid_reason: str | None = None
    post_injection_error: str | None = None
    detected = False
    detection_seconds: float | None = None
    recovered = False
    recovery_seconds: float | None = None

    try:
        detected, detection_seconds, recovered, recovery_seconds = runners[scenario](repo_root)
    except PreparationError as exc:
        # Only preparation failures invalidate a trial.
        valid = False
        invalid_reason = f"preparation failed: {exc}"
    except Exception as exc:
        # The fault was already injected. A crash during detection or recovery
        # is a valid observed outcome (not detected / not recovered), not a
        # reason to discard the trial.
        valid = True
        invalid_reason = None
        post_injection_error = f"{type(exc).__name__}: {exc}"

    finished_at = dt.datetime.now(dt.UTC).isoformat()

    return {
        "mode": "rq2",
        "scenario": scenario,
        "trial_id": trial_id,
        "commit_sha": commit_sha,
        "run_id": run_id,
        "started_at_utc": started_at,
        "finished_at_utc": finished_at,
        "valid": valid,
        "invalid_reason": invalid_reason,
        "post_injection_error": post_injection_error,
        "detected": detected,
        "detection_seconds": detection_seconds,
        "recovered": recovered,
        "recovery_seconds": recovery_seconds,
        "environment": environment,
    }
