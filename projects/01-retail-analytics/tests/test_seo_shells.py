"""Guards the static SEO shells, canonical URLs, 404 noindex and route parity.

The site is a static React app served from GitHub Pages, so route metadata lives
in ``web/scripts/spa-fallback.mjs`` and the base shell lives in ``web/index.html``.
These tests run the real script against a temporary copy of the base shell and
check the emitted HTML, the sitemap, and that every route App exposes has a shell.
No network or database is needed; Node is required for the shell-generation tests.
"""

from __future__ import annotations

import html
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from xml.etree import ElementTree

import pytest

REPO = Path(__file__).resolve().parents[3]
WEB = REPO / "web"
SPA_FALLBACK = WEB / "scripts" / "spa-fallback.mjs"
APP = WEB / "src" / "App.tsx"
INDEX = WEB / "index.html"
SITEMAP = WEB / "public" / "sitemap.xml"
ROBOTS = WEB / "public" / "robots.txt"
SITE = "https://AndersonTavares0.github.io/applied-data-science"
PROJECT_SLUGS = (
    "retail-analytics",
    "late-delivery",
    "voice-of-customer",
    "route-or-period",
    "focus-vs-naive",
    "cvm-leverage",
    "pipeline-reliability",
    "slm-viability",
)
REQUIRED_ROUTES = {
    "",
    "pt",
    "about",
    "pt/about",
    *{f"projects/{slug}" for slug in PROJECT_SLUGS},
    *{f"pt/projects/{slug}" for slug in PROJECT_SLUGS},
    *{f"projects/{slug}/report" for slug in PROJECT_SLUGS},
    *{f"pt/projects/{slug}/report" for slug in PROJECT_SLUGS},
}
# Addresses of the previous site that people may have saved or shared.
OLD_ADDRESSES = {
    "archive": "",
    "method": "about",
    "collections/olist": "",
    "collections/reliability": "",
    "collections/tested-claims": "",
    "pt/archive": "pt",
    "pt/method": "pt/about",
    "pt/collections/olist": "pt",
    "pt/collections/reliability": "pt",
    "pt/collections/tested-claims": "pt",
}
NODE = shutil.which("node")
requires_node = pytest.mark.skipif(NODE is None, reason="node is required to run spa-fallback")


