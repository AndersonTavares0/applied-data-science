# 0012. Open data licences and attribution: publish aggregates, credit every source

**Status:** Accepted
**Date:** 2026-12-12

## The situation

The repository uses three data sources under different licences.

- **Olist** (Project 01) is published on Kaggle under CC BY-NC-SA 4.0, a non-commercial
  licence with share-alike. `docs/acknowledgements.md` says to verify the terms on the
  Kaggle page before reuse.
- **Banco Central do Brasil** data is used by Project 05: the Focus expectations
  (`expectativas-mercado`) and SGS series such as 433 (IPCA). The Pix dataset was
  researched as a candidate and is **not used** by any project. The licence on the BCB
  open-data portal is Open Data Commons Open Database License (ODbL) for the datasets
  checked. The licence is read per dataset from the portal's CKAN API, so each series added
  later must be checked. The reasoning is in `docs/research/brazilian-digital-economy.md`
  section 0.2 and `docs/research/next-project-candidates.md`.
- **CVM** financial statements and company registry (Project 06, the DFP and
  `cad_cia_aberta.csv` files) are published as open data under ODbL 1.0, per
  `projects/06-cvm-leverage/README.md`.

ODbL is not the same kind of licence as CC BY-NC-SA. Its attribution duty applies to
publicly used *Produced Works* (charts, report pages). Its share-alike duty applies to a
*derivative database* that is publicly conveyed. The ODbL 1.0 text is at
<https://opendatacommons.org/licenses/odbl/1-0/>. Before this record, the two READMEs
stated the attribution in prose. `docs/acknowledgements.md` named only Olist, and the site
(`web/src/content/en.ts`) described the BCB and CVM data as ODbL without the formal notice.
The BCB and CVM notices were not collected in one place.

The licences of the IBGE release calendar and the IBGE SIDRA service were **not verified**.
Project 05 names the IBGE release calendar as a source for release dates, and the research
note lists SIDRA as a cross-check only. Neither licence is stated here.

## The decision

**Publish aggregates only.** The repository commits results, never raw rows. That means the
tested marts exported as JSON into `web/src/data/`, the report files under
`projects/*/reports/`, and the charts. Raw CSVs and downloads are fetched on demand into
git-ignored directories (`data/`, `data/focus/`, `data/cvm/`). Nothing downloaded from BCB
or CVM is committed (AGENTS.md rule 1).

**Every produced work carries a notice.** A chart, report or page built from BCB or CVM data
shows the source, the licence and a link to the ODbL text. The wording is the one in the
project READMEs: "Contains information from Banco Central do Brasil (…), made available under
the ODbL" and the same for CVM. `docs/acknowledgements.md` carries this notice. The site's own wording is
not changed by this record.

**Treat the committed aggregates as produced works, not as a database.** This is the working
reading, not a legal conclusion: JSON files of summary numbers are notice-bearing outputs.
A complete copy of the underlying series is not committed. If that reading is wrong, the
exposure is in the share-alike clause of ODbL 4.4 (see the cost below).

**Check each new series.** A new source gets its licence read from the source's own metadata
and recorded in the research note before it is used. The licence of a source is not assumed
from its publisher.

**Olist is handled as before.** It is not redistributed, and the work says it is
non-commercial.

## What it costs

- **Share-alike is the unresolved risk.** If a complete derived database (for example, a
  full export of the BCB or CVM tables, or a clean CSV of every statement line) is ever
  published, ODbL 4.4 requires that database to be offered under ODbL or a compatible licence.
  Publishing only aggregates avoids that, but the line between an aggregate and a derivative
  database is a judgement that this record does not settle.
- **Aggregates are a judgement, not a rule.** Treating the committed JSON and charts as produced
  works is the reading the project has taken. A stricter reading could require more of the
  notices or a different layout.
- **Notices must be kept in step.** Each new chart or report needs the notice. A missing notice
  is a licence fault, and nothing in the build checks for one yet.
- **Two licences were not checked.** The IBGE calendar and SIDRA terms are unverified. Any use of
  them in a published page is blocked until they are read.
- **BCB may add reuse terms.** The research note records that BCB-specific attribution wording
  beyond the ODbL was not found and that the portal's own terms were not confirmed. This is an
  open item, not a clearance.
- **This is not legal advice.** It is the project's reading of the licence texts and the
  repository's own notes. Anyone who publishes a derived database from these sources should
  check the terms with a qualified person first.
