#!/usr/bin/env python3
"""Portable task runner for the applied-data-science monorepo.

WHY THIS EXISTS INSTEAD OF A Makefile
-------------------------------------
`make` is not installed on Windows and this project is written on Windows while
being developed on Fedora. Python is already a hard dependency, so a Python
task runner is the one thing that behaves identically on both. It uses only the
standard library, so it runs *before* any dependency is installed.

USAGE
-----
    uv run python tasks.py <task>
    python tasks.py                 # list every task

EXAMPLES
--------
    uv run python tasks.py setup      # deps + database + data   (run once)
    uv run python tasks.py pipeline   # load -> build -> charts -> train + topics -> tests -> render
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import sysconfig
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT / "projects" / "01-retail-analytics"
SRC = PROJECT / "src"
SCRIPTS = PROJECT / "scripts"
DBT_DIR = PROJECT / "dbt_project"

# Projects 02 and 03 read the built marts: the model trains on them and the
# topic model joins complaint text to their delivery labels.
MODEL_PROJECT = ROOT / "projects" / "02-late-delivery"
MODEL_SRC = MODEL_PROJECT / "src"
MODEL_SCRIPTS = MODEL_PROJECT / "scripts"
VOICE_PROJECT = ROOT / "projects" / "03-voice-of-customer"
VOICE_SRC = VOICE_PROJECT / "src"
VOICE_SCRIPTS = VOICE_PROJECT / "scripts"
ROUTE_SCRIPTS = ROOT / "projects" / "04-route-or-period" / "scripts"
FOCUS_PROJECT = ROOT / "projects" / "05-focus-vs-naive"
FOCUS_SRC = FOCUS_PROJECT / "src"
CVM_PROJECT = ROOT / "projects" / "06-cvm-leverage"
CVM_SRC = CVM_PROJECT / "src"
RELIABILITY_PROJECT = ROOT / "projects" / "07-pipeline-reliability"
RELIABILITY_SRC = RELIABILITY_PROJECT / "src"
PIX_PROJECT = ROOT / "projects" / "08-pix-descriptive"
PIX_SRC = PIX_PROJECT / "src"
SLM_PROJECT = ROOT / "projects" / "09-slm-viability"
SLM_SRC = SLM_PROJECT / "src"

# The Quarto archive is its own project with its own root, so it can be rendered
# without the rest of the repository in reach. Every Quarto command therefore
# runs with `cwd=SITE`. The public site is `web/` (see WEB below).
SITE = ROOT / "site"
# The public site is the React app in `web/`. Quarto under `site/` is retained
# as an archive and is no longer part of the publish workflow.
WEB = ROOT / "web"
# The Portuguese pages are a second render of the same project into their own
# directory (see `site/_quarto-pt.yml`); `render` copies the result into
# `_site/pt`, which is where those sources live, so URLs are unchanged.
BUILD_PT = SITE / ".build-pt"


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def load_dotenv(path: Path = ROOT / ".env") -> None:
    """Minimal `.env` loader, so this script works with zero dependencies.

    Real values already present in the environment always win.
    """
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def child_env() -> dict[str, str]:
    """Environment for child processes: `.env` loaded, every `src` importable."""
    env = dict(os.environ)
    src_paths = [
        str(SRC),
        str(MODEL_SRC),
        str(VOICE_SRC),
        str(FOCUS_SRC),
        str(CVM_SRC),
        str(RELIABILITY_SRC),
        str(PIX_SRC),
        str(SLM_SRC),
    ]
    existing = env.get("PYTHONPATH")
    env["PYTHONPATH"] = os.pathsep.join(src_paths + ([existing] if existing else []))
    return env


def run(cmd: list[str], *, check: bool = True, cwd: Path | None = None) -> int:
    printable = " ".join(str(part) for part in cmd)
    print(f"\n$ {printable}", flush=True)
    result = subprocess.run(cmd, cwd=cwd or ROOT, env=child_env())
    if check and result.returncode != 0:
        raise SystemExit(f"\n[FAILED] exit code {result.returncode}: {printable}")
    return result.returncode


def require(executable: str, install_hint: str) -> None:
    if shutil.which(executable) is None:
        raise SystemExit(f"[MISSING] `{executable}` not found on PATH.\n  -> {install_hint}")


# ---------------------------------------------------------------------------
# Tasks
# ---------------------------------------------------------------------------
# Quarto is only needed for the legacy archive under `site/`, which is kept but
# not deployed; the supported web build uses Node. Keep strict mode focused on
# the tools the reproducible data/CI workflow actually needs.
DOCTOR_TOOLS = [
    ("python", [sys.executable, "--version"]),
    ("uv", ["uv", "--version"]),
    ("docker", ["docker", "--version"]),
    ("dbt", ["dbt", "--version"]),
    ("quarto", ["quarto", "--version"]),
]
REQUIRED_TOOLS = ("python", "uv", "docker", "dbt")


def task_doctor(extra_args: list[str] | None = None) -> None:
    """Report which required tools are available; `--strict` exits non-zero if any is missing."""
    strict = False
    for arg in extra_args or []:
        if arg == "--strict":
            strict = True
        else:
            print(f"unknown option for doctor: {arg!r}", file=sys.stderr)
            raise SystemExit(2)

    missing: list[str] = []
    for name, cmd in DOCTOR_TOOLS:
        if shutil.which(cmd[0]) is None:
            missing.append(name)
            print(f"[missing] {name}")
            continue
        result = subprocess.run(cmd, capture_output=True, text=True)
        text = (result.stdout or result.stderr).strip().splitlines()
        print(f"[ok]      {name:<7} {text[0] if text else ''}")

    if strict:
        missing_required = [name for name in missing if name in REQUIRED_TOOLS]
        if missing_required:
            print(
                f"[FAILED] missing required tool(s): {', '.join(missing_required)}",
                file=sys.stderr,
            )
            raise SystemExit(1)


def task_setup() -> None:
    """First-time setup: install deps, start the database, download the data."""
    require("uv", "install uv: https://docs.astral.sh/uv/getting-started/installation/")
    run(["uv", "sync"])
    task_db_up()
    task_data()


def task_data() -> None:
    """Download and validate the Olist dataset into `data/raw/`."""
    run([sys.executable, str(SCRIPTS / "download_data.py")])


def task_db_up() -> None:
    """Start the PostgreSQL service and wait until it is healthy."""
    require("docker", "install Docker: https://docs.docker.com/get-docker/")
    run(["docker", "compose", "up", "-d", "--wait", "db"])


def task_db_down() -> None:
    """Stop the PostgreSQL service (data is preserved in the volume)."""
    run(["docker", "compose", "down"])


def task_db_reset() -> None:
    """Destroy the database volume and recreate an empty database."""
    run(["docker", "compose", "down", "-v"])
    task_db_up()


def task_load() -> None:
    """Load the raw CSVs into the `raw` schema of PostgreSQL."""
    run([sys.executable, str(SCRIPTS / "load_raw.py")])


def task_charts() -> None:
    """Regenerate the report charts from the marts.

    Needs a built database, which is why it is not part of `render`. The PNGs it
    writes are committed, so publishing the site never touches the database.
    """
    run([sys.executable, str(SCRIPTS / "make_charts.py")])


def task_train() -> None:
    """Train and evaluate the late-delivery model, writing metrics + figures."""
    run([sys.executable, str(MODEL_SCRIPTS / "train_model.py")])


def task_topics() -> None:
    """Fit the complaint-topic model and regenerate its figures.

    Reads the built marts, like `charts`, so it needs a loaded database. The
    generated tables and PNGs are committed, so publishing never touches it.
    """
    run([sys.executable, str(VOICE_SCRIPTS / "analyze_reviews.py")])


def task_topics_audit(extra_args: list[str] | None = None) -> None:
    """Keep the blinded complaint review and its answer key out of published artifacts."""
    run([sys.executable, str(VOICE_SCRIPTS / "audit_reviews.py"), *(extra_args or [])])


def task_dbt_build(extra_args: list[str] | None = None) -> None:
    """Build and test all models, or just those backed by Olist."""
    if extra_args and extra_args != ["--olist"]:
        raise SystemExit("usage: tasks.py dbt-build [--olist]")
    run(
        [
            "dbt",
            "build",
            "--project-dir",
            str(DBT_DIR),
            "--profiles-dir",
            str(DBT_DIR),
            *(["--exclude", *OLIST_EXCLUDE] if extra_args else []),
        ]
    )


def task_dbt_docs() -> None:
    """Generate the dbt documentation site."""
    run(
        [
            "dbt",
            "docs",
            "generate",
            "--project-dir",
            str(DBT_DIR),
            "--profiles-dir",
            str(DBT_DIR),
        ]
    )


# Projects 05, 06, 08 and 09 read raw tables the Olist dataset does not have. Each entry
# also excludes everything downstream, including unit tests that need those relations.
#
# `dbt-ci` leaves out only the SLM models: their input is pinned snapshots, not a
# synthetic fixture, and `slm-dbt-ci` builds them. See docs/ci-fixture.md.
CI_EXCLUDE = [
    f"{model}+"
    for model in ("stg_slm_models", "stg_slm_benchmarks", "stg_slm_sweeps", "stg_slm_cost_tariffs")
]
# `dbt-build --olist`: a local database with only the Olist tables loaded.
OLIST_EXCLUDE = CI_EXCLUDE + [
    f"{model}+"
    for model in (
        "stg_cvm_companies",
        "stg_cvm_statement_lines",
        "stg_focus_annual",
        "stg_focus_monthly",
        "stg_sgs_ipca",
        "stg_ibge_ipca_release",
        "stg_pix_transactions",
        "stg_pix_municipality",
    )
]
# One test tolerates 5 known inconsistencies in the real CVM filings by warning about them.
# The fixture has no such filing, so in CI a test that warns is a test that fails.
CI_WARNINGS = ["--warn-error-options", '{"error": ["LogTestResult"]}']
CI_FIXTURE = PROJECT / "tests" / "fixtures" / "ci"
SLM_DBT_SELECTOR = "stg_slm_*+"


def _require_ci_database(task: str, *, replaces: str) -> None:
    database = os.environ.get("POSTGRES_DB", "")
    if not database.endswith("_ci"):
        raise SystemExit(
            f"[REFUSED] {task} replaces {replaces}; POSTGRES_DB={database!r} does not end in "
            "'_ci'. Point it at a throwaway database (see docs/ci-fixture.md)."
        )


def task_dbt_ci() -> None:
    """Load the synthetic fixtures into `raw`, then `dbt build` + `dbt docs generate`.

    Covers Projects 01, 05, 06 and 08. DESTRUCTIVE: the loaders replace the `raw`
    tables. It refuses to run unless POSTGRES_DB ends in `_ci`, so it cannot
    overwrite the real `olist` database.
    """
    _require_ci_database("dbt-ci", replaces="the raw tables")
    dbt = ["--project-dir", str(DBT_DIR), "--profiles-dir", str(DBT_DIR)]
    run([sys.executable, str(SCRIPTS / "load_raw.py"), "--source", str(CI_FIXTURE)])
    run([sys.executable, str(SCRIPTS / "load_ci_fixtures.py")])
    run(["dbt", *CI_WARNINGS, "build", *dbt, "--exclude", *CI_EXCLUDE])
    run(["dbt", "docs", "generate", *dbt, "--exclude", *CI_EXCLUDE])


def task_ci_exports() -> None:
    """Run the database-backed exports on the `dbt-ci` database and check their structure.

    Writes to a temporary directory, never to `web/src/data`.
    """
    _require_ci_database("ci-exports", replaces="nothing, but only makes sense on fixture data")
    run([sys.executable, str(SCRIPTS / "check_ci_exports.py")])


# No fixed release exists for either, and nothing here calls the affected function.
# Drop an entry once its package publishes a fix.
UNREACHABLE_ADVISORIES = (
    "GHSA-g75f-g53v-794x",  # bleach.linkify(parse_email=True); bleach arrives with JupyterLab
    "CVE-2026-137940",  # Pillow ImageMath division; Pillow arrives with matplotlib
)


def task_audit_python() -> None:
    """Audit the synced project environment, leaving the scanner in its own environment."""
    require("uv", "install uv: https://docs.astral.sh/uv/getting-started/installation/")
    run(
        [
            "uv",
            "tool",
            "run",
            "--from",
            "pip-audit==2.10.1",
            "pip-audit",
            "--strict",
            "--path",
            sysconfig.get_path("purelib"),
            *(arg for advisory in UNREACHABLE_ADVISORIES for arg in ("--ignore-vuln", advisory)),
        ]
    )


def task_ci_reports() -> None:
    """Recompute reports from committed evidence without replacing the originals."""
    task_reliability_analyze(["--check"])
    task_slm_analyze(["--check"])


def task_slm_dbt_ci() -> None:
    """Load pinned SLM snapshots into `raw.slm_*`, then build and test SLM dbt models.

    DESTRUCTIVE for `raw.slm_*` only: the loader drops and replaces those four
    tables. It refuses to run unless POSTGRES_DB ends in `_ci`, so it cannot
    overwrite the real `olist` database. No synthetic fixture is needed: the
    committed SHA-256-verified snapshots are the input, and `stg_slm_*+` selects
    the SLM staging views, marts, data/singular tests and unit tests without
    touching Olist or other raw tables. See docs/ci-fixture.md.
    """
    _require_ci_database("slm-dbt-ci", replaces="the raw.slm_* tables")
    dbt = ["--project-dir", str(DBT_DIR), "--profiles-dir", str(DBT_DIR)]
    run([sys.executable, str(SLM_PROJECT / "scripts" / "load_slm.py")])
    run(["dbt", "build", *dbt, "--select", SLM_DBT_SELECTOR])


def task_test() -> None:
    """Run the Python test suite."""
    run(["pytest"])


def task_lint() -> None:
    """Check formatting and lint rules without changing files."""
    run(["ruff", "check", "."])
    run(["ruff", "format", "--check", "."])


def task_fmt() -> None:
    """Auto-fix lint issues and format the code."""
    run(["ruff", "check", "--fix", "."])
    run(["ruff", "format", "."])


def task_render() -> None:
    """Render the bilingual Quarto archive into `site/_site/` (legacy)."""
    require("quarto", "install Quarto: https://quarto.org/docs/get-started/")
    # Two builds of one project, because Quarto allows exactly one navbar per
    # website and there is no per-directory override. They cannot share an
    # output directory: a render empties the directory it writes to, and the
    # profile with no page at the site root also emits a redirect `index.html`
    # that would replace the English home page.
    run(["quarto", "render", "--profile", "en"], cwd=SITE)
    run(["quarto", "render", "--profile", "pt"], cwd=SITE)
    source = BUILD_PT / "pt"
    destination = SITE / "_site" / "pt"
    shutil.rmtree(destination, ignore_errors=True)
    shutil.copytree(source, destination)
    print(f"copied {source.relative_to(SITE)} -> {destination.relative_to(SITE)}")


def task_web_export(extra_args: list[str] | None = None) -> None:
    """Export the tested marts and report artifacts to `web/src/data`."""
    cmd = [
        sys.executable,
        str(WEB / "scripts" / "export_data.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_web_lineage(extra_args: list[str] | None = None) -> None:
    """Export dbt model lineage to `web/src/data/lineage.json` (use --check to verify)."""
    cmd = [
        sys.executable,
        str(WEB / "scripts" / "export_lineage.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_web_evidence(extra_args: list[str] | None = None) -> None:
    """Export CI, test and infrastructure counts to `web/src/data/evidence.json`."""
    run([sys.executable, str(WEB / "scripts" / "export_evidence.py"), *(extra_args or [])])


def task_web_dev() -> None:
    """Run the React site locally with hot reload."""
    require("npm", "install Node.js 22: https://nodejs.org/")
    run(["npm", "run", "dev"], cwd=WEB)


def task_web_build() -> None:
    """Typecheck and build the React site into `web/dist`."""
    require("npm", "install Node.js 22: https://nodejs.org/")
    run(["npm", "run", "build"], cwd=WEB)


def task_web_links() -> None:
    """Check the external links React actually renders, including both languages."""
    run(["npm", "run", "test:links", "--", "--external"], cwd=WEB)


def task_web_verify() -> None:
    """Check the production build and run the browser suite, even on low-memory machines."""
    run(["npm", "run", "verify:dist"], cwd=WEB)
    run(["npm", "run", "test:a11y", "--", "--workers=2"], cwd=WEB)


def task_preview() -> None:
    """Live-preview the Quarto archive (the public site is `web-build`)."""
    require("quarto", "install Quarto: https://quarto.org/docs/get-started/")
    run(["quarto", "preview"], cwd=SITE)


def task_publish() -> None:
    """Publish the already-rendered site to the `gh-pages` branch."""
    require("quarto", "install Quarto: https://quarto.org/docs/get-started/")
    # `--no-render` publishes `_site` as `task_render` built it; letting Quarto
    # render here would produce the English build only.
    run(["quarto", "publish", "gh-pages", "--no-render"], cwd=SITE)


def task_route() -> None:
    """Test whether lateness travels with the route or the period (Project 04).

    Reads `mart_seller_route_quarter`, so it needs a built database. The report
    it writes is committed, so publishing never touches it.
    """
    run([sys.executable, str(ROUTE_SCRIPTS / "analyse.py")])


def task_focus() -> None:
    """Collect Focus, SGS 433 and the IBGE calendar, then load them into `raw` (Project 05).

    Needs network and a running database. Run `dbt-build` afterwards.
    """
    run([sys.executable, str(FOCUS_PROJECT / "scripts" / "collect_and_load.py")])


def task_cvm() -> None:
    """Download the CVM DFP zips and registry, then load them into `raw` (Project 06).

    Needs network and a running database. Run `dbt-build` afterwards.
    """
    run([sys.executable, str(CVM_PROJECT / "scripts" / "collect_and_load.py")])


def task_pix(extra_args: list[str] | None = None) -> None:
    """Collect BCB Pix OData statistics and load them into `raw` (Project 08).

    Needs network and a running database. Run `dbt-build` afterwards.
    """
    cmd = [
        sys.executable,
        str(PIX_PROJECT / "scripts" / "collect_and_load.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_db_backup_verify(extra_args: list[str] | None = None) -> None:
    """Dump, checksum, restore into a throwaway DB, and verify mart row counts."""
    cmd = [sys.executable, str(SCRIPTS / "verify_backup_restore.py"), *(extra_args or [])]
    run(cmd)


def task_reliability_analyze(extra_args: list[str] | None = None) -> None:
    """Aggregate Project 07 reliability study trials into summary artifacts."""
    cmd = [
        sys.executable,
        str(RELIABILITY_PROJECT / "scripts" / "analyze_trials.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_slm_load(extra_args: list[str] | None = None) -> None:
    """Load SHA-256-verified SLM snapshots into PostgreSQL `raw.slm_*` as TEXT."""
    cmd = [
        sys.executable,
        str(SLM_PROJECT / "scripts" / "load_slm.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_slm_analyze(extra_args: list[str] | None = None) -> None:
    """Run Project 09 Edge SLM viability & risk analysis."""
    cmd = [
        sys.executable,
        str(SLM_PROJECT / "scripts" / "analyze.py"),
        *(extra_args or []),
    ]
    run(cmd)


def task_pipeline() -> None:
    """The full reproducible pipeline, in order."""
    task_load()
    task_dbt_build()
    task_charts()
    task_train()
    task_topics()
    task_route()
    task_web_export()
    task_test()


def task_clean() -> None:
    """Remove caches and build artefacts (never touches `data/`)."""
    targets = [
        ROOT / ".pytest_cache",
        ROOT / ".ruff_cache",
        SITE / "_site",
        BUILD_PT,
        SITE / ".quarto",
        DBT_DIR / "target",
        DBT_DIR / "dbt_packages",
        DBT_DIR / "logs",
    ]
    for path in targets:
        if path.exists():
            shutil.rmtree(path, ignore_errors=True)
            print(f"removed {path.relative_to(ROOT)}")
    for cache in ROOT.rglob("__pycache__"):
        shutil.rmtree(cache, ignore_errors=True)
    print("clean.")


TASKS: dict[str, tuple[str, object]] = {
    "doctor": (
        "Report which required tools are installed (`--strict` fails if missing)",
        task_doctor,
    ),
    "setup": ("Install deps + start database + download data (run once)", task_setup),
    "data": ("Download and validate the Olist dataset", task_data),
    "db-up": ("Start the PostgreSQL service", task_db_up),
    "db-down": ("Stop the PostgreSQL service", task_db_down),
    "db-reset": ("Destroy the database volume and recreate it", task_db_reset),
    "db-backup-verify": (
        "Dump, checksum, restore into a throwaway DB, and verify row counts",
        task_db_backup_verify,
    ),
    "load": ("Load raw CSVs into the `raw` schema", task_load),
    "charts": ("Regenerate the report charts from the marts", task_charts),
    "train": ("Train and evaluate the late-delivery model", task_train),
    "topics": ("Fit the review topic model and regenerate its figures", task_topics),
    "topics-audit": ("Prepare or score the private two-reader review for P03", task_topics_audit),
    "route": ("Route-or-period analysis for Project 04", task_route),
    "focus": ("Collect Focus/SGS/IBGE data and load it into `raw`", task_focus),
    "cvm": ("Download CVM DFP + registry and load them into `raw`", task_cvm),
    "pix": ("Collect BCB Pix OData statistics and load them into `raw`", task_pix),
    "reliability-analyze": (
        "Aggregate Project 07 reliability study trials into summary artifacts",
        task_reliability_analyze,
    ),
    "slm-load": (
        "Load SHA-256-verified SLM snapshots into `raw.slm_*` as TEXT",
        task_slm_load,
    ),
    "slm-analyze": (
        "Run Project 09 Edge SLM viability & risk decision analysis",
        task_slm_analyze,
    ),
    "slm-dbt-ci": (
        "Load pinned SLM snapshots + build/test SLM dbt models (needs a *_ci database)",
        task_slm_dbt_ci,
    ),
    "dbt-build": ("Build and test dbt models (use --olist for Olist only)", task_dbt_build),
    "dbt-ci": ("Build + test dbt on the synthetic fixture (needs a *_ci database)", task_dbt_ci),
    "ci-exports": (
        "Check the database-backed exports on the synthetic fixture (after `dbt-ci`)",
        task_ci_exports,
    ),
    "audit-python": ("Audit the installed Python dependencies against PyPI", task_audit_python),
    "ci-reports": ("Recompute and verify the P07 and P09 reports offline", task_ci_reports),
    "dbt-docs": ("Generate the dbt docs site", task_dbt_docs),
    "test": ("Run the Python test suite", task_test),
    "lint": ("Check lint + formatting", task_lint),
    "fmt": ("Auto-fix lint + format", task_fmt),
    "render": ("Render the Quarto archive (not deployed)", task_render),
    "web-export": ("Export marts + report artifacts for the React site", task_web_export),
    "web-lineage": ("Export dbt model lineage for the React site (use --check)", task_web_lineage),
    "web-evidence": ("Export engineering evidence for the React site (--check)", task_web_evidence),
    "web-dev": ("Run the React site locally", task_web_dev),
    "web-build": ("Typecheck and build the React site", task_web_build),
    "web-links": ("Check external links on the built site", task_web_links),
    "web-verify": ("Verify the built site and run Playwright accessibility tests", task_web_verify),
    "preview": ("Live-preview the Quarto archive", task_preview),
    "publish": ("Publish the Quarto archive to `gh-pages` (legacy)", task_publish),
    "pipeline": (
        "load -> dbt build -> charts -> train + topics -> tests",
        task_pipeline,
    ),
    "clean": ("Remove caches and build artefacts", task_clean),
}


TASKS_ACCEPTING_EXTRA_ARGS = {
    "dbt-build",
    "doctor",
    "db-backup-verify",
    "pix",
    "reliability-analyze",
    "slm-load",
    "slm-analyze",
    "topics-audit",
    "web-export",
    "web-evidence",
    "web-lineage",
}


def main(argv: list[str]) -> int:
    load_dotenv()

    if not argv or argv[0] in {"-h", "--help", "help", "list"}:
        print(__doc__.strip().split("USAGE")[0].strip())
        print("\nTasks:\n")
        width = max(len(name) for name in TASKS)
        for name, (description, _) in TASKS.items():
            print(f"  {name:<{width}}  {description}")
        print("\nUsage: uv run python tasks.py <task>\n")
        return 0

    name, extra = argv[0], argv[1:]
    if name not in TASKS:
        print(f"unknown task: {name!r}\nRun `python tasks.py` to list tasks.", file=sys.stderr)
        return 2

    _, func = TASKS[name]
    if extra:
        if name not in TASKS_ACCEPTING_EXTRA_ARGS:
            print(f"task {name!r} does not accept extra arguments: {extra}", file=sys.stderr)
            return 2
        func(extra)  # type: ignore[operator]
    else:
        func()  # type: ignore[operator]
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