def _routes_data() -> list[dict[str, str]]:
    script = (
        f"import {{ routes }} from {json.dumps(SPA_FALLBACK.as_uri())};"
        "process.stdout.write(JSON.stringify(routes))"
    )
    proc = subprocess.run(
        [NODE, "--input-type=module", "-e", script],
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(proc.stdout)


def _route_url(path: str) -> str:
    return f"{SITE}/{path}" if path else f"{SITE}/"


def _language_pair(path: str) -> tuple[str, str]:
    if path == "pt":
        return "", "pt"
    if path.startswith("pt/"):
        return path[3:], path
    return path, f"pt/{path}" if path else "pt"


def _meta_content(page: str, attribute: str, key: str) -> str:
    pattern = rf'<meta\s+{attribute}="{re.escape(key)}"\s+content="([^"]*)"'
    match = re.search(pattern, page)
    assert match is not None, f"missing meta {attribute}={key!r}"
    return html.unescape(match.group(1))


def _link_href(page: str, rel: str, hreflang: str | None = None) -> str:
    if hreflang is None:
        pattern = rf'<link\s+rel="{re.escape(rel)}"\s+href="([^"]*)"'
    else:
        pattern = (
            rf'<link\s+rel="{re.escape(rel)}"\s+hreflang="{re.escape(hreflang)}"'
            r'\s+href="([^"]*)"'
        )
    match = re.search(pattern, page)
    assert match is not None, f"missing link rel={rel!r} hreflang={hreflang!r}"
    return html.unescape(match.group(1))


@pytest.fixture(scope="module")
def routes() -> list[dict[str, str]]:
    if NODE is None:
        pytest.skip("node is required to read spa-fallback routes")
    return _routes_data()


@pytest.fixture(scope="module")
def built_shells(tmp_path_factory: pytest.TempPathFactory) -> Path:
    if NODE is None:
        pytest.skip("node is required to run spa-fallback")
    dist = tmp_path_factory.mktemp("spa-dist")
    shutil.copyfile(INDEX, dist / "index.html")
    env = {**os.environ, "SPA_FALLBACK_DIST": str(dist)}
    proc = subprocess.run(
        [NODE, str(SPA_FALLBACK)],
        capture_output=True,
        text=True,
        env=env,
    )
    assert proc.returncode == 0, proc.stderr
    return dist


def test_shell_routes_cover_stories_reports_and_about(
    routes: list[dict[str, str]],
) -> None:
    paths = [route["path"] for route in routes]
    assert len(paths) == len(set(paths)), "duplicate route shells"
    assert set(paths) == REQUIRED_ROUTES
    for route in routes:
        path = route["path"]
        assert not path.startswith("/") and not path.endswith("/")
        assert route["title"] and route["description"]
        assert route["lang"] == ("pt-BR" if path.startswith("pt") else "en")
        en_path, pt_path = _language_pair(path)
        assert en_path in paths and pt_path in paths, f"missing language pair for {path!r}"


def test_app_routes_are_covered_by_static_shells(routes: list[dict[str, str]]) -> None:
    app_text = APP.read_text(encoding="utf-8")
    app_paths = re.findall(r'<Route[^>]*\bpath="([^"]+)"', app_text)
    if re.search(r"<Route\s+index\b", app_text):
        app_paths.append("")
    shell_paths = {route["path"] for route in routes}

    for path in app_paths:
        # Client-side redirects and the not-found wildcard intentionally have no shell.
        if path in {"*", "projects", "pt/projects"} or path in OLD_ADDRESSES:
            continue
        if path.endswith("collections/:slug"):
            continue
        if ":slug" in path:
            pattern = "^" + re.escape(path).replace(r":slug", "[^/]+") + "$"
            assert any(re.fullmatch(pattern, shell) for shell in shell_paths), (
                f"App route {path!r} has no static shell"
            )
        else:
            assert path in shell_paths, f"App route {path!r} has no static shell"


@requires_node
def test_route_shells_have_route_specific_metadata(
    routes: list[dict[str, str]], built_shells: Path
) -> None:
    for route in routes:
        path = route["path"]
        destination = built_shells / path / "index.html" if path else built_shells / "index.html"
        assert destination.is_file(), f"missing shell for {path!r}"
        page = destination.read_text(encoding="utf-8")
        url = _route_url(path)
        en_path, pt_path = _language_pair(path)
        en_url, pt_url = _route_url(en_path), _route_url(pt_path)
        is_pt = route["lang"] == "pt-BR"

        assert f'<html lang="{route["lang"]}"' in page
        assert f"<title>{html.escape(route['title'])}</title>" in page
        assert _meta_content(page, "name", "description") == route["description"]
        assert _meta_content(page, "name", "robots") == "index, follow"
        assert _link_href(page, "canonical") == url
        assert _meta_content(page, "property", "og:url") == url
        assert _meta_content(page, "property", "og:title") == route["title"]
        assert _meta_content(page, "property", "og:description") == route["description"]
        assert _meta_content(page, "property", "og:image") == f"{SITE}/og-card.png"
        assert _meta_content(page, "property", "og:image:width") == "1200"
        assert _meta_content(page, "property", "og:image:height") == "630"
        assert _meta_content(page, "property", "og:image:alt")
        assert _meta_content(page, "property", "og:locale") == ("pt_BR" if is_pt else "en_US")
        assert _meta_content(page, "property", "og:locale:alternate") == (
            "en_US" if is_pt else "pt_BR"
        )
        assert _meta_content(page, "name", "twitter:card") == "summary_large_image"
        assert _meta_content(page, "name", "twitter:title") == route["title"]
        assert _meta_content(page, "name", "twitter:description") == route["description"]
        assert _meta_content(page, "name", "twitter:image") == f"{SITE}/og-card.png"
        assert _link_href(page, "alternate", "en") == en_url
        assert _link_href(page, "alternate", "pt-BR") == pt_url
        assert _link_href(page, "alternate", "x-default") == en_url
        assert page.count('rel="canonical"') == 1


@requires_node
@pytest.mark.parametrize(("old", "new"), OLD_ADDRESSES.items())
def test_old_address_leads_to_the_new_page_without_javascript(
    built_shells: Path, old: str, new: str
) -> None:
    page = (built_shells / old / "index.html").read_text(encoding="utf-8")
    target = _route_url(new)
    path = target.removeprefix("https://AndersonTavares0.github.io")
    assert f'http-equiv="refresh" content="0; url={path}"' in page
    assert f'<a href="{path}">' in page
    assert _link_href(page, "canonical") == target
    assert _meta_content(page, "name", "robots") == "noindex, follow"
    assert _route_url(old) not in SITEMAP.read_text(encoding="utf-8")


@requires_node
def test_404_shell_is_noindex_and_drops_home_canonical(built_shells: Path) -> None:
    page = (built_shells / "404.html").read_text(encoding="utf-8")
    assert _meta_content(page, "name", "robots") == "noindex, follow"
    assert 'rel="canonical"' not in page
    assert "hreflang=" not in page
    assert 'property="og:url"' not in page
    assert "Page not found" in page


@requires_node
def test_spa_fallback_fails_loudly_when_a_metadata_marker_is_missing(
    tmp_path: Path,
) -> None:
    broken = INDEX.read_text(encoding="utf-8").replace('name="description"', 'name="desc"')
    (tmp_path / "index.html").write_text(broken, encoding="utf-8")
    env = {**os.environ, "SPA_FALLBACK_DIST": str(tmp_path)}
    proc = subprocess.run(
        [NODE, str(SPA_FALLBACK)],
        capture_output=True,
        text=True,
        env=env,
    )
    assert proc.returncode != 0
    assert "spa-fallback: expected 1 match(es)" in proc.stderr


def test_sitemap_matches_shell_routes_and_alternates(routes: list[dict[str, str]]) -> None:
    namespaces = {
        "sm": "http://www.sitemaps.org/schemas/sitemap/0.9",
        "xhtml": "http://www.w3.org/1999/xhtml",
    }
    root = ElementTree.fromstring(SITEMAP.read_text(encoding="utf-8"))
    expected = {}
    for route in routes:
        en_path, pt_path = _language_pair(route["path"])
        expected[_route_url(route["path"])] = {
            "en": _route_url(en_path),
            "pt-BR": _route_url(pt_path),
            "x-default": _route_url(en_path),
        }
    actual = {}
    for node in root.findall("sm:url", namespaces):
        loc = node.findtext("sm:loc", namespaces=namespaces)
        assert loc is not None
        actual[loc] = {
            link.attrib["hreflang"]: link.attrib["href"]
            for link in node.findall("xhtml:link", namespaces)
        }
    assert actual == expected
    assert f"Sitemap: {_route_url('sitemap.xml')}" in ROBOTS.read_text(encoding="utf-8")


def test_index_shell_matches_home_metadata_and_has_valid_jsonld() -> None:
    page = INDEX.read_text(encoding="utf-8")
    assert "eight reproducible studies" not in page
    assert "Infrastructure, Cloud & DevOps" not in page
    seo = json.loads((WEB / "src" / "seo.json").read_text(encoding="utf-8"))["home"]["en"]
    assert _meta_content(page, "name", "description") == seo["description"]
    assert _meta_content(page, "property", "og:title") == seo["title"]

    match = re.search(
        r'<script type="application/ld\+json">\s*(\{.*?\})\s*</script>',
        page,
        re.S,
    )
    assert match is not None
    data = json.loads(match.group(1))
    person = next(node for node in data["@graph"] if node["@type"] == "Person")
    assert person["name"] == "Anderson Tavares"
    assert person["jobTitle"] == "Data science student"
    assert "https://github.com/AndersonTavares0" in person["sameAs"]
    assert "https://www.linkedin.com/in/andersonlimatavares" in person["sameAs"]
