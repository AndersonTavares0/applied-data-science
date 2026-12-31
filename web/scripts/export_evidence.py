#!/usr/bin/env python
"""Export engineering evidence from the repository to `web/src/data/evidence.json`.

Every value is read from files in this checkout, so the site never hard-codes a
count that can drift away from the repository. The exporter needs neither a
database nor the network. It uses PyYAML (already available through dbt) for
YAML; everything else is stdlib.

What is counted, exactly:

- `dbt.models`: number of `.sql` files under each direct subdirectory of
  `projects/01-retail-analytics/dbt_project/models` (currently `staging` and
  `marts`).
- `dbt.singular_tests`: number of `.sql` files under
  `projects/01-retail-analytics/dbt_project/tests`.
- `dbt.generic_tests`: every entry in a `tests:` or `data_tests:` list attached
  to a model OR to one of its columns, across all `*.yml`/`*.yaml` files under
  `dbt_project/models` (dbt's `target/` and `dbt_packages/` are ignored). A
  mapping entry such as `relationships: {arguments: ...}` is one test.
- `dbt.unit_tests`: every entry in a top-level `unit_tests:` list across those
  same YAML files.
- `ci.jobs`: the job id and display name (`name`, falling back to the id) for
  every job in `.github/workflows/ci.yml`, in file order.
- `scheduled`: every workflow file in `.github/workflows` that declares
  `on.schedule`, with its display name, relative file path and cron strings.
  PyYAML parses an unquoted YAML 1.1 `on` key as boolean `True`, so the reader
  accepts both the `True` key and a literal `"on"` key.
- `terraform.resources`: number of `resource "<type>" "<name>"` blocks by type
  across `*.tf` files in `projects/07-pipeline-reliability/infra/terraform`.
  `terraform.applied` is always `false`: this Terraform is validated offline
  with `mock_provider` only and has never been applied to a live AWS account.
- `alerts`: alert names from
  `projects/07-pipeline-reliability/observability/prometheus/alerts.yml`.
- `runbooks`: file names in `docs/runbooks`.

Usage:

    python web/scripts/export_evidence.py           # write the committed JSON
    python web/scripts/export_evidence.py --check   # compare; exit 1 on drift
"""

from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

import yaml

REPO = Path(__file__).resolve().parents[2]
OUT_PATH = REPO / "web" / "src" / "data" / "evidence.json"

DBT_PROJECT = REPO / "projects" / "01-retail-analytics" / "dbt_project"
WORKFLOWS_DIR = REPO / ".github" / "workflows"
TERRAFORM_DIR = REPO / "projects" / "07-pipeline-reliability" / "infra" / "terraform"
ALERTS_PATH = (
    REPO / "projects" / "07-pipeline-reliability" / "observability" / "prometheus" / "alerts.yml"
)
RUNBOOKS_DIR = REPO / "docs" / "runbooks"

_RESOURCE_RE = re.compile(r'^\s*resource\s+"([^"]+)"\s+"[^"]+"', re.MULTILINE)


def _serialize(payload: dict[str, Any]) -> str:
    """Match the committed web exports: UTF-8, one-space indent, trailing newline."""
    return json.dumps(payload, ensure_ascii=False, indent=1) + "\n"


def _yaml_files(root: Path) -> list[Path]:
    files = [*root.rglob("*.yml"), *root.rglob("*.yaml")]
    return sorted(
        path for path in files if "target" not in path.parts and "dbt_packages" not in path.parts
    )


def count_models_by_layer(dbt_project: Path) -> dict[str, int]:
    """Count `.sql` models in each direct layer directory of the dbt project."""
    models_dir = dbt_project / "models"
    return {
        layer.name: sum(1 for _ in layer.rglob("*.sql"))
        for layer in sorted(p for p in models_dir.iterdir() if p.is_dir())
    }


def count_singular_tests(dbt_project: Path) -> int:
    """Count singular test files (`.sql`) under the dbt project's `tests/` directory."""
    return sum(1 for _ in (dbt_project / "tests").rglob("*.sql"))


def _count_test_entries(node: Any) -> int:
    if not isinstance(node, dict):
        return 0
    count = 0
    for key in ("tests", "data_tests"):
        value = node.get(key)
        if isinstance(value, list):
            count += len(value)
        elif value:
            count += 1
    return count


def count_declared_tests(models_dir: Path) -> tuple[int, int]:
    """Return `(generic_tests, unit_tests)` declared in the schema YAML under `models_dir`."""
    generic = 0
    unit = 0
    for path in _yaml_files(models_dir):
        doc = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        if not isinstance(doc, dict):
            continue
        models = doc.get("models")
        if isinstance(models, list):
            for model in models:
                if not isinstance(model, dict):
                    continue
                generic += _count_test_entries(model)
                columns = model.get("columns")
                if isinstance(columns, list):
                    for column in columns:
                        generic += _count_test_entries(column)
        unit_tests = doc.get("unit_tests")
        if isinstance(unit_tests, list):
            unit += len(unit_tests)
    return generic, unit


