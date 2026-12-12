"""Offline tests: no network, no database. Zips are built from the fixtures in `tmp_path`."""

from __future__ import annotations

import zipfile
from pathlib import Path

import pytest
from cvm import collect, load

FIXTURES = Path(__file__).parent / "fixtures"
YEARS = (2020, 2021)


def make_zip(path: Path, year: int, *, extra: dict[str, bytes] | None = None) -> None:
    with zipfile.ZipFile(path, "w") as archive:
        for statement in load.STATEMENTS.values():
            for scope in load.SCOPES:
                data = (FIXTURES / f"{statement}.csv").read_bytes()
                archive.writestr(load.member_name(statement, scope, year), data)
        for name, data in (extra or {}).items():
            archive.writestr(name, data)


@pytest.fixture
def zips(tmp_path: Path) -> dict[int, Path]:
    paths = {}
    for year in YEARS:
        paths[year] = tmp_path / f"dfp_cia_aberta_{year}.zip"
        make_zip(paths[year], year)
    return paths


def test_dfp_rows_decode_latin1_filter_accounts_and_keep_provenance(zips) -> None:
    rows = list(load.dfp_rows("cvm_bpa", zips))
    columns = load.raw_columns("cvm_bpa")
    assert len(columns) == len(rows[0])
    records = [dict(zip(columns, row, strict=True)) for row in rows]
    # 5 fixture rows minus the 1.01 line, for 2 scopes and 2 years.
    assert len(records) == 4 * 2 * 2
    assert "1.01" not in {r["cd_conta"] for r in records}
    assert {r["ordem_exerc"] for r in records} == {"ÚLTIMO", "PENÚLTIMO"}  # not mojibake
    assert {r["source_year"] for r in records} == {"2020", "2021"}
    assert {r["source_file"] for r in records} >= {"dfp_cia_aberta_BPA_ind_2021.csv"}


def test_restatements_and_both_scales_survive_loading_untouched(zips) -> None:
    records = [
        dict(zip(load.raw_columns("cvm_bpa"), row, strict=True))
        for row in load.dfp_rows("cvm_bpa", {2020: zips[2020]})
    ]
    alfa = [
        r for r in records if r["cd_cvm"] == "000001" and r["source_file"].endswith("con_2020.csv")
    ]
    assert sorted(r["versao"] for r in alfa if r["ordem_exerc"] == "ÚLTIMO") == ["1", "2"]
    assert {r["escala_moeda"] for r in records} == {"MIL", "UNIDADE"}
    assert all(isinstance(r["vl_conta"], str) for r in records)  # raw stays TEXT


def test_cad_rows_drop_the_responsible_person_columns() -> None:
    rows = list(load.cad_rows(FIXTURES / "cad.csv"))
    assert len(rows) == 2
    assert all(len(row) == len(load.CAD_COLUMNS) for row in rows)
    assert "JOÃO DA SILVA" not in {value for row in rows for value in row}
    assert rows[0][load.CAD_COLUMNS.index("SETOR_ATIV")] == "Metalurgia e Siderurgia"


def test_a_changed_header_fails_the_load(tmp_path: Path) -> None:
    bad = tmp_path / "dfp_2020.zip"
    with zipfile.ZipFile(bad, "w") as archive:
        archive.writestr(load.member_name("BPA", "con", 2020), "A;B\r\n1;2\r\n")
        archive.writestr(load.member_name("BPA", "ind", 2020), "A;B\r\n1;2\r\n")
    with pytest.raises(ValueError, match="header"):
        list(load.dfp_rows("cvm_bpa", {2020: bad}))


def test_a_missing_member_fails_the_load(tmp_path: Path) -> None:
    empty = tmp_path / "dfp_2020.zip"
    with zipfile.ZipFile(empty, "w") as archive:
        archive.writestr("unrelated.csv", "x")
    with pytest.raises(collect.CollectError, match="missing"):
        list(load.dfp_rows("cvm_bpa", {2020: empty}))


def test_zip_slip_names_are_refused(tmp_path: Path) -> None:
    evil = tmp_path / "evil.zip"
    make_zip(evil, 2020, extra={"../../outside.csv": b"x"})
    with zipfile.ZipFile(evil) as archive, pytest.raises(collect.CollectError, match="unsafe"):
        collect.safe_member_names(archive)
    with pytest.raises(collect.CollectError, match="unsafe"):
        list(load.dfp_rows("cvm_bpa", {2020: evil}))


@pytest.mark.parametrize(
    "url",
    [
        "http://dados.cvm.gov.br/x.zip",
        "https://evil.example/x.zip",
        "https://dados.cvm.gov.br@evil.example/x.zip",
        "https://dados.cvm.gov.br.evil.example/x.zip",
        "file:///etc/passwd",
    ],
)
def test_download_refuses_anything_off_the_allow_list(url: str, tmp_path: Path) -> None:
    with pytest.raises(collect.CollectError, match="refusing"):
        collect.download(url, tmp_path / "x", 10)
    assert not list(tmp_path.iterdir())


def test_redirects_are_not_followed() -> None:
    assert collect._NoRedirect().redirect_request() is None


def test_collect_all_builds_urls_from_constants_and_checks_each_zip(tmp_path: Path) -> None:
    urls: list[str] = []

    def fake(url: str, dest: Path, max_bytes: int) -> None:
        urls.append(url)
        if url == collect.CAD_URL:
            dest.write_bytes((FIXTURES / "cad.csv").read_bytes())
        else:
            make_zip(dest, 2020)

    sizes = collect.collect_all(tmp_path, fake, years=YEARS)
    assert urls == [collect.DFP_URL.format(year=y) for y in YEARS] + [collect.CAD_URL]
    assert set(sizes) == {
        "dfp_cia_aberta_2020.zip",
        "dfp_cia_aberta_2021.zip",
        "cad_cia_aberta.csv",
    }


def test_collect_all_rejects_a_non_zip_download(tmp_path: Path) -> None:
    def fake(url: str, dest: Path, max_bytes: int) -> None:
        dest.write_bytes(b"<html>not a zip</html>")

    with pytest.raises(collect.CollectError, match="not a zip"):
        collect.collect_all(tmp_path, fake, years=(2020,))
    assert not (tmp_path / "dfp_cia_aberta_2020.zip").exists()


def test_load_raw_refuses_a_hostile_schema_name_before_touching_anything() -> None:
    with pytest.raises(ValueError, match="invalid schema"):
        load.load_raw(schema='raw"; drop table x; --')


def test_the_default_years_match_decision_0011() -> None:
    assert collect.YEARS == (2020, 2021, 2022, 2023, 2024, 2025)
