"""Offline unit tests for the trial harness, fault injectors, and Prometheus exporter."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any

import pytest
from reliability import harness


class _DummyConn:
    def __init__(self, log: list[str]) -> None:
        self._log = log

    def __enter__(self) -> _DummyConn:
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def execute(self, statement: Any, params: dict[str, Any] | None = None) -> None:
        self._log.append(str(statement))


class _DummyEngine:
    def __init__(self, log: list[str] | None = None) -> None:
        self.log = log if log is not None else []
        self.disposed = False

    def connect(self) -> _DummyConn:
        return _DummyConn(self.log)

    def begin(self) -> _DummyConn:
        return _DummyConn(self.log)

    def dispose(self) -> None:
        self.disposed = True


def _ok(cmd: list[str], stdout: str = "") -> subprocess.CompletedProcess[str]:
    return subprocess.CompletedProcess(cmd, returncode=0, stdout=stdout, stderr="")


def _fail(cmd: list[str], stderr: str = "boom") -> subprocess.CompletedProcess[str]:
    return subprocess.CompletedProcess(cmd, returncode=1, stdout="", stderr=stderr)


class TestPrometheusFormatting:
    def test_rq1_metrics(self) -> None:
        text = harness.format_prometheus_metrics(
            {
                "mode": "rq1",
                "trial_id": "rq1-01",
                "valid": True,
                "rebuild_success": True,
                "rebuild_seconds": 42.5,
                "stage_seconds": {"deps_install": None, "lint": 1.2, "pytest": 3.4},
            }
        )
        assert 'pipeline_reliability_trial_valid{mode="rq1",trial_id="rq1-01"} 1' in text
        assert 'pipeline_rebuild_success{trial_id="rq1-01"} 1' in text
        assert 'pipeline_rebuild_duration_seconds{trial_id="rq1-01"} 42.5' in text
        assert 'pipeline_stage_duration_seconds{trial_id="rq1-01",stage="lint"} 1.2' in text
        assert 'stage="deps_install"' not in text

    def test_rq2_metrics(self) -> None:
        text = harness.format_prometheus_metrics(
            {
                "mode": "rq2",
                "scenario": "S2_fixture_schema",
                "trial_id": "s2-01",
                "valid": True,
                "detected": True,
                "detection_seconds": 6.1,
                "recovered": True,
                "recovery_seconds": 7.2,
            }
        )
        assert 'pipeline_fault_detected{scenario="S2_fixture_schema",trial_id="s2-01"} 1' in text
        assert (
            'pipeline_fault_detection_seconds{scenario="S2_fixture_schema",'
            'trial_id="s2-01"} 6.1' in text
        )
        assert 'pipeline_fault_recovered{scenario="S2_fixture_schema",trial_id="s2-01"} 1' in text
        assert (
            'pipeline_fault_recovery_seconds{scenario="S2_fixture_schema",'
            'trial_id="s2-01"} 7.2' in text
        )


class TestRunRq1Trial:
    def test_all_stages_succeed(self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
        seen_cmds: list[list[str]] = []

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            seen_cmds.append(cmd)
            if any("compute_fingerprint.py" in part for part in cmd):
                return _ok(
                    cmd,
                    stdout=json.dumps(
                        {"sha256": "a" * 64, "mart_tables": [], "web_data_files": []}
                    ),
                )
            return _ok(cmd)

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq1_trial(
            tmp_path, trial_id="rq1-01", commit_sha="abc", run_id="1", skip_install=False
        )
        assert trial["mode"] == "rq1"
        assert trial["valid"] is True
        assert trial["invalid_reason"] is None
        assert trial["rebuild_success"] is True
        assert trial["failed_stage"] is None
        assert trial["artifact_fingerprint"] == "a" * 64
        assert all(trial["stage_seconds"][s] is not None for s in trial["stage_seconds"])
        assert seen_cmds[0] == ["uv", "sync", "--locked"]
        assert seen_cmds[1] == ["npm", "ci"]
        assert seen_cmds[-2] == [
            "uv",
            "run",
            "python",
            "tasks.py",
            "db-backup-verify",
            "--via-docker",
        ]
        assert any("compute_fingerprint.py" in part for part in seen_cmds[-1])

    def test_deps_install_failure_marks_invalid(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        called: list[list[str]] = []

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            called.append(cmd)
            return _fail(cmd, "registry unreachable")

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq1_trial(
            tmp_path, trial_id="rq1-02", commit_sha="abc", run_id="2", skip_install=False
        )
        assert trial["valid"] is False
        assert trial["invalid_reason"] is not None
        assert "deps_install" in trial["invalid_reason"]
        assert trial["rebuild_success"] is False
        assert len(called) == 1

    def test_verification_failure_is_valid_data(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            if "dbt-ci" in cmd:
                return _fail(cmd, "dbt test failed")
            return _ok(cmd)

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq1_trial(
            tmp_path, trial_id="rq1-03", commit_sha="abc", run_id="3", skip_install=True
        )
        assert trial["valid"] is True
        assert trial["invalid_reason"] is None
        assert trial["rebuild_success"] is False
        assert trial["failed_stage"] == "dbt_ci"
        assert trial["stage_seconds"]["deps_install"] is None
        assert trial["stage_seconds"]["backup_verify"] is None
        assert trial["artifact_fingerprint"] is None


class TestRunRq2Trial:
    def test_unknown_scenario_raises(self, tmp_path: Path) -> None:
        with pytest.raises(ValueError, match="Unknown RQ2 scenario"):
            harness.run_rq2_trial(
                tmp_path, scenario="S9_unknown", trial_id="x", commit_sha="abc", run_id="1"
            )

    def test_s1_backup_integrity_stops_at_checksum_mismatch(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        restore_called = False
        engine_called = False

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            nonlocal restore_called
            if "pg_dump" in cmd:
                mount_arg = cmd[cmd.index("-v") + 1]
                host_dir = Path(mount_arg.split(":")[0])
                (host_dir / "dump.pg").write_bytes(b"PGDMP" + b"x" * 95)
                return _ok(cmd)
            if "pg_restore" in cmd:
                restore_called = True
                return _fail(cmd, "unexpected end of file")
            if "db-backup-verify" in cmd:
                return _ok(cmd, stdout="Backup/restore drill status=ok tables=4")
            return _ok(cmd)

        def fail_make_engine(*a: Any, **kw: Any) -> Any:
            nonlocal engine_called
            engine_called = True
            return _DummyEngine()

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "_make_engine", fail_make_engine)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S1_backup_integrity",
            trial_id="s1-01",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is True
        assert trial["detected"] is True
        assert trial["recovered"] is True
        assert restore_called is False
        assert engine_called is False

    def test_s1_backup_integrity_falls_back_to_pg_restore_when_checksum_matches(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        dump_sizes_seen: list[int] = []

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            if "pg_dump" in cmd:
                mount_arg = cmd[cmd.index("-v") + 1]
                host_dir = Path(mount_arg.split(":")[0])
                (host_dir / "dump.pg").write_bytes(b"PGDMP" + b"x" * 95)
                return _ok(cmd)
            if "pg_restore" in cmd:
                mount_arg = cmd[cmd.index("-v") + 1]
                host_dir = Path(mount_arg.split(":")[0])
                dump_sizes_seen.append((host_dir / "dump.pg").stat().st_size)
                return _fail(cmd, "unexpected end of file")
            if "db-backup-verify" in cmd:
                return _ok(cmd, stdout="Backup/restore drill status=ok tables=4")
            return _ok(cmd)

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "_sha256_file", lambda _path: "same-digest")
        monkeypatch.setattr(harness, "_make_engine", lambda *a, **kw: _DummyEngine())
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S1_backup_integrity",
            trial_id="s1-02",
            commit_sha="abc",
            run_id="2",
        )
        assert trial["valid"] is True
        assert trial["detected"] is True
        assert trial["recovered"] is True
        assert dump_sizes_seen == [50]

    def test_s2_fixture_schema_mutates_and_restores(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        fixture = tmp_path / harness._REVIEWS_FIXTURE_REL
        fixture.parent.mkdir(parents=True)
        original = (
            "review_id,order_id,review_score,review_comment_title\nr-1,o-1,5,\nr-2,o-2,1,late\n"
        )
        fixture.write_text(original, encoding="utf-8")

        observed_scores: list[str] = []

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            first_row = fixture.read_text(encoding="utf-8").splitlines()[1]
            score = first_row.split(",")[2]
            observed_scores.append(score)
            if score == "9":
                return _fail(cmd, "assert_review_score_in_range failed")
            return _ok(cmd)

        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S2_fixture_schema",
            trial_id="s2-01",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is True
        assert trial["detected"] is True
        assert trial["recovered"] is True
        assert observed_scores == ["9", "5"]
        assert fixture.read_text(encoding="utf-8") == original

    def test_s3_freshness_slo(self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
        sql_log: list[str] = []
        call_count = 0

        def fake_run(cmd: list[str], *, cwd: Path, env: dict[str, str] | None = None) -> Any:
            nonlocal call_count
            call_count += 1
            return _fail(cmd, "breached") if call_count == 1 else _ok(cmd, '{"breached": false}')

        monkeypatch.setenv("POSTGRES_DB", "olist_ci")
        monkeypatch.setattr(harness, "_run_cmd", fake_run)
        monkeypatch.setattr(harness, "_make_engine", lambda *a, **kw: _DummyEngine(sql_log))
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S3_freshness_slo",
            trial_id="s3-01",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is True
        assert trial["detected"] is True
        assert trial["recovered"] is True
        assert any("INSERT INTO analytics_staging.stg_focus_annual" in q for q in sql_log)
        assert any("UPDATE analytics_staging.stg_focus_annual" in q for q in sql_log)
        assert any("target_year" in q for q in sql_log)
        assert not any("reference_year" in q for q in sql_log)

    def test_s3_freshness_slo_refuses_non_ci_database(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        engine_called = False

        def fail_make_engine(*a: Any, **kw: Any) -> Any:
            nonlocal engine_called
            engine_called = True
            return _DummyEngine()

        monkeypatch.setenv("POSTGRES_DB", "olist")
        monkeypatch.setattr(harness, "_make_engine", fail_make_engine)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})

        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S3_freshness_slo",
            trial_id="s3-refused",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is False
        assert trial["invalid_reason"] is not None
        assert "_ci" in trial["invalid_reason"]
        assert engine_called is False


class TestEnvironmentAndInvalidity:
    def test_collect_environment_separates_client_server_image_and_hardware(
        self, monkeypatch: pytest.MonkeyPatch
    ) -> None:
        versions = {
            ("psql", "--version"): "psql (PostgreSQL) 16.16 (Ubuntu 16.16-1.pgdg24.04+1)",
            ("uv", "--version"): "uv 0.14.0",
            ("node", "--version"): "v22.23.5",
            ("terraform", "version"): "Terraform v1.10.5",
            ("docker", "image", "inspect", "--format", "{{.Id}}", "postgres:18"): "sha256:abc",
        }
        monkeypatch.setattr(harness, "_probe_version", lambda cmd: versions.get(tuple(cmd)))
        monkeypatch.setattr(
            harness, "_postgres_server_version", lambda: "PostgreSQL 18.1 (Debian 18.1-1)"
        )
        monkeypatch.setattr(harness, "_memory_total_mb", lambda: 16384)
        env = harness.collect_environment()
        assert env["postgres_client"].startswith("psql (PostgreSQL) 16.16")
        assert env["postgres_server"].startswith("PostgreSQL 18.1")
        assert env["postgres_image"] == "postgres:18"
        assert env["postgres_image_id"] == "sha256:abc"
        assert env["cpu_count"] == harness.os.cpu_count()
        assert env["memory_total_mb"] == 16384

    def test_rq2_preparation_failure_invalidates_trial(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        def fail_prep(_root: Path) -> Any:
            raise harness.PreparationError("S1 prep pg_dump failed")

        monkeypatch.setattr(harness, "_run_s1_backup_integrity", fail_prep)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})
        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S1_backup_integrity",
            trial_id="s1-invalid",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is False
        assert "preparation failed" in trial["invalid_reason"]
        assert trial["detected"] is False

    def test_rq2_post_injection_exception_is_valid_outcome(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        def fail_after_injection(_root: Path) -> Any:
            raise RuntimeError("detector crashed after fault activation")

        monkeypatch.setattr(harness, "_run_s2_fixture_schema", fail_after_injection)
        monkeypatch.setattr(harness, "collect_environment", lambda: {"os": "linux"})
        trial = harness.run_rq2_trial(
            tmp_path,
            scenario="S2_fixture_schema",
            trial_id="s2-post",
            commit_sha="abc",
            run_id="1",
        )
        assert trial["valid"] is True
        assert trial["invalid_reason"] is None
        assert trial["detected"] is False
        assert trial["recovered"] is False
        assert "detector crashed" in trial["post_injection_error"]


def test_run_trial_cli_writes_outputs_and_exit_codes(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    import importlib.util

    script_path = Path(__file__).resolve().parents[1] / "scripts" / "run_trial.py"
    spec = importlib.util.spec_from_file_location("run_trial_mod", script_path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    # Valid trial with failed rebuild must still exit 0 so CI collects it as data.
    monkeypatch.setattr(
        mod,
        "run_rq1_trial",
        lambda *a, **kw: {
            "mode": "rq1",
            "trial_id": "rq1-fail",
            "valid": True,
            "rebuild_success": False,
            "rebuild_seconds": 12.0,
            "stage_seconds": {"lint": 1.0},
        },
    )
    out_json = tmp_path / "trial.json"
    out_prom = tmp_path / "trial.prom"
    rc = mod.main(
        [
            "--mode",
            "rq1",
            "--trial-id",
            "rq1-fail",
            "--out",
            str(out_json),
            "--prom-out",
            str(out_prom),
        ]
    )
    assert rc == 0
    assert json.loads(out_json.read_text(encoding="utf-8"))["rebuild_success"] is False
    assert "pipeline_rebuild_success" in out_prom.read_text(encoding="utf-8")

    # Invalid trial (pre-verification setup crash) writes JSON and exits 1.
    monkeypatch.setattr(
        mod,
        "run_rq1_trial",
        lambda *a, **kw: {
            "mode": "rq1",
            "trial_id": "rq1-invalid",
            "valid": False,
            "invalid_reason": "network",
            "rebuild_success": False,
        },
    )
    out_invalid = tmp_path / "invalid.json"
    rc_invalid = mod.main(["--mode", "rq1", "--trial-id", "rq1-invalid", "--out", str(out_invalid)])
    assert rc_invalid == 1
    assert json.loads(out_invalid.read_text(encoding="utf-8"))["valid"] is False
