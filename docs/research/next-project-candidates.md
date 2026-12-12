# Next project candidates: ranking and plan

Status: research notes, not a published report. Compiled 2026-12-11.
Tags: **[verified: curl]** = I ran the call on 2026-12-11 and the command or URL is cited.
**[repo]** = read from this repository. **[exploratory]** = my quick computation, for feasibility only; redo from
committed code before it appears in any report (AGENTS.md: every number reproducible). **[NOT VERIFIED]** = not
confirmed at a primary source. Builds on `docs/research/brazilian-digital-economy.md` (cited as "BDE notes").

Owner context: Brazilian student, infrastructure intern, aiming at data engineering / analytics engineering internships.
Local machine for model work: RTX 3060 Ti 8 GB VRAM, 15 GB RAM, 16 threads
(`nvidia-smi --query-gpu=name,memory.total --format=csv`; `free -g`; `nproc`).

## Ranking at a glance

| Rank | Candidate | Novelty | Data access | DE signal | Falsifiable + baseline | Effort | Main risk |
|---|---|---|---|---|---|---|---|
| 1 | Focus survey vs naive benchmark for IPCA | Medium-high | Verified, ODbL | Medium (small data, strong tests/CI/incremental) | Strong | 3-4 wk | Few independent targets, inference is subtle |
| 2 | CVM listed-company financials pipeline (candidate 3 below) | High for a student portfolio | Verified, ODbL | High (bulk files, restatement versions, accounting-identity tests) | Medium (needs a framed question) | 4-5 wk | Messy semantics; question can drift into "dashboard" |
| 3 | Small local model vs LDA on Olist reviews | Medium | Local model files, MIT/Apache | Low | Strong if hand-labelled | 2-3 wk | Small label set; easily reads as a tutorial; adds little DE |

Recommendation: top pick 1, runner-up 2, and fold 3 into Project 03 as a bounded appendix, not a project.
Reasoning and week plan at the end.

---

## 1. Focus survey vs a naive IPCA benchmark

### 1.1 Access, re-verified **[verified: curl]**

- Endpoint answers 200:
  `curl -s -o /dev/null -w "%{http_code}" "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?\$top=1&\$format=json"` returned `200`.
- Latest annual IPCA row on the call date (`...ExpectativasMercadoAnuais?$top=2&$filter=Indicador eq 'IPCA'&$orderby=Data desc&$format=json`):
  `Data` 2026-12-04, `DataReferencia` 2026, median 5.1822, 143 respondents, `baseCalculo` 0.
- Realised IPCA: `curl -s "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/3?formato=json"` returned
  `01/09/2026 0.82`, `01/10/2026 0.14`, `01/11/2026 0.36`. The BDE notes (2026-12-10) saw data to 10/2026; November 2026 has since appeared.
  Same 0.82 for September 2026 from IBGE SIDRA: `curl -s "https://apisidra.ibge.gov.br/values/t/1737/n1/all/v/63/p/last%203?formato=json"`
  (table 1737, variable 63), which gives a second, independent source for the realised series.
