# 0011. The CVM leverage question is specified before it is answered

**Status:** Accepted
**Date:** 2026-12-12

## The situation

Project 06 uses the annual financial statements (DFP) that listed Brazilian companies file
with the CVM. The question is whether, across the 2021 to 2025 rate cycle, interest
coverage fell more at highly leveraged companies than at lightly leveraged ones. The
filings are open (ODbL). The statements are messy enough, with restatements, scale
changes and different charts of accounts by sector, that there are many defensible ways
to draw the groups and the outcome, and some of them will look better than others. This
record fixes the choices before any coverage figure is computed. Background and access
checks are in `docs/research/next-project-candidates.md`, section 3. The account codes
named below were checked against the 2025 consolidated files.

## The decision

**Question.** Among non-financial listed companies, did interest coverage fall more
between fiscal 2020 and fiscal 2025 at companies that were highly leveraged in fiscal 2020
than at companies that were lightly leveraged?

**Population.** Companies with a consolidated DFP (`_con` files) in both fiscal 2020 and
fiscal 2025. Excluded by `SETOR_ATIV` in the CVM registry (`cad_cia_aberta.csv`): banks,
insurers, brokerages and other financial intermediaries, receivables securitisation, and
holding companies (`Emp. Adm. Participações`). Their financial expenses are not comparable
with an operating company's. The exact sector strings excluded are listed in the project
code and checked by a test.

**Restatements.** For each company and fiscal year, only the highest `VERSAO` is used. Values
are converted to currency units with `ESCALA_MOEDA`. Each file carries the current and the
previous fiscal year; a value is taken from the file of its own year.

**Measures.**
- Interest coverage = EBIT / financial expenses, where EBIT is account `3.05` and financial
  expenses are `-3.06.02`. A company-year with financial expenses of zero or positive
  (no net cost in that account) has no coverage and is dropped from that year.
- Leverage in fiscal 2020 = gross debt / total assets, where gross debt is the sum of
  `2.01.04` and `2.02.01` (loans and financing, current and non-current) and total assets
  is account `1`.

**Groups.** Terciles of fiscal-2020 leverage within the analysed population. High is the
top tercile, low is the bottom tercile, and the middle tercile is reported but not used in
the test.

**Outcome.** The change in coverage, fiscal 2025 minus fiscal 2020, per company. The test
statistic is the difference between the high and the low group in the median change.
Medians are used because coverage is heavily skewed and can be negative.

**Decision rule.** "High-leverage companies deteriorated more" only if all three hold: the
median change in the high group is lower than in the low group; the 95% percentile
bootstrap interval of the difference (companies resampled, 2000 draws, seed 11) excludes
zero; and the permutation p-value for the difference (leverage labels permuted across
companies, 5000 draws, seed 11) is below 0.05. Otherwise the report says "no evidence of
a difference". It says the high group deteriorated less only if that is the significant
direction. One primary test, so no multiplicity correction.

**Placebo.** The same test run on a split that has nothing to do with leverage: the first
letter of the company name, A to M against N to Z. A leverage result is not reported as
meaningful if the placebo split rejects too.

**Sensitivities, fixed now.** Quartiles instead of terciles; end year 2023 (the peak of the
cycle) instead of 2025; individual (`_ind`) statements instead of consolidated; a version
that stratifies on baseline coverage (compares high and low leverage within baseline
coverage quartiles), because a company with low coverage in 2020 has more room to move and
leverage is correlated with it.

**Context only.** The Selic path (BCB SGS series 432) is shown as context. It is not part of
the test.

**Reporting.** The number of companies at each step (population, both years present,
coverage defined, by group) is published. Attrition is reported by group, because a company
that leaves the sample is not a neutral event.

## Details fixed during implementation (before any real figure was computed)

- **Stratified sensitivity.** The mean of the within-stratum median differences (high minus
  low) over baseline-coverage quartiles, weighted by stratum size. A stratum counts only if
  each group has at least 2 companies. It is bootstrapped within each stratum and group and
  permuted within strata.
- **Bootstrap.** Companies are resampled within each leverage group, so group sizes stay fixed.
- **Permutation p-value.** Two-sided, with add-one smoothing.
- **Ties at tercile cuts.** Ties go to the extreme groups.
- **Attrition table.** Terciles are cut on companies present in both years, so a company that
  later drops out still has a group. The test uses terciles cut on the panel.
- **Placebo.** A significant placebo sets the headline as not reportable and leaves the
  verdict text unchanged.
- **Other sensitivities.** The 2023 and individual-statement versions rebuild their own panel
  and recompute their own cut points.

## Details fixed during the data build (before any coverage figure was computed)

- **Own-year rows only.** Only the current-year rows (`ULTIMO`) of each file feed the mart. The
  previous-year rows stay in staging, so a restated prior year is not mixed in.
- **Two periods in one year.** If a company files two period ends for the same fiscal year, the
  latest period end wins, then the highest `VERSAO`.
- **Repeated or conflicting accounts.** An account that appears with different values in the
  same filing is set to null and counted, so it never becomes a coverage figure.
- **Sector exclusion is wider than the literal text above.** Eight financial strings are
  excluded (Bancos, Arrendamento Mercantil, Bolsas de Valores/Mercadorias e Futuros, Crédito
  Imobiliário, Factoring, Intermediação Financeira, Seguradoras e Corretoras, Securitização de
  Recebíveis) and every sector that starts with `Emp. Adm. Part`, which also covers the
  "no main sector" holdings. Companies with no sector in the registry have a null flag and are
  not in the analysed population.
- **Gross debt** is null, not zero, when a company reports neither loan account.
- **Balance identity.** Assets equal liabilities plus equity within 1 currency unit for all
  but 5 of 7,087 company-years in the current mart; the failures are named in the data PR
  and are warned on, not hidden.
- **Explicit boolean mask.** A company with no registry sector has a NULL
  `is_financial_or_holding`; the population filter is `eq(False)`, so those companies are
  excluded rather than accidentally treated as non-financial.
- **Placebo coverage.** The A–M vs N–Z split covers 234 of the 235 panel companies; 2W
  ECOBANK S.A. is excluded because its name begins with a digit.

## What it costs

- **Survivorship.** A company that was delisted, restructured or stopped filing between 2020
  and 2025 is not in the panel, and highly leveraged companies are the likeliest to be missing.
  If so, the high group looks better than it was. The attrition table shows the size of it but
  cannot repair it.
- **Two years, not a cycle.** Fiscal 2020 is itself a shock year, with a low Selic but a
  collapse in operating income at many companies. A change from 2020 may be a recovery from
  2020, not an effect of rates. The 2023 end year and the baseline-coverage stratification
  exist for this reason, and neither removes it.
- **Not a causal design.** High leverage is not randomly assigned. It correlates with sector,
  size and asset type (a utility is not a retailer). The result is an association between
  baseline leverage and the change in coverage, not the effect of the rate rise on
  borrowers.
- **Sectors.** Sector strings are excluded by hand from the registry. A company can sit in
  the wrong bucket, and the registry holds the current sector, not the sector at the time.
- **Coverage is a crude ratio.** Financial expenses in account `3.06.02` include items that
  are not interest, and EBIT includes one-offs. Dropping company-years with no net financial
  cost removes some of the least stressed companies.
- **Few years per company.** One before and one after observation per company. The sample is
  the number of companies, not the number of rows.
- **The choice of 2020 and 2025 is mine.** It is fixed here before the numbers, but it is a
  choice, and the 2023 sensitivity is the alternative.
