# Research notes: "Brazilian digital economy" collection (studies 05, 06, 07)

Status: research notes, not a published report. Compiled 2026-12-10. Every claim carries a source URL.
Items marked **[verified: API]** were checked by calling the endpoint on 2026-12-10. Items marked
**[exploratory]** are my own quick computations from the open data, for feasibility only; they are not
results and must be redone from committed SQL/code before appearing in any report (AGENTS.md rule on
reproducible numbers). Items marked **[NOT VERIFIED]** were not confirmed at a primary source.

Verdicts (detail in each section):

| Study | Verdict | One line |
|---|---|---|
| 05 Pix: substitute or add? | **Reshape** | Open BCB data has no pre-Pix baseline for cards or cash withdrawals, and the causal question is already addressed with non-open microdata. Reframe as a descriptive, bounded "what moved when" study. |
| 06 Selic pass-through | **Reshape** | The headline question is already answered by BCB, IMF and academic work. Keep it only as a transparent replication/extension on open data, with the identification choice stated up front. |
| 07 Focus vs naive for IPCA | **Go** | Well-posed, falsifiable, fully reproducible from open data, and the horizon dimension is not trivial (see the exploratory check). |

---

## 0. Cross-cutting: access and licence

### 0.1 Services and conventions **[verified: API]**

- Olinda (OData) base: `https://olinda.bcb.gov.br/olinda/servico/<Servico>/versao/v1/odata/<Recurso>?$format=json`.
  Pix catalogue entry lists the pattern: https://dadosabertos.bcb.gov.br/dataset/pix
- Metadata per service: `.../odata/$metadata` (entity types and columns below were read from there).
- **Parameter quirk.** `EstatisticasTransacoesPix(Database=@d)?@d='202012'` and the municipal equivalent
  accepted the parameter but returned rows for *all* months (my calls, 2026-12-10). Filter with `$filter=AnoMes eq 202012`
  and page with `$top`/`$skip` instead. Do not trust the function parameter to subset.
  The MPV monthly function needs the string form `MeiosdePagamentosMensalDA(AnoMes=@a)?@a='2020-12'` (`202012` as a number errors);
  it also returned the full history, 82 months, `202001` to `202610`. `$orderby`/`$select` on the MPV quarterly resource
  returned HTTP 500 (`datatrimestre`); fetch whole and sort client-side.
- SGS: `https://api.bcb.gov.br/dados/serie/bcdata.sgs.<codigo>/dados?formato=json`. Daily series (11, 432)
  now reject windows longer than 10 years (error text from the API, 2026-12-10); monthly series (433, credit rates) return full history.
  SGS values are returned as strings.

### 0.2 Licence and attribution