- **Sample size** (`$top=200000&$filter=Indicador eq 'IPCA' and baseCalculo eq 0&$select=Data,DataReferencia`, counted locally):
  annual resource 32,792 rows, 31 distinct reference years (2000 to 2030, so the future ones are unrealised), survey dates 2000-01-03 to 2026-12-04.
  Monthly resource (`ExpectativaMercadoMensais`, same filter) 117,758 rows, 344 distinct reference months (includes future months), same date range.
  Scorable annual targets: 2000-2025, at most 26 (BDE notes' exploratory run used 2002-2025, n = 24 **[exploratory]**).
  Effective independent sample is the number of targets (26 years, about 300 months), not the 32,792 rows: rows of one target on neighbouring days are near duplicates (BDE notes 07.3).
- **Licence**: `curl -s "https://dadosabertos.bcb.gov.br/api/3/action/package_show?id=expectativas-mercado"` returned
  `license_title` "Open Data Commons Open Database License (ODbL)", `license_url` http://www.opendefinition.org/licenses/odc-odbl,
  `metadata_modified` 2026-09-11. ODbL text https://opendatacommons.org/licenses/odbl/1-0/ (attribution notice for produced works: section 4.3, summarised in BDE notes 0.2).
- **Improvement over the BDE notes.** IBGE publishes a release calendar API:
  `curl -s "https://servicodados.ibge.gov.br/api/v3/calendario/9256"` returned 121 items for product 9256 (IPCA), each with `data_divulgacao`
  and reference month, covering releases from 2017-01 (reference 2016-12) to 2027-01-12. This removes the "day 10" approximation for 2017 onward;
  before 2017 the calendar does not cover it, so earlier release dates stay an approximation **[NOT VERIFIED for 2002-2016]**.

### 1.2 What it shows a data-engineering reader

Incremental weekly load (survey `Data` is the watermark), idempotent upsert into `raw`, staging with the repo's `safe_cast` macros,
a point-in-time mart ("what was known on date D", built from the IBGE calendar), dbt tests (unique on `(Data, DataReferencia, baseCalculo)`,
accepted values for `baseCalculo`, relationships to a date spine, a test that no naive benchmark uses a value released after its forecast date),
and a scheduled GitHub Actions refresh. It reuses the repo's existing stack, so little new infrastructure.

### 1.3 Falsifiable question and baseline

From BDE notes 07.5: at horizons of 1, 3, 6 and 12 months, does the Focus median beat (a) last published 12-month IPCA carried forward and
(b) same-month-last-year, on RMSE and MAE? Scored with Diebold-Mariano (HLN correction, HAC variance), with 2015 and 2021 excluded as a sensitivity.
The exploratory run in the BDE notes (n = 24 per cell) found Focus ahead at every horizon, narrowly at about 12 months (RMSE 2.45 vs 2.56);
that is a plausibility check, not a result. The claim can fail: at 12 months the gap is small and a few years dominate.

### 1.4 Effort and risk

3-4 weeks. Main risk: inference with about 26 independent targets has low power; a "no significant difference at 12 months" outcome is a legitimate
finding and must be reported, not hidden (AGENTS.md rule 8). Secondary risks: `baseCalculo` meaning is inferred (0 = 30-day window, 1 = 5-business-day window) **[NOT VERIFIED]**;
the research literature snippet on bias for Caetano and Mazzeu is **[NOT VERIFIED]** (see BDE notes).
Novelty is moderate: Focus accuracy has been studied (Gaglianone 2017, https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/wps464.pdf),
so the value is a reproducible, tested, refreshing scorecard through 2026, not a new finding.

---

## 2. Small local language model vs the LDA topic model on Olist reviews

### 2.1 What the comparison would be **[repo]**

Project 03 (decision record `docs/decisions/0008-review-corpus-and-topic-model.md`) analyses 1-2 star reviews with a written comment
(9,237 low-star comments, 98 dropped as too short), six LDA topics, with documented instability (mean ARI 0.258 across refits).
Proposed experiment: hand-label a random sample of about 200 complaint reviews with one of the six topic labels (or "other"), then measure agreement
(accuracy, macro-F1, Cohen's kappa between the human and each method) for (a) LDA assignment, (b) embedding model plus clustering or nearest-label-description,
(c) a small instruction model prompted to pick a label. Report runtime and electricity-free cost (local).

### 2.2 Candidate models (primary sources: Hugging Face model cards and API)

All metadata below from `curl -s https://huggingface.co/api/models/<id>` on 2026-12-11 **[verified: curl]**; parameter counts are the `safetensors.total` field.

| Model | Params | Licence (HF tag) | Portuguese | How to run | Fit for 8 GB GPU / 15 GB RAM |
|---|---|---|---|---|---|
| `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` | 118 M | Apache-2.0 | Tag `pt` present | `sentence-transformers` (Apache-2.0, 6.3.0 on PyPI, Python >=3.10: `curl -s https://pypi.org/pypi/sentence-transformers/json`) | Runs on CPU |
| `intfloat/multilingual-e5-small` | 118 M | MIT | Card: "supports 100 languages from xlm-roberta"; tag `pt` | `sentence-transformers`; inputs need a `query: ` prefix (model card, README) | Runs on CPU |
| `intfloat/multilingual-e5-base` | 278 M | MIT | Same as above | Same | CPU or GPU |
| `neuralmind/bert-base-portuguese-cased` (BERTimbau) | about 110 M (count not in API) **[NOT VERIFIED]** | MIT | Portuguese-specific | `transformers`; needs fine-tuning, it is not a classifier out of the box | Fine-tune fits in 8 GB; needs labels |
| `lxyuan/distilbert-base-multilingual-cased-sentiments-student` | 135 M | Apache-2.0 | Tag `pt`; trained on `tyqiangz/multilingual-sentiments` per its card | `transformers` pipeline | CPU; but it outputs sentiment, which the star rating already gives |
| `Qwen/Qwen3-4B` | 4.02 B | Apache-2.0 | Card: "Support of 100+ languages and dialects" (does not name Portuguese in the lines I read) | `transformers`, or Ollama `qwen3:4b` | Fits in 8 GB at 4-bit quantisation by size arithmetic **[NOT VERIFIED: I did not run it or read the Ollama tag size]** |
| `Qwen/Qwen2.5-1.5B-Instruct` | 1.54 B | Apache-2.0 | Qwen2.5-3B card names Portuguese among 29+ languages; I did not read the 1.5B card text | Ollama or `transformers` | Fits easily |
| `Qwen/Qwen2.5-3B-Instruct` | 3.09 B | HF tag `other` (Qwen research licence; check the licence file before use) | Card names Portuguese | Same | Fits; licence is the weaker choice |
| `microsoft/Phi-4-mini-instruct` | 3.84 B | MIT | Card is tagged `multilingual`; I did not find Portuguese named in the lines I read **[NOT VERIFIED]** | `transformers` or Ollama | Fits |
| `google/gemma-3-4b-it` | 4.30 B | `gemma` licence, gated (manual approval) | Not read: model card is gated **[NOT VERIFIED]** | Ollama | Ollama library shows gemma3 4B at 3.4 GB, 128K context (https://ollama.com/library/gemma3) |
| `meta-llama/Llama-3.2-3B-Instruct` | 3.21 B | `llama3.2` community licence, gated | Not read **[NOT VERIFIED]** | Ollama or `transformers` | Fits; gated and custom licence are friction for a public repo |

- Ollama: MIT licence (`curl -s https://api.github.com/repos/ollama/ollama` -> `license.spdx_id: MIT`), repo https://github.com/ollama/ollama;
  library page shows qwen3 sizes 1.7b (1.4 GB), 4b, 8b (default tag, 5.2 GB) (https://ollama.com/library/qwen3). 40K context window listed.
- Hardware conclusion: the two e5/MiniLM embedding models need no GPU. A 4B instruction model in 4-bit fits the owner's 8 GB card;
  I did not run any model, so **no runtime or accuracy figure is claimed here**. Measure it in the project, not from this note.
- Recommended low-friction set if done: `multilingual-e5-small` (MIT, CPU) as the embedding comparator and `Qwen3-4B` (Apache-2.0) as the prompted classifier.
  Avoid gated or custom-licence models in a public portfolio repo.

### 2.2b Compute: local GPU or Google Colab

The owner can also use Google Colab. For this repo the constraint is the data, not the hardware. The Olist
review text is CC BY-NC-SA and AGENTS.md rule 1 says it must not be redistributed. Uploading the review corpus
to Colab or Google Drive would copy it to a third-party service, so the safe order is: run locally (the 8 GB
card fits the small models above), and use Colab only for work that carries no review text, or after the owner
decides that a personal, non-published upload is acceptable under the licence. A Colab run is also harder to
reproduce from the repository, because the runtime and library versions are not pinned by `uv.lock`.
This note is a consequence of the licence and the reproducibility rule, not legal advice.

### 2.3 Falsifiable question and baseline

"On a 200-review hand-labelled sample, does an embedding or small-LLM labeller agree with human labels better than the existing LDA assignment (Cohen's kappa), and at what runtime?"
Baseline is the existing LDA assignment plus a majority-class label. It can fail: LDA may tie.
Weakness: a 200-review sample gives wide intervals (report a bootstrap interval); the labeller is also the author, so single-annotator bias is real, and the six LDA labels were themselves chosen by the author.

### 2.4 When a small model is NOT worth adding

Plain statement, because the audience will test this judgement:

1. **No ground truth to compare against.** Without hand labels, "the LLM agrees with the LLM" proves nothing. Do not use model output as the evaluation of itself.
2. **The task is already solved by a simpler baseline.** Star rating already gives sentiment on Olist; a sentiment model adds nothing. TF-IDF plus logistic regression should be the baseline and the model must beat it.
3. **The data question is numeric.** Forecasting IPCA, joining tables, or testing a pipeline gain nothing from a language model. Adding one to the Focus project would be decoration.
4. **It would hide reproducibility.** Generative outputs vary by version, quantisation and sampling; every number must be re-runnable (AGENTS.md). Pin model revision hash, temperature 0, and commit predictions' hash, or skip it.
5. **It displaces the engineering evidence.** For a data-engineering application, the two-minute reader looks for ingestion, tests and CI; a model demo is optional.
6. **Licence or gating friction** (Gemma, Llama) in a public repo.
It is worth it only when the model is a measured comparison against a stated baseline on labelled data, kept small and clearly labelled as an experiment.

### 2.5 Effort and risk

2-3 weeks including labelling (about 200 reviews, a few hours) and an honest report. Main risk: it reads as a tutorial ("I ran an LLM on reviews"), and the Olist corpus is already used three times in this repo, so novelty is low.

---

## 3. Candidate found: Brazilian listed-company financials from CVM open data

### 3.1 What it is

CVM (Comissao de Valores Mobiliarios) publishes annual standardised financial statements (DFP) of listed companies as bulk CSV zips, plus quarterly (ITR) filings.
Ingest, model with dbt (balance sheet, income statement, cash flow), and ask one bounded question about the 2021-2025 rate cycle.

### 3.2 Access and licence **[verified: curl]**

- Catalogue entry: `curl -s "https://dados.cvm.gov.br/api/3/action/package_show?id=cia_aberta-doc-dfp"` returned
  `license_title` "Licenca Aberta para Bases de Dados (ODbL) do Open Data Commons", `license_url` http://www.opendefinition.org/licenses/odc-odbl,
  `metadata_modified` 2026-12-07, and resources for years 2021, 2022, 2023, 2024, 2025, 2026 plus a data dictionary
  (`https://dados.cvm.gov.br/dados/CIA_ABERTA/DOC/DFP/META/meta_dfp_cia_aberta_txt.zip`).
- File: `curl -sI https://dados.cvm.gov.br/dados/CIA_ABERTA/DOC/DFP/DADOS/dfp_cia_aberta_2025.zip` returned `HTTP/2 200`, `content-length: 12941222` (12.9 MB zip),
  `last-modified: Sun, 06 Dec 2026`. I downloaded it: 19 CSVs, 288 MB uncompressed; includes `BPA_con`, `BPP_con`, `DRE_con`, `DFC_MI_con`, `DMPL_con` and the `_ind` (individual) counterparts.
- Format traps seen in the file: semicolon delimited, ISO-8859 encoding with CRLF (`file` output), columns `CNPJ_CIA;DT_REFER;VERSAO;DENOM_CIA;CD_CVM;GRUPO_DFP;MOEDA;ESCALA_MOEDA;ORDEM_EXERC;DT_FIM_EXERC;CD_CONTA;DS_CONTA;VL_CONTA;ST_CONTA_FIXA`;
  `ESCALA_MOEDA` is `MIL` (thousands) in the rows I read, so values need scaling; `VERSAO` implies restatements and the same filing can appear in several versions.
- **Exploratory integrity check [exploratory]:** in the 2025 consolidated files, for each (company, version) pair with a total assets row (conta `1`, "Ativo Total"),
  I compared to total liabilities and equity (conta `2`) in the same version: 444 filings, 0 differences above 1 currency unit. This is the kind of identity a dbt test would assert.
  Not yet checked: the individual (`_ind`) files, older years, financial firms with different charts of accounts, and the `ORDEM_EXERC` prior-period rows.
- ODbL share-alike and attribution obligations as in BDE notes 0.2; do not commit the zips (AGENTS.md rule 1, and ODbL derivative-database rules).

### 3.3 What it shows a data-engineering reader

Bulk-file ingestion with encoding and scale handling, restatement handling (latest `VERSAO` per company-period), point-in-time vs restated views,
dbt tests that encode accounting identities (assets = liabilities + equity, unique key on `(CD_CVM, DT_REFER, VERSAO, CD_CONTA, ORDEM_EXERC)`),
incremental load by year, and a freshness check on the portal's `last-modified` header. This is the strongest DE story of the three.

### 3.4 Falsifiable question and baseline

Candidate: "Between 2021 and 2025, did interest-coverage (EBIT / financial expenses) of non-financial listed companies deteriorate more among high-leverage firms than low-leverage firms,
after a Selic hike cycle?" Baseline: the median firm's change, and a placebo split on an unrelated attribute. Selic comes from BCB SGS series 432 (same service family as candidate 1;
the BDE notes record that daily SGS series limit windows to 10 years). The claim can fail if the split shows no difference.
The question is only framed here; it has not been tested **[NOT VERIFIED]**, and "deteriorate" needs a fixed definition before looking.

### 3.5 Effort and risk

4-5 weeks. Risks: chart-of-accounts differences between sectors (banks, insurers excluded), IFRS adjustments, restatements, survivorship (companies that delist), 2021-2025 is only five annual observations per firm,
and the project can drift into descriptive dashboards. Mitigation: freeze the question and exclusion rules in a decision record before modelling.

### 3.6 Other options checked and set aside

- **GH Archive** (hourly GitHub event files). `curl -sI https://data.gharchive.org/2026-12-10-15.json.gz` returned `200` and 3.4 MB, so access works. Rejected: the site's text I read states no data licence,
  and the content contains user logins (personal data); the repository `igrigorik/gharchive.org` is MIT, which covers code, not data (`curl -s https://api.github.com/repos/igrigorik/gharchive.org`).
  Data licence for the events themselves: **[NOT VERIFIED]**. Also global and heavily done.
- **GitHub REST API** unauthenticated rate limit is 60 requests per hour (`curl -s https://api.github.com/rate_limit` -> `core.limit: 60`), too tight for a reproducible bulk load without a token.
- **IBGE SIDRA** works without auth (call above) and is a good source for supporting series, but I did not find a licence statement for it **[NOT VERIFIED]**; use it as a cross-check, not as the main dataset.
- Tesouro Transparente, B3 and Stack Overflow survey: not checked.

---

## Ranked recommendation

1. **Top pick: Focus vs naive for IPCA (candidate 1), built with a real engineering shell.**
   Reason: sharpest falsifiable question, licence and endpoints verified today, it reuses the repo's dbt/Postgres/CI stack, and the point-in-time requirement
   (IBGE release calendar) makes the dbt tests meaningful rather than cosmetic. Weakness to disclose: about 26 independent annual targets.
2. **Runner-up: CVM financials pipeline (candidate 3).** Better DE showcase and more novel for a student portfolio, but the question is looser and the effort is larger.
   Do it second, and reuse the BCB Selic series from project 1.
3. **Skip as a standalone project: the LLM-vs-LDA comparison.** Do it only as a short, labelled appendix to Project 03 (about one week, 200 hand labels, `multilingual-e5-small` and `Qwen3-4B`),
   if the owner wants a visible AI line. Do not add a model to the Focus project (reason 3 above).
   Also skip GH Archive/GitHub-activity data (licence unclear, personal data, saturated).

On the user's AI question: a small model is optional, not an asset, for a data-engineering application. The rows that earn interviews are tests, CI, and a number someone can re-run.

## Week-by-week outline for the top pick (PR-sized steps)

Branch per PR; `dbt build`, ruff, pytest and `npm run typecheck && npm run build` green before merge (AGENTS.md definition of done).

**Week 1 - ingestion and raw layer**
- PR 1: decision record `docs/decisions/0010-focus-scorecard-design.md` (targets, horizons, survey-date rule, `baseCalculo` choice, naive rules) and a `metrics.md` entry for forecast error, written before looking at results.
- PR 2: `retail`-style loader for Focus annual and monthly IPCA and SGS 433 into `raw` (TEXT columns), `files=` override, offline tests with a tiny fixture.
- PR 3: IBGE release-calendar loader (`calendario/9256`) into `raw`.

**Week 2 - staging, marts and tests**
- PR 4: staging models with `safe_cast`; keys tested (`unique`/`not_null`, accepted values for `baseCalculo`, relationships to a date spine).
- PR 5: mart `fct_ipca_forecast_vs_actual`: one forecast per target and horizon, naive benchmarks built only from values released before the forecast date; a singular test that fails on lookahead.
- PR 6: scheduled GitHub Actions refresh (weekly) plus a freshness check against the API's latest `Data`.

**Week 3 - scoring and inference**
- PR 7: Python module for RMSE/MAE, relative RMSE, Diebold-Mariano with HLN correction and HAC variance; unit tests on synthetic series with known answers.
- PR 8: results tables with and without 2015 and 2021, plus the pre-2017 release-date approximation flagged as a sensitivity.
- PR 9: export marts to `web/src/data/*.json`.

**Week 4 - publication**
- PR 10: React page and charts for the scorecard; limitations section stating the 26-target power limit and ODbL notice.
- PR 11: README and `docs/` updates; reproduce all numbers from a clean clone via `uv run python tasks.py pipeline`.
- Buffer for review fixes; if the 12-month result is not significant, publish it as such.

## Not verified (summary)

1. Meaning of Focus `baseCalculo` 0 vs 1 (inferred).
2. IBGE IPCA release dates before 2017 (calendar API starts 2017-01).
3. Whether Gemma 3, Llama 3.2 and Phi-4-mini model cards state Portuguese support (gated or not read).
4. Ollama tag size for `qwen3:4b`, and any runtime, memory or accuracy of any model on this machine (none run).
5. BERTimbau parameter count; Qwen2.5-1.5B card text on Portuguese.
6. IBGE SIDRA data licence; GH Archive data licence; Tesouro, B3 and Stack Overflow data (not checked).
7. CVM identity check covered only the 2025 consolidated balance sheets; older years, individual statements and the data dictionary were not read.
8. Caetano and Mazzeu (Springer) findings (carried over from BDE notes).