def parse_workflow_triggers(doc: dict[str, Any]) -> dict[str, Any]:
    """Read the workflow `on` trigger block, whether PyYAML gave `True` or `"on"`."""
    triggers = doc.get("on", doc.get(True))
    return triggers if isinstance(triggers, dict) else {}


def read_ci_jobs(ci_path: Path) -> list[dict[str, str]]:
    doc = yaml.safe_load(ci_path.read_text(encoding="utf-8")) or {}
    jobs = doc.get("jobs")
    if not isinstance(jobs, dict):
        return []
    result: list[dict[str, str]] = []
    for job_id, job in jobs.items():
        name = job.get("name") if isinstance(job, dict) else None
        result.append({"id": str(job_id), "name": str(name or job_id)})
    return result


def read_scheduled_workflows(workflows_dir: Path) -> list[dict[str, Any]]:
    """Every workflow declaring `on.schedule`, sorted by relative file path."""
    scheduled: list[dict[str, Any]] = []
    for path in sorted(workflows_dir.glob("*.yml")) + sorted(workflows_dir.glob("*.yaml")):
        doc = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        if not isinstance(doc, dict):
            continue
        triggers = parse_workflow_triggers(doc)
        if "schedule" not in triggers:
            continue
        schedule = triggers.get("schedule")
        entries = schedule if isinstance(schedule, list) else [schedule]
        crons = [
            str(entry["cron"]) for entry in entries if isinstance(entry, dict) and entry.get("cron")
        ]
        if workflows_dir.parent.name == ".github":
            file_label = path.relative_to(workflows_dir.parent.parent).as_posix()
        else:
            file_label = path.relative_to(workflows_dir).as_posix()
        scheduled.append(
            {
                "name": str(doc.get("name") or path.stem),
                "file": file_label,
                "crons": crons,
            }
        )
    return scheduled


def count_terraform_resources(terraform_dir: Path) -> dict[str, int]:
    """Count `resource "<type>" "<name>"` blocks by type across `.tf` files."""
    counts: Counter[str] = Counter()
    for path in sorted(terraform_dir.rglob("*.tf")):
        text = path.read_text(encoding="utf-8")
        counts.update(_RESOURCE_RE.findall(text))
    return dict(sorted(counts.items()))


def read_alert_names(alerts_path: Path) -> list[str]:
    doc = yaml.safe_load(alerts_path.read_text(encoding="utf-8")) or {}
    names: list[str] = []
    for group in doc.get("groups") or []:
        if not isinstance(group, dict):
            continue
        for rule in group.get("rules") or []:
            if isinstance(rule, dict) and rule.get("alert"):
                names.append(str(rule["alert"]))
    return names


def list_runbooks(runbooks_dir: Path) -> list[str]:
    return sorted(path.name for path in runbooks_dir.iterdir() if path.is_file())


def build_evidence(repo: Path = REPO) -> dict[str, Any]:
    """Build the full evidence payload from files under `repo`."""
    dbt_project = repo / "projects" / "01-retail-analytics" / "dbt_project"
    generic_tests, unit_tests = count_declared_tests(dbt_project / "models")
    return {
        "dbt": {
            "models": count_models_by_layer(dbt_project),
            "singular_tests": count_singular_tests(dbt_project),
            "generic_tests": generic_tests,
            "unit_tests": unit_tests,
        },
        "ci": {
            "jobs": read_ci_jobs(repo / ".github" / "workflows" / "ci.yml"),
        },
        "scheduled": read_scheduled_workflows(repo / ".github" / "workflows"),
        "terraform": {
            "resources": count_terraform_resources(
                repo / "projects" / "07-pipeline-reliability" / "infra" / "terraform"
            ),
            # Offline acceptance only: validated with Terraform's mock_provider
            # and never applied to a live AWS account (ADR 0016).
            "applied": False,
        },
        "alerts": read_alert_names(
            repo
            / "projects"
            / "07-pipeline-reliability"
            / "observability"
            / "prometheus"
            / "alerts.yml"
        ),
        "runbooks": list_runbooks(repo / "docs" / "runbooks"),
    }


def write_evidence(payload: dict[str, Any], path: Path, *, check: bool) -> bool:
    """Write the JSON export, or compare with the committed file when `check=True`.

    Returns True when the file matches (or was written), False on drift.
    """
    serialized = _serialize(payload)
    try:
        rel = path.relative_to(REPO)
    except ValueError:
        rel = path
    if check:
        if not path.exists():
            print(f"missing {rel}")
            return False
        if path.read_text(encoding="utf-8") != serialized:
            print(f"drifted {rel}")
            return False
        print(f"ok {rel}")
        return True
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(serialized, encoding="utf-8")
    print(f"wrote {rel}")
    return True


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument(
        "--check",
        action="store_true",
        help="compare against the committed file without writing; exit 1 on drift",
    )
    args = parser.parse_args(argv)
    ok = write_evidence(build_evidence(), OUT_PATH, check=args.check)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