- Each dataset in the portal carries its own licence field. The ones used here read "Open Data Commons Open Database License (ODbL)":
  Pix https://dadosabertos.bcb.gov.br/dataset/pix ;
  Retail payment statistics https://dadosabertos.bcb.gov.br/dataset/estatisticas-meios-pagamentos ;
  Focus https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado ;
  credit-rate series 20714 https://dadosabertos.bcb.gov.br/dataset/20714-taxa-media-de-juros-das-operacoes-de-credito---total
  (licence read from the portal's CKAN API, `license_title`/`license_url` = http://www.opendefinition.org/licenses/odc-odbl).
  Licence is per dataset, not portal-wide, so check each series added later.
- ODbL 1.0 text: https://opendatacommons.org/licenses/odbl/1-0/
  - 4.2: if you publicly convey the database or a derivative database, include the licence or its URI and keep notices intact.
  - 4.3: if you publicly use a *Produced Work* (a chart, a case-study page) you must include a notice that content was obtained
    from the database and is available under the ODbL. The licence's own example: "Contains information from DATABASE NAME,
    which is made available here under the Open Database License (ODbL)", with DATABASE NAME hyperlinked to the database and
    "Open Database License" hyperlinked to the licence text.
  - Share-alike applies to a *derivative database* that is publicly conveyed (4.4 permits ODbL or a compatible licence). Committing
    JSON exports of BCB marts into `web/src/data/` is conveying a derivative database; the rendered charts are Produced Works.
    This is my reading of the licence text above, not legal advice.
- The portal pages I fetched show a "Fonte: Banco Central do Brasil" credit line on some series (e.g. 20714 notes). I found **no BCB-specific
  attribution wording** beyond the ODbL itself. **[NOT VERIFIED]** whether BCB's site imposes extra reuse terms; the BCB open-data plan describes
  an open licence as one subject at most to crediting authorship and share-alike:
  https://www.bcb.gov.br/content/acessoinformacao/acesso_informacao_docs/Plano_Dados_Abertos_BC.pdf (as summarised by search; I did not read the PDF).
- Practical consequence for the repo: AGENTS.md rule 1 (never commit data) was written for the CC BY-NC-SA Olist data. The BCB data is ODbL and
  *could* be committed as derived aggregates, but the cleaner policy is the same as Project 01: raw pulls git-ignored, only the small
  tested-mart JSON the site needs committed, each with an ODbL notice. A decision record in `docs/decisions/` would be appropriate.

---

## Study 05. Did Pix substitute cash/boleto/cards, or add to them?

### 05.1 What the literature already says

- **Sampaio and Ornelas (2024), "Payment Technology Complementarities and their Consequences in the Banking Sector: evidence from Brazil's Pix",
  BCB Working Paper 600.** https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/WP600.pdf (read in full text).
  Uses floods as an instrument for Pix usage, on BCB **private individual-level data** (not open). Reports that Pix *increases* use of the four most common
  instruments (payment slips/boleto, bank wire, credit card, debit card): +1% active Pix users raises wire transactions 4.5% and boleto 5.7% and debit
  acceptance 1.2% (non-technical summary). Its macro motivation is descriptive: "the proportion of cash transactions dropped from 42% in 2020 to 22% in 2023
  and money in circulation dropped 10%" (Figure 1, source BCB) and "at the macro level ... Pix seems to decrease the use of cash".
  It does **not** estimate the cash effect causally. It also runs a Covid robustness check and states it cannot fully rule out Covid-driven behaviour change.
- **Gonzalez, Ma and Zeng (2025), "The Effect of Instant Payments on the Banking System", BCB Working Paper 619.**
  https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/WP619.pdf (abstract read). Banks raise liquid assets after Pix; instrument is passive payment timeouts. About banks, not instrument substitution.
- **Duarte, Frost, Gambacorta, Koo Wilkens and Shin (2022), "Central banks, the monetary system and public payment infrastructures: lessons from Brazil's Pix",
  BIS Bulletin 52.** https://www.bis.org/publ/bisbull52.htm . Pix launched November 2020; 67% of adults signed up within a little over a year;
  large banks were required to participate.
- **[NOT VERIFIED at the full-text level, found by search only]**: Argente, Gonzalez Alvarez, Mendez and Van Patten, "Drivers of Digital Payment Adoption:
  Lessons from Brazil, Costa Rica, and Mexico", NBER WP 34280 (2025) https://www.nber.org/papers/w34280 (NBER site was unavailable when I fetched it);
  an IDB technical note IDB-TN-3381 on Pix and financial inclusion
  https://publications.iadb.org/publications/english/document/Digital-Transformation-and-Financial-Inclusion-The-Case-of-Instant-Payments-in-Brazil.pdf
  (my fetch returned an HTML stub, not the PDF). A search summary attributed to it "moderate debit-card decline, stable credit"; I could not confirm that.
- Search surfaced a BCB survey-based claim that Pix is now the most used instrument (press note https://bcb.gov.br/en/pressdetail/2588/nota). The page is
  JavaScript-rendered and returned no text to me, so the percentages are **[NOT VERIFIED]**.

**What remains open / why it is not trivial.** The question "substitute vs add" has a published causal answer for *cards, wires and boletos* (complements, on
non-open microdata) and only descriptive evidence for *cash*. An open-data, aggregate study cannot reproduce the causal result and should not claim to.
A defensible contribution is a transparent, reproducible decomposition of the national mix using only public series, with explicit limits.

### 05.2 Exact data

**Pix_DadosAbertos** (service `Pix_DadosAbertos`, entity types read from `$metadata`, **[verified: API]**):

| Resource | Columns (as returned) | Notes |
|---|---|---|
| `EstatisticasTransacoesPix` | `AnoMes, PAG_PFPJ, REC_PFPJ, PAG_REGIAO, REC_REGIAO, PAG_IDADE, REC_IDADE, FORMAINICIACAO, NATUREZA, FINALIDADE, VALOR, QUANTIDADE` | Monthly, earliest `AnoMes` = 202011, latest 202610. `QUANTIDADE` = number of Pix; `VALOR` in BRL (not thousands: Nov 2020 sum of `VALOR` = 25.87 bn, `QUANTIDADE` = 29.5 M). `NATUREZA` values seen: P2P, P2B, B2P, P2G, G2P, B2B, B2G, G2B. `FINALIDADE` seen: Pix, Pix Saque, Pix Troco, "Nao disponivel". Categorical fields contain "Nao informado", "Nao disponivel", "Nao se aplica". |
| `TransacoesPixPorMunicipio` | `AnoMes, Municipio_Ibge, Municipio, Estado_Ibge, Estado, Sigla_Regiao, Regiao, VL_PagadorPF, QT_PagadorPF, VL_PagadorPJ, QT_PagadorPJ, VL_RecebedorPF, QT_RecebedorPF, VL_RecebedorPJ, QT_RecebedorPJ, QT_PES_PagadorPF, QT_PES_PagadorPJ, QT_PES_RecebedorPF, QT_PES_RecebedorPJ` | 5,569 municipality rows in 202011 and 202012, 5,572 in 202610. `QT_PES_*` is, by its name, a count of people/firms (distinct persons); the portal gives no formal definition I could read, **[NOT VERIFIED]**. |
| `EstatisticasFraudesPix`, `ChavesPix`, `CnaePorteRecebedor`, `PixUsuariosCadastradosDICT` | see `$metadata` | not needed for 05 except `PixUsuariosCadastradosDICT` (stock of registered users) as an adoption proxy. |

- **What counts.** Catalogue text: "Quantidade e volume financeiro de transações Pix liquidadas mensalmente. **Não inclui Pix liquidados nos livros do participante**,
  isto é, transações não enviadas para liquidação no SPI." https://dadosabertos.bcb.gov.br/dataset/pix . So on-us Pix (both parties at the same institution) is excluded: the series
  understates total Pix activity by an amount BCB does not publish.
- **Update frequency.** MED/fraud series: "publicados 30 dias após o término do mês" (same catalogue page). For the other Pix resources I found no stated cadence; the data
  extended to 202610 on 2026-12-10, consistent with roughly monthly updates **[NOT VERIFIED]**.
- **Privacy / suppression in municipal data.** I found **no documented suppression rule**. Empirically (my calls): no zero or null cells other than one row whose municipality is
  `N/D` (null `Municipio_Ibge`, `Estado_Ibge`, `Sigla_Regiao`) in both 202011 and 202610; the smallest `QT_PES_PagadorPF` in 202610 was 406. So small cells are visible, not blanked. The `N/D` bucket must be kept or explicitly dropped.
- **Reconciliation gap.** Summing `QT_PagadorPF + QT_PagadorPJ` over all municipality rows equals the national `QUANTIDADE` exactly in 202012 (124,890,953) but is lower in 202011
  (27.6 M vs 29.5 M) and marginally lower in 202112 (1,224.05 M vs 1,224.40 M). I did not find an explanation; one candidate is flows whose payer is government (G2P, G2B), which have no PF/PJ payer. **[NOT VERIFIED]**.

**Retail payment statistics** (service `MPV_DadosAbertos`; dataset https://dadosabertos.bcb.gov.br/dataset/estatisticas-meios-pagamentos ):

- `MeiosdePagamentosMensalDA`: `AnoMes` (string `YYYYMM`), `quantidade/valor` for `Pix, TED, TEC, Cheque, Boleto, DOC`. Range `202001`..`202610`, **82 monthly rows. Pix is 0 in 202001.** Update "17 dias após o final do mês" (catalogue).
- `MeiosdePagamentosTrimestralDA`: `datatrimestre` (quarter-end date) plus `valor/quantidade` for Pix, TED, TEC, Cheque, Boleto, DOC, `CartaoCredito, CartaoDebito, CartaoPrePago, TransIntrabancaria, Convenios, DebitoDireto, Saques`. **Only 24 rows, 2020-12-31 to 2026-09-30.** Update "2 meses após o final do trimestre" (catalogue; the resource text says 90 days).
- Sources named by the catalogue: Pix from SPI and "documento 1201"; TED from CIP-SITRAF and STR; boleto from CIP-SILOC; cheque from Compe; cards from docs 6308 and 6334; saques, intrabank, convênios, direct debit from doc 6209. **Cash: "as estatísticas contemplam apenas os dados de saques"** (withdrawals only), so there is no cash *payment* series, only withdrawals. The classic Excel release was to be discontinued on 2025-07-01 (same page).
- **Units are not documented in what I could read.** From magnitudes (Q3 2026 `quantidadePix` 23,978,339.98 vs ~43 bn Pix per half-year reported by BCB statistics through the press) they look like thousands of transactions and BRL millions. **[NOT VERIFIED]**; confirm in the BCB statistics spreadsheet notes before use.
- **Two BCB Pix series disagree.** `MeiosdePagamentosMensalDA` Pix vs `EstatisticasTransacoesPix` sums (my calls): 202011 count 32.87 M vs 29.52 M (+11%); 202012 143.34 M vs 124.89 M (+15%); 202112 1,442.2 M vs 1,224.4 M (+18%); values likewise ~+13% to +15%. A plausible cause is that the MPV figure also counts Pix settled on the participant's own books (its source includes "documento 1201"), but this is a hypothesis **[NOT VERIFIED]**. Any share-of-instruments chart must use a single source and say which.
- Terminals/ATMs by state: `TipoESTATATMDA` (`trimestre, codFuncaoTerminal, codLocalizacao, codTipoCompartilhamento, UF_Terminal, qtdTerminal`) is quarterly by UF; it is the only geographic cash-access proxy in the open set. Pix Saque/Troco points are a separate dataset: https://dadosabertos.bcb.gov.br/dataset/pixsaque .
- Cash in circulation (`meio circulante`) is an SGS series family (e.g. the "Meios de pagamento" M1 components are listed in the portal, https://dadosabertos.bcb.gov.br/dataset/27791-sgs); I did **not** confirm the exact series code for currency in circulation. **[NOT VERIFIED]**.

### 05.3 Limitations and confounders

1. **Covid overlap.** Pix launched in Nov 2020 (https://www.bis.org/publ/bisbull52.htm) in the middle of the pandemic; emergency-aid payments and a shift away from cash in 2020 pre-date or coincide with it. WP 600 itself flags that it cannot fully separate Covid from Pix (https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/WP600.pdf).
2. **No pre-Pix baseline for cards and cash.** Quarterly card and withdrawal series start 2020Q4 (24 quarters). Monthly boleto/TED/cheque start 2020-01, giving ten pre-Pix months, all but two of them inside the Covid period. **[verified: API]**
3. **On-us exclusion and the two-source disagreement** (see above): level and share estimates depend on which Pix series is used.
4. **Counting unit.** Pix quantity counts settled payments, boleto counts slips settled in CIP-SILOC, cards count transactions: a "share of transactions" mixes different units of account (a Pix can be a P2P transfer that never replaced any prior instrument).
5. **Nov 2020 is a partial month** and Pix adoption ramps; do not treat 202011 as a level.
6. **Aggregates cannot separate substitution from growth.** If total payment volume grows, an instrument can lose share and still grow in absolute terms.

### 05.4 Falsifiable question and simplest method

Original wording ("substitute or add") is **not answerable causally** from open aggregates. Reshape to:

> *Descriptive claim, falsifiable.* Between 2021-01 and the latest month, did the **absolute monthly count** of boleto, TED, cheque (monthly series) and card/withdrawal counts (quarterly, from 2020Q4) fall below their first-available level while Pix counts rose? "Substitution" is read as an absolute decline of the instrument, "addition" as growth alongside Pix; share-of-total is reported separately and not used to claim substitution.

Simplest credible method: indexed levels (first full post-launch quarter = 100), plus a simple log-linear trend fitted to the ten pre-Pix months only to show what continuation would have looked like, with a wide band and a stated Covid caveat. Naive baseline: "no-Pix counterfactual = pre-period trend". State plainly: this shows co-movement, not causation; the causal evidence (complementarity for cards/wires/boletos) is WP 600's, on data this repo cannot access.
Optional extension using municipal data: cross-sectional dose-response of Pix per payer-person (`QT_PagadorPF / QT_PES_PagadorPF`) against ATM terminals per UF (`TipoESTATATMDA`), ecological and descriptive only.

**Verdict: reshape.** Drop the substitution framing, keep as descriptive "how the instrument mix moved after Pix".

---

## Study 06. How much of a Selic change reaches borrowers?

### 06.1 What the literature already says

- **Banco Central do Brasil (2022), "Repasse da taxa Selic para o mercado de crédito bancário", Estudo Especial 118 (boxed in the Sept 2022 Inflation Report).**
  https://www.bcb.gov.br/conteudo/relatorioinflacao/EstudosEspeciais/EE118_Repasse_da_taxa_Selic_para_o_mercado_de_credito_bancario.pdf (read).
  Monthly regression per modality of changes in the lending rate on 12 lags of Selic changes plus default-rate changes; total pass-through is the sum of coefficients. Free-credit modalities show larger pass-through than directed ones; considerable heterogeneity (one example in the text: +1.64 pp for "other goods" household credit). It extends series back to June 2000 by splicing older "crédito referencial" indicators with additive and multiplicative adjustments, because most current credit statistics start March 2011. Robust to restricting to pre-March-2020.
- **Leigh and Xu (2025), "Monetary Policy Transmission to Lending Rates: Evidence from Brazil", IMF Working Paper WP/25/152.** (full text read) Shocks are
  Selic forecast errors from the Focus survey, 2012-2025, 106 Copom meetings; IV local projections. Aggregate pass-through 70% after four months: full to market-based rates, 20% to government-directed credit; 40% (payroll-backed) to 80% (working capital) by credit type; stronger for larger banks; "pass-through has increased since 2020 due to more responsive corporate loans". They say prior evidence is mostly pre-pandemic. PDF: https://www.imf.org/-/media/files/publications/wp/2025/english/wpiea2025152-source-pdf.pdf (the IMF eLibrary landing page returned 403 to me; I read the PDF).
- **Elias and Guimaraes (2024), "This is not America: The Credit Channel of Monetary Policy in Brazil", Economia (LACEA) 23(1): 137-174.** https://economia.lse.ac.uk/articles/10.31389/eco.391
  High-frequency DI-futures surprises at 140 Copom meetings, 2003-2019. Abstract: 1:1 pass-through "only in the case of non-earmarked credit for corporations and no evidence of transmission for households and earmarked credit".
- Asymmetry (hikes pass through more than cuts) appears in BCB-affiliated work, e.g. the study at https://periodicos.fgv.br/bre/article/download/2967/5973/15026 and the PUC-Rio TD 580 https://www.econ.puc-rio.br/uploads/adm/trabalhos/files/td580.pdf (link unavailable (HTTP 404, re-checked 2026-12-30)) ; I only saw search snippets for these **[NOT VERIFIED]**. The IMF paper reports no evidence of asymmetry in its sample (same PDF as above, text on asymmetry between hiking cycles).

**What remains open / why it is not trivial.** The aggregate answer ("about 70%, near 100% for free-market credit, near 0-20% for earmarked") is published, with *conflicting* results between studies for households (Elias-Guimaraes: none; IMF: substantial for personal/credit card/payroll at 40-80%). Disagreement is driven by shock identification (DI futures to 2019 vs Focus forecast errors 2012-2025), sample period and series aggregation. That disagreement is the open space. A fresh study on the same data would be a replication, not a discovery.

### 06.2 Exact data

- **Policy rate.** SGS 432 = Selic target (`meta Selic`, % a.a., daily, one row per day), first row 05/03/1999 at 45.00 **[verified: API]**; max 15.00, current 13.75 (changes dated 17/09/2026 latest). SGS 11 = Selic *daily* rate (% per day, e.g. 0.007469 in Nov 2020, when the target was 2.00% a.a.). 82 changes in the target between 2011-03 and 2026-12-10 **[verified: API, my count of day-to-day changes]**.
  Check series definitions before use (portal page has "Para mais informações" metadata link): https://dadosabertos.bcb.gov.br/dataset/20714-taxa-media-de-juros-das-operacoes-de-credito---total shows the pattern.
- **Credit interest rates (monthly, % a.a., SGS).** Concept (series 20714): "Taxa média de juros das novas operações de crédito contratadas no período de referência no SFN. Taxa ponderada pelo valor das concessões. Inclui ... crédito livre e ... direcionado." Source: BCB Departamento de Estatísticas (same URL). It is a rate on **new operations (flow)**, not on the stock.
  First observation and last on 2026-12-10 **[verified: API]**:

  | SGS | Series | Starts |
  |---|---|---|
  | 20714 | Total | 2011-03 |
  | 20715 / 20716 | Pessoas jurídicas / físicas, total | (2011-03 expected, not individually checked) |
  | 20717 / 20740 | Livres, total / PF livres total | 2011-03 expected |
  | 20741 | PF livres, cheque especial | 1994-07 |
  | 20742 | PF livres, crédito pessoal não consignado | 2011-03 |
  | 20744 | PF livres, consignado, setor privado | 2011-03 |
  | 20747 | PF livres, consignado total | 2011-03 expected |
  | 20749 | PF livres, aquisição de veículos | 2000-06 |
  | 22022 / 22023 | PF livres, cartão rotativo / parcelado | 2011-03 (22022 checked) |
  | 20722-20724 | PJ livres, capital de giro (<=365d / >365d / rotativo) | 2011-03 (20722 checked) |
  | 20756 | Direcionados, total | 2011-03 |
  | 20768 | Direcionados, PF total | not checked |

  Titles were read from the portal's CKAN listing (https://dadosabertos.bcb.gov.br/api/3/action/package_search?q=name:*taxa-media-de-juros*&rows=100); rows marked "expected" were not individually called.
  So only cheque especial (1994) and vehicle financing (2000) go back before March 2011; the rest give about 188 monthly observations. Spreads need a funding rate: SGS 432 or a DI series, and **spread series** exist separately in the portal **[NOT VERIFIED which codes]**.
- **Selic expectations as shock** (if replicating the IMF approach): `ExpectativasMercadoSelic` columns `Indicador, Data, Reuniao, Media, Mediana, DesvioPadrao, Minimo, Maximo, numeroRespondentes, baseCalculo`; `Reuniao` like `R1/2025`; earliest row `Data` 2004-11-18 for meeting R1/2006; `ExpectativasMercadoSelic` for R1/2025 on 2025-01-29 had median 13.25 and 129 respondents **[verified: API]**.

### 06.3 Limitations and confounders

- **Regime/cycle structure.** The Selic target ranges from 2.00% to 15.00% in the sample; 2020-21 is a historic low followed by a hiking cycle from 2021-03 (EE118 states the cycle began at the 237th Copom meeting on 17/03/2021, 2.00% to 2.75%). Pass-through estimated in a long cycle conflates the policy rate with expected path and credit-risk changes.
- **Composition.** The aggregate rate mixes earmarked (directed) credit, which follows other rules (IMF: ~20%), with free credit; payroll-deductible (consignado) loans have regulatory caps (IMF). A pass-through number for "borrowers" without modality is not meaningful.
- **Flow vs stock.** The credit series are rates on *new* operations, weighted by concessions; mix shifts within a modality (e.g. toward safer borrowers) move the average without any rate change by a bank. EE118 controls for modality default rates for this reason.
- **Endogeneity.** Selic moves in response to inflation and activity, which also move credit demand and risk. Without a shock measure (surprise) regression coefficients are associations. Expectations matter: the Selic is partly anticipated, and Focus errors are a measure of surprise only if the survey is a good proxy for market expectations (my reading of the IMF design).
- **Two rate concepts.** SGS 11 is a daily compounding rate, 432 is the target in % a.a.; mixing them silently is a classic unit error.
- **Covid and structural change** (open banking, caps on rotating credit and overdraft, 2020 pandemic credit programs) coincide with the sample end. The IMF paper finds pass-through changed after 2020. Interest-rate cap changes affect cheque especial and cartão; the IMF text discusses caps for payroll loans. I did not verify the dates of those regulatory changes. **[NOT VERIFIED]**

### 06.4 Falsifiable question and method

> *Claim.* For free-market modalities, the cumulative response of the average new-operation rate to a 1 pp change in the Selic target after 12 months is statistically indistinguishable from 1 pp, and for directed credit is significantly below 1 pp.

Simplest credible method (EE118-style): per modality, regress the monthly change in the rate on 12 lags of the change in the month-end Selic target and the change in the modality default rate; report the sum of lag coefficients with HAC standard errors, by modality, pre-2020 vs 2020+ as the one split. Naive baselines: (a) "full pass-through" (coefficient 1.0) and (b) "no pass-through" (0), shown as reference lines. Extension, optional: replace the Selic change with a Focus-based Selic surprise (as in the IMF paper) to move from association toward identification; if it is built, compare with the plain-change estimate, since the gap is the identification story.
Cannot show: that Selic *caused* changes in rates (without a shock instrument), why banks pass through more in some modalities (funding mix, risk, regulation, competition), anything about the stock of debt or about households' actual burden. Stating that these results replicate a published design is itself the honest framing.

**Verdict: reshape** (position as an open-data replication with a stated identification choice; not as a new finding).

---

## Study 07. Does the Focus survey beat a naive benchmark for IPCA?

### 07.1 What the literature already says

- **Gaglianone (2017), "Empirical Findings on Inflation Expectations in Brazil: a survey", BCB Working Paper 464.**
  https://www.bcb.gov.br/pec/wps/ingl/wps464.pdf ; read from https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/wps464.pdf . (A search-engine summary credited this paper to "Wagner Piazza" and I corrected it from the PDF: author is Wagner Piazza Gaglianone.)
  A survey of 23 papers. Reported stylised facts include: Focus started in 1999 with inflation targeting and has daily forecasts from more than 100 institutions; Focus consensus underpredicts monthly IPCA by -0.019, -0.032 and -0.071 p.p. at 1-, 6- and 12-month horizons (Gaglianone and Issler, 2014); a bias-adjusted model using current and past Focus medians has lower RMSE/MAE than the Focus median or an AR(1) (Kohlscheen, 2012); survey forecasts perform better than VAR forecasts and common errors dominate idiosyncratic ones (Carvalho and Minella, 2012); forecast errors are autocorrelated.
- **Caetano and Mazzeu**, forecast-evaluation and rationality tests for short-term Focus inflation expectations, Empirical Economics (2025), https://link.springer.com/article/10.1007/s00181-025-02850-w . **[NOT VERIFIED]**: the page redirected to a login; I rely on a search-engine snippet that reports a positive bias that shrinks as the IPCA release approaches and evidence against rationality.
- BCB Working Paper 604, Araujo and Caoduro (2024), "Impact of the Disclosure of Survey Expectations of Macroeconomic Variables on Brazilian Interest Rates" https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/WP604v4.pdf (title/authors read; relevant as evidence that Focus releases move markets).

**What remains open / why it is not trivial.** Accuracy of Focus against simple benchmarks has been studied, mostly on samples ending before 2015-2020 and often against model-based benchmarks. A fresh, reproducible scorecard through 2025, by horizon, against transparent naive rules, with the 2015 and 2021 inflation surges visible, is an updated measurement rather than a re-derivation. It also uses BCB-only data, which fits the collection.

### 07.2 Exact data

Service `Expectativas`, **[verified: API]**, entity sets from `$metadata`:
`ExpectativasMercadoAnuais`, `ExpectativaMercadoMensais`, `ExpectativasMercadoTrimestrais`, `ExpectativasMercadoSelic`, `DatasReferencia` (the *entity set* names are plural; the user-facing entity type names are singular, `ExpectativaMercadoAnual`, etc.). Further resources are listed in the catalogue https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado , including `ExpectativasMercadoInflacao12Meses` and `...24Meses` (smoothed inflation expectations, with a `Suavizada` S/N field; I confirmed it returns rows for `Indicador='IPCA'`), and Top5 variants (`ExpectativasMercadoTop5Anuais`, `...Top5Mensais`, `...Top5Selic`; Top 5 rows have `tipoCalculo` and no respondent count). The microdata resource `ExpectativasMercadoInstituicoes` is **deactivated** ("risco de quebra de confidencialidade da autoria dos microdados"), so institution-level evaluation is not possible.

| Resource | Columns | Range |
|---|---|---|
| `ExpectativasMercadoAnuais` | `Indicador, IndicadorDetalhe, Data, DataReferencia, Media, Mediana, DesvioPadrao, Minimo, Maximo, numeroRespondentes, baseCalculo` | `Data` from 2000-01-03; latest 2026-12-04. `DataReferencia` is a calendar year string ("2026"). |
| `ExpectativaMercadoMensais` | `Indicador, Data, DataReferencia, Media, Mediana, DesvioPadrao, Minimo, Maximo, numeroRespondentes, baseCalculo` | `Data` from 2000-01-03. `DataReferencia` is "MM/YYYY". |

- **Reference periods.** The annual resource gives, for each survey date, forecasts for the current and following calendar years (rows for 2026 to 2030 exist on 2026-12-04, my call), so the *horizon in months to the target period shrinks* as the year progresses. For evaluation, define the horizon explicitly as target-period end minus `Data`, not as "year t forecast". The monthly resource gives forecasts for calendar months as far as ~24 months ahead (rows for 11/2028 on 2026-12-04). The catalogue states "Períodos para os quais não haja estatísticas serão omitidos".
- **`baseCalculo`.** Values 0 and 1 produce two rows per (`Data`, `DataReferencia`), e.g. 95 respondents for 0 and 73 for 1 for monthly IPCA 11/2028 on 2026-12-04. The Focus report footnotes give two respondent counts: "respondentes nos últimos 30 dias" and "respondentes nos últimos 5 dias úteis" (https://www.bcb.gov.br/content/focus/focus/R20261127.pdf). I therefore **infer** 0 = 30-day window and 1 = 5-business-day window **[NOT VERIFIED]**; filter on a single value and say which. The earliest rows have `numeroRespondentes` null: the first non-null is 2014-01-02, 16,572 null rows for IPCA annual, `baseCalculo=0` (my count), so respondent-count controls are available only from 2014.
- **Publication cadence.** Catalogue: statistics "calculadas diariamente ... publicadas todo primeiro dia útil da semana"; the Focus report is weekly. Daily rows exist in the API (about 1,265 rows per year for IPCA annual with `baseCalculo=0`, i.e. several reference years per day) **[verified: API]**.
- **Realised IPCA.** SGS 433 = IPCA monthly percentage change (e.g. 0.89 for 2020-11, 1.35 for 2020-12), 562 monthly rows from 01/01/1980 to 01/10/2026 **[verified: API]**. Calendar-year IPCA = product of (1 + m/100) minus 1. The IBGE releases monthly IPCA around the 10th of the following month; SGS entries carry the reference month, not the release date (so "information available at forecast time" must be built from a release calendar; I used day 10 as an approximation in my exploratory run) **[release date NOT VERIFIED]**.
- **Respondent base and composition.** Focus has "more than 100 institutions" (WP 464 above); median number of annual-IPCA respondents by year in the API: ~116 (2016), ~118 (2019), ~139 (2022), ~150 (2024-2026) **[exploratory, derived from `numeroRespondentes` on the current-year row]**. The population changes over time and respondents can update at any time.

### 07.3 Limitations and confounders

- **Changing panel and aggregation.** Median over a changing set of institutions; Top5 is a different, ex-post-selected subset (selection on past accuracy: do not mix it with the full panel when scoring).
- **Overlapping, autocorrelated errors.** Daily/weekly forecasts of the same target are nearly identical; the effective sample is the number of distinct targets (about 24 calendar years, or ~300 months), not the number of rows. Inference needs HAC/block methods and an explicit single forecast date per target and horizon.
- **Horizon definition and shrinking horizon** (see above). Comparing "Focus 2026" in January with the naive value in December is not like-for-like.
- **Information timing.** The naive benchmark must use only data published before the forecast date (IBGE lag); realised IPCA is subject to no meaningful revision, but month labelling vs release date matters.
- **Regime shifts.** Inflation targeting began 1999 (WP 464), the target was revised several times, and 2015 (food and administered prices shock) and 2021 (post-Covid) are the large annual errors; a handful of years drive RMSE (my exploratory run: realised 10.67% in 2015 and 10.06% in 2021).
- **Focus is a survey of market professionals**, not of households; a result says nothing about consumers (WP 464 reports consumers overpredict 12-month-ahead inflation by 2.7 p.p. versus Focus -0.35 p.p.).
- **Focus as policy input.** Focus expectations enter the Copom's reaction function and may influence the outcome they forecast; "beating a naive benchmark" is not evidence of rationality or of information efficiency.

### 07.4 Exploratory feasibility check (mine; redo in committed code before any claim)

Annual IPCA, Focus median (`baseCalculo=0`) on the first survey date on or after the 15th of the month, year Y = 2002..2025 (n = 24), versus naive = trailing 12-month IPCA at the last assumed-published month. Realised = compounded SGS 433.

| Forecast made in | Focus RMSE | Naive RMSE | Focus MAE | Naive MAE | Focus mean error (forecast - realised) |
|---|---|---|---|---|---|
| Jan (~11-12 months ahead) | 2.45 | 2.56 | 1.53 | 1.97 | -0.85 |
| Apr | 2.19 | 2.61 | 1.46 | 1.90 | -0.52 |
| Jul (~6 months) | 1.84 | 2.47 | 1.12 | 1.67 | -0.49 |
| Oct (~2 months) | 1.23 | 1.75 | 0.69 | 1.11 | -0.46 |

Reading, with caution: Focus beat this naive rule at every horizon in this crude setup, but at ~12 months the RMSE gain is small (2.45 vs 2.56) and dominated by a few years, so the headline claim is horizon-dependent, which makes the study worth doing properly. Focus's average error is negative (underprediction), in line with the sign in WP 464. This run used day-10 as IBGE release and the first date after the 15th; n = 24 per cell is small. It is a plausibility check only.

### 07.5 Falsifiable question and method

> *Claim.* At each horizon h in {1, 3, 6, 12 months} before the end of the target period, the Focus median forecast of IPCA has lower RMSE and MAE than (a) the last published 12-month IPCA carried forward and (b) the same-month value last year for monthly targets (seasonal naive), over 2002-2025 (and over 2014-2025 for the sub-sample with respondent counts).

Simplest credible method: one forecast per target and horizon (fixed rule for the survey date); score by RMSE/MAE and relative RMSE (Focus / naive); Diebold-Mariano test with the Harvey-Leybourne-Newbold small-sample correction and HAC variance for overlapping targets; report excluding 2015 and 2021 as a sensitivity; report bias separately (mean error and a Mincer-Zarnowitz-type regression only if desired). Add a second naive rule (random walk on the latest monthly IPCA annualised is a poor benchmark and should be reported as such) rather than relying on one.
Cannot show: that forecasters are "rational" or "efficient"; why Focus is better or worse (information vs model); anything about the individual institutions (microdata deactivated); anything about households.

**Verdict: go.**

---

## Sources not verified at a primary source (summary)

1. Pix launch exact date: Nov 2020 is from BIS Bulletin 52; BCB's own Pix pages were JavaScript-rendered and returned no text.
2. Units of `MeiosdePagamentosMensalDA` and `...TrimestralDA` (inferred thousands / BRL millions).
3. Whether the MPV Pix series includes on-us Pix (hypothesis for the 11-18% discrepancy with `EstatisticasTransacoesPix`).
4. Any municipal-data privacy/suppression rule (none found documented; none seen in data).
5. Meaning of Focus `baseCalculo` 0 vs 1 (inferred from report footnotes).
6. Caetano and Mazzeu (Springer) findings; IDB-TN-3381; NBER WP 34280; BCB press note 2588 percentages; asymmetry papers (BRE, PUC-Rio TD 580): all seen only as search snippets or blocked pages.
7. SGS code for currency in circulation, and spread series codes.
8. BCB-specific attribution wording beyond the ODbL notice.
9. IBGE IPCA release day (used day 10 as an approximation in the exploratory run).
