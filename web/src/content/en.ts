import type { SiteContent } from './types'

export const en: SiteContent = {
  lang: 'en',
  htmlLang: 'en',
  nav: {
    skip: 'Skip to content',
    home: 'Home',
    projects: 'Studies',
    collection: 'Olist case',
    collectionTested: 'Archive',
    collectionReliability: 'Reliability & ML case',
    archive: 'Archive',
    method: 'Method',
    about: 'About',
    allProjects: 'All studies',
    menu: 'Menu',
    close: 'Close menu',
    language: 'Language',
    switchLanguage: 'Ver em português',
    themeLight: 'Switch to light theme',
    themeDark: 'Switch to dark theme',
    search: 'Search',
    searchPlaceholder: 'Go to a page or run an action…',
    searchEmpty: 'Nothing matches.',
    collapse: 'Collapse sidebar',
    expand: 'Expand sidebar',
    compact: 'Use compact density',
    comfortable: 'Use comfortable density',
    groupPages: 'Pages',
    groupActions: 'Actions',
    onThisPage: 'On this page',
    backToProjects: 'Back to studies',
    projectNav: 'Study navigation',
    nextProject: 'Next study',
    previousProject: 'Previous study',
    source: 'Source',
    sourceNote: 'Every number is reproducible from committed SQL and scripts.',
    dataLicence: 'Data: Olist, CC BY-NC-SA 4.0',
    builtWith: 'Built with React, TypeScript, Tailwind and Recharts',
    contact: 'Contact',
    notFoundTitle: 'This page does not exist.',
    notFoundBody: 'The link may be old, or the page may have moved. Two anchor cases, the methodological archive and all eight studies are still here.',
    notFoundCta: 'Go to the home page',
  },
  cases: {
    olist: {
      metaTitle: 'Olist operations case — Applied Data Science',
      metaDescription:
        'One connected decision story across 99,441 Olist orders: late delivery and dissatisfaction, what complaints say, route versus period, and the limits of prediction.',
      title: 'When the promise breaks, where does the problem live?',
      lead:
        'One Brazilian marketplace, 99,441 orders between September 2016 and October 2018. Four studies follow one question from the review score to the written complaint, from the pooled route to the calendar, and finally to what a checkout model can and cannot support.',
      takeawayLabel: 'Main takeaway',
      takeaway:
        'Late delivery is where the observed review-score gap concentrates — late orders average 2.27 stars against 4.29 on time — and lateness concentrates on the São Paulo → Rio crossing, mostly in 2017 Q4 to 2018 Q1, a window chosen after reading the series. Outside that episode the within-seller gap drops to +0.7 pp.',
      caveatLabel: 'Main caveat',
      caveat:
        'This is an association, not a cause. The dataset has no carrier identifier, seller sets differ between splits, and the episode window is post hoc. The data localise the problem; they do not identify what happened.',
      primaryCta: 'Start with Study 01',
      blocks: [
        {
          id: 'promise',
          heading: 'The promise and the dissatisfaction',
          body: [
            'Study 01 measures 96,476 deliveries: 6,535 arrive after the promised date, 6.77%. Late orders average 2.27 stars against 4.29 on time, and beyond a week late about 80% of reviewers give one or two stars against 9.27% of on-time reviewers. The promise is conservative on average — a parcel arrives 11.88 days early — but it is not calibrated lane by lane.',
            'Almost every customer buys once: 96.9% of 96,096 customers placed one order in this 25-month window. Recorded payment value is R$ 16.0M, a payment total rather than realized revenue; freight is 14.1% of it.',
          ],
          studySlug: 'retail-analytics',
          linkLabel: 'Read Study 01: fulfilment analytics',
          takeaway:
            'The review-score gap is observed in the records; it is not a benchmark against every other factor.',
        },
        {
          id: 'complaints',
          heading: 'What the complaints actually say',
          body: [
            'Study 03 reads 9,139 selected 1–2 star comments from delivered orders. The corpus is selected by outcome before any topic is fitted: 57.57% of late orders and 39.07% of on-time orders carry a written comment, and late orders are 6.8% of deliveries but 29.7% of the complaints.',
            'On-time orders supply 70.3% of complaints; 68.9% of those are about the product. Late complaints point the other way: delivery and non-receipt are 65.7% against 18.5%, while product topics are 18.1% against 68.9%. That is two queues, not one low-satisfaction bucket.',
          ],
          studySlug: 'voice-of-customer',
          linkLabel: 'Read Study 03: complaint topics',
        },
        {
          id: 'route',
          heading: 'Route or period?',
          body: [
            'Study 04 compares each São Paulo seller with itself across destinations. The within-seller gap is +9.4 pp across all quarters, +21.4 pp inside 2017 Q4 to 2018 Q1 and +0.7 pp outside it, with a 95% interval of −0.4 to 1.8. The episode window was chosen after reading the series (post hoc).',
            'Other destinations also worsened in those quarters, Rio most. The data locate an episode and a corridor; they do not isolate route from period, rule out seller variation over time, or name a cause.',
          ],
          studySlug: 'route-or-period',
          linkLabel: 'Read Study 04: route or period',
        },
        {
          id: 'prediction',
          heading: 'Prediction and its limits',
          body: [
            'Study 02 asks whether checkout-time data can rank late orders. On 32,150 temporal-holdout orders, logistic regression reaches ROC AUC 0.685; the riskiest 10% contains 19.7% of late orders, 1.97× the base rate, at 8.7% precision. The top 5% is less precise than the top 10%.',
            'The verdict is no-go for deployment: the lift is modest, there is no cost model, and the model class is not settled. The study is useful as a case in leakage and honest evaluation — the earlier version looked better because its training rule dropped slow in-flight orders.',
          ],
          studySlug: 'late-delivery',
          linkLabel: 'Read Study 02: late-delivery risk',
        },
      ],
      methodHeading: 'Method and limits',
      methodSummary:
        'Every number comes from tested dbt marts and committed JSON exports. The full pipeline, evidence policy, shared limits and reproduction commands are on the Method page; each study keeps its own caveats beside the result.',
      limitsSummary:
        'No causal claim about late delivery, no carrier or event log, no realized revenue, no customer population beyond selected complainers, and no deployment recommendation for the risk score. The study is exploratory, not pre-specified.',
      methodLinkLabel: 'Read the method and shared limits',
    },
    reliability: {
      metaTitle: 'Reliability & ML systems case — Applied Data Science',
      metaDescription:
        'Two independent engineering modules under one thesis: verification that proves the pipeline rebuilds and catches faults (Study 07), and an edge-SLM decision study that prices cloud against a 4 GB GPU (Study 09).',
      title: 'Verification first, then the decision',
      lead:
        'Two independent modules under one thesis: systems should prove their promises under constraint. Study 07 turns verification inward on this repository’s CI pipeline. Study 09 uses that discipline to decide when a local 4 GB edge SLM beats budget cloud APIs — and when it does not.',
      takeawayLabel: 'Main takeaway',
      takeaway:
        'Verification earns the right to decide. Study 07 measures 10/10 verification-pipeline rebuilds on the synthetic fixture with one SHA-256 fingerprint and 15/15 controlled faults detected and recovered; Study 09 then finds that at 21.75M tok/mo cloud costs $3.30/mo against $83.57/mo for a burdened 4 GB edge node, with air-gap/LGPD zero-egress as a GO exception.',
      caveatLabel: 'Main caveat',
      caveat:
        'The two modules share a discipline, not a KPI. Study 07 is one repository on synthetic fixtures with small n; Study 09 is one GTX 1050 Ti testbed plus a hypothetical VarejoSul scenario and dated tariffs. Measured telemetry, partial pilots, unmeasured defensive tracks and scenario economics stay separate.',
      primaryCta: 'Start with Study 07',
      blocks: [
        {
          id: 'verification',
          heading: 'Verification and CI',
          body: [
            'Study 07 runs the repository’s own verification pipeline on 25 fresh ubuntu-24.04 runners with caches disabled. All 10 rebuilds succeed (10/10, exact Clopper–Pearson 95% CI 69.2%–100%) and produce one SHA-256 artifact fingerprint; median rebuild time is 31.1 s. All 15 controlled fault drills are detected and recovered (15/15, 5/5 per scenario, 95% CI 47.8%–100%).',
            'The scope is narrow on purpose: one repository, synthetic fixtures, ceiling effects on deterministic drills, and a documented protocol deviation in run #52747211762 fixed in PR #91. Terraform AWS modules are validated with mock_provider only; no live apply is claimed.',
          ],
          studySlug: 'pipeline-reliability',
          linkLabel: 'Read Study 07: pipeline reliability',
          takeaway:
            'Reproducible rebuilds and recoverable faults are evidence for this harness, not a universal reliability law.',
        },
        {
          id: 'decision',
          heading: 'The edge SLM decision',
          body: [
            'Study 09 prices a local 4 GB edge SLM against budget cloud APIs using SHA-256-pinned GTX 1050 Ti telemetry from llm-research-bench and the pre-specified ADR 0017 rubric. At VarejoSul Ops volume (21.75M tok/mo), cloud wins every one of 10,000 baseline Monte Carlo draws: Gemini 2.5 Flash-Lite $3.30/mo and GPT-4o-mini $4.95/mo against $83.57/mo for edge with 4 h/mo ops ($13.57 at 0 h).',
            'The 7-scenario matrix is not a single verdict: the standard SaaS scenario (1) is NO-GO, the air-gapped LGPD JSON extraction scenario (2) is GO, high-volume batch and the 2-tier cascade are CONDITIONAL, multi-agent 3-step and open chatbots are NO-GO, and scenario 7 — custom SLM versus n8n + cloud API — is GO for orchestrating below break-even. Strict JSON Schema reaches 30/30 valid outputs against 18/30 for unconstrained json_object; defensive cyber suites remain unmeasured and No-Go.',
          ],
          studySlug: 'slm-viability',
          linkLabel: 'Read Study 09: edge SLM viability',
          takeaway:
            'The decision is conditional on volume, air-gap/LGPD rules and operations burden; it is not “local is cheaper”.',
        },
      ],
      methodHeading: 'Method and limits',
      methodSummary:
        'Both modules write decision rules, sample boundaries and provenance before headline verdicts, and commit p07.json and p09.json for offline verification. The full pipeline, evidence tiers and reproduction commands are on the Method page.',
      limitsSummary:
        'Single-environment testbeds, small samples with wide intervals, scenario economics rather than production logs, unmeasured defensive security tracks, and no combined KPI across the two modules.',
      methodLinkLabel: 'Read the method and shared limits',
    },
  },
  archive: {
    metaTitle: 'Methodological archive — Applied Data Science',
    metaDescription:
      'Two pre-specified null tests on Brazilian public data: rules, baselines and decision rules fixed in git before any result, both ending in no evidence of a difference.',
    title: 'Methodological archive',
    lead:
      'Two pre-specified null tests on Brazilian public data. Rules, groups, baselines and decision rules were written into the repository before any error or coverage figure was computed — an internal pre-specification recorded in git, not an external registry entry. Both tests ended in no evidence of a difference, and both are published as such.',
    badgeLabel: 'Pre-specified · null',
    fields: {
      estimand: 'Estimand',
      baseline: 'Baseline',
      decisionRule: 'Decision rule',
      effectiveN: 'Effective n',
      sensitivity: 'Sensitivity',
      attrition: 'Attrition',
      wouldChange: 'What would change the conclusion',
    },
    studies: [
      {
        slug: 'focus-vs-naive',
        number: '05',
        title: 'Does the Focus Survey Beat a Naive Rule?',
        question:
          'Does the Focus survey median compiled by the Banco Central beat a rule that needs no survey?',
        estimand:
          'Error of the Focus survey median for calendar-year IPCA inflation (2002–2025), by quarterly origin, against two zero-survey benchmarks.',
        baseline: 'The last published 12-month IPCA and the previous calendar year’s IPCA.',
        decisionRule:
          'Focus is better only if relative RMSE is below 1 and the Holm-corrected Diebold-Mariano test rejects at 0.05 across the pre-specified eight-cell family (seven distinct tests; the two January rows coincide). Otherwise: no evidence of a difference.',
        effectiveN:
          '24 annual targets (2002–2025), four origins per year, two benchmarks: eight headline cells but seven distinct tests. Neighbouring survey dates are near-duplicates and are not treated as independent.',
        sensitivity:
          'Four pre-specified sensitivities: without 2015 and 2021, 2000–2025, baseCalculo = 1, and approximated release dates. Without 2015 and 2021, October against the previous year reaches Holm 0.049; it is a sensitivity, not the headline.',
        attrition:
          'No panel attrition: annual targets are scored where data exist. 2000 and 2001 appear only in the wider sensitivity.',
        wouldChange:
          'A headline cell surviving Holm with relative RMSE below 1 would license “Focus is better”. A significant opposite direction would license “Focus is worse”. Neither occurred.',
        cta: 'Read Study 05',
      },
      {
        slug: 'cvm-leverage',
        number: '06',
        title: 'Did Leverage Predict a Fall in Interest Coverage?',
        question:
          'Among listed non-financial companies, did interest coverage fall more at the highly leveraged ones between 2020 and 2025?',
        estimand:
          'Difference in median change in interest coverage (2020–2025) between high-leverage and low-leverage non-financial listed companies.',
        baseline:
          'The low-leverage group’s median change over the same period; the middle group is reported but not used in the headline comparison.',
        decisionRule:
          'A difference is reported only against the pre-specified confidence interval and permutation test. If the 95% interval includes zero, the report says no evidence of a difference, not that the groups are equal.',
        effectiveN:
          '235 companies with coverage defined in both years: 78 high-leverage and 79 low-leverage. The headline difference is +0.44 with 95% interval −0.63 to 1.46 and p = 0.106.',
        sensitivity:
          'Pre-specified sensitivities include quartiles, end year 2023, individual statements, a stratified baseline and a placebo split A–M against N–Z (with 2W ECOBANK S.A. excluded from the letter split). The point estimate changes sign across specifications; none overturns the headline verdict.',
        attrition:
          '139 of 374 non-financial companies leave the panel: 127 lack a filing in one of the two years and 12 have filings in both without coverage defined in both. Dropouts are not observed, so survivorship is a stated limit.',
        wouldChange:
          'A 95% interval excluding zero in the hypothesised direction would license “interest coverage fell more at highly leveraged companies”. The point estimate has the opposite sign, so the result is not even a weak confirmation.',
        cta: 'Read Study 06',
      },
    ],
    lessonsHeading: 'Lessons on power and selection',
    lessonsIntro:
      'A null result is a statement about the design, not a proof that nothing is there.',
    lessons: [
      {
        title: 'Statistical power is part of the result',
        body:
          'With 24 annual targets or 235 companies split into two groups, an interval can include zero while a point estimate still points somewhere. Reporting the interval, the effective n and the sensitivity is more honest than turning “not significant” into “no effect”.',
      },
      {
        title: 'Selection and attrition decide who is in the test',
        body:
          'Study 06 observes only companies with filings and defined coverage in both years; 139 of 374 leave the panel. Study 05 treats annual targets, not survey rows, as the unit. Who enters the denominator is a finding to state, not a footnote.',
      },
      {
        title: 'Pre-specification is proof, not decoration',
        body:
          'The decision rule was fixed before the numbers, including the outcome where nothing is found. A sensitivity that crosses the line is reported beside the headline and does not replace it.',
      },
    ],
    provenanceHeading: 'Provenance',
    provenanceNote:
      'Both studies use open Brazilian data (BCB, IBGE and CVM; ODbL, credited and not redistributed). Reports and scorecards are committed; code is MIT. The original tested-claims URL still works and leads here.',
    studyLinkLabel: 'Read study',
  },
  method: {
    metaTitle: 'Method and evidence — Applied Data Science',
    metaDescription:
      'The shared pipeline from raw files to tested marts and committed JSON exports, the evidence policy, shared limits, reproduction commands, licences, provenance and decision records.',
    title: 'Method and evidence',
    lead:
      'The analysis is only as good as the path from the raw file to the number on the page. This page documents the shared pipeline, the evidence policy, the limits that travel with every claim, the commands that reproduce the artifacts, and the provenance behind them.',
    pipelineHeading: 'From raw file to published page',
    pipelineIntro:
      'Nothing on this site is typed by hand from a notebook. Each step is scripted and tested, and the frontend reads committed JSON rather than querying a database.',
    pipelineSteps: [
      {
        step: 'raw',
        body:
          'Raw CSVs or pinned upstream telemetry stay as text. Download and revision pinning are scripted; Olist is about 126 MB and never committed.',
      },
      {
        step: 'dbt',
        body:
          'Staging casts through safe-cast macros that treat empty cells as NULL. Marts carry descriptions, tested keys and singular assertions for business rules.',
      },
      {
        step: 'tests',
        body:
          'dbt build runs models and tests together (99 Olist data tests). Python tests cover data contracts, temporal splits, metrics, text analysis, backup/restore and offline artifact parity without network or database.',
      },
      {
        step: 'export',
        body:
          'Python reads tested marts and writes committed JSON artifacts (web/src/data/p01–p09.json). Offline checks confirm the exports match the builders.',
      },
      {
        step: 'site',
        body:
          'React + TypeScript + Vite reads the committed JSON. Charts and figures derive visible numbers from the artifacts, and the site builds without a database.',
      },
    ],
    evidenceHeading: 'Evidence policy',
    evidenceIntro:
      'Every headline carries its scope and limitation, and evidence tiers stay separate.',
    evidenceItems: [
      {
        title: 'Status travels with the claim',
        body:
          'Each study is labelled descriptive, predictive · no-go, exploratory · post hoc, pre-specified · null, pre-specified · descriptive or pre-specified · decision study. A badge never replaces the claim.',
      },
      {
        title: 'Decision first, pre-specification as proof',
        body:
          'Studies 05, 06, 07 and 09 write the question, groups, baseline, decision rule and sample boundary into an ADR before the headline verdict. The pre-specification is internal to git, not an external registry entry, and the copy says so.',
      },
      {
        title: 'Measured, partial and scenario evidence are not pooled',
        body:
          'Study 09 keeps SHA-256-pinned hardware telemetry, partial pilots, unmeasured defensive cyber suites and hypothetical scenario economics separate. Study 07 keeps CI trials, mock Terraform checks and observability checks distinct.',
      },
      {
        title: 'No artificial combined KPI',
        body:
          'The two cases and the archive differ in domain, unit and sample. They share a discipline, not a population, so verdicts are never averaged into one score.',
      },
    ],
    limitsHeading: 'Limits shared across the site',
    limitsIntro: 'These limits are repeated where they matter, not parked here.',
    limits: [
      'No causal claims from observational data. Olist locates an episode and a corridor; it has no carrier, parcel-volume series or event log.',
      'Snapshots and single testbeds. Olist ends on 17 October 2018; Study 07 is one repository on synthetic fixtures; Study 09 is one GTX 1050 Ti plus a hypothetical scenario.',
      'Small samples and wide intervals. Study 07 reports n = 10 and n = 5 Clopper–Pearson intervals; Study 05 has 24 annual targets; Study 09’s ML estimator has n = 7 models.',
      'Selection is stated before the result. Written Olist complaints are selected by outcome and by who chose to write; CVM attrition and survey-row duplication are explicit.',
      'Scenario economics are not production logs. Tariffs and electricity are dated; multi-node scaling is an extrapolation, not a cluster benchmark.',
      'Unmeasured tracks stay No-Go. Live AWS applies and defensive cybersecurity suites remain unverified.',
    ],
    commandsHeading: 'Reproduce the artifacts',
    commandsIntro:
      'The task runner loads .env and sets PYTHONPATH. These are the core commands; each study page lists its own reproduction steps.',
    commands: [
      {
        label: 'Environment and data',
        code: [
          'uv run python tasks.py doctor',
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
        ],
      },
      {
        label: 'Build and verify',
        code: [
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py test',
          'uv run python tasks.py pipeline',
        ],
      },
      {
        label: 'Export and site',
        code: [
          'uv run python tasks.py web-export',
          'cd web && npm run typecheck && npm run build',
          'uv run python web/scripts/export_data.py --check --offline',
        ],
      },
    ],
    commandsNote:
      'The database host port is 5433, not 5432. dbt build, never dbt run. Raw columns stay text; casting happens in staging.',
    provenanceHeading: 'Licences, provenance and decisions',
    provenanceIntro:
      'Code is MIT. Each dataset keeps its own licence and attribution, and decision records live in docs/decisions.',
    provenanceItems: [
      {
        title: 'Olist dataset',
        body:
          'CC BY-NC-SA 4.0, non-commercial, not redistributed here. Aggregates come from tested marts; no raw review text is reproduced.',
      },
      {
        title: 'Brazilian public data',
        body:
          'BCB Focus, IBGE IPCA and CVM filings are open (ODbL), credited and downloaded on demand rather than committed.',
      },
      {
        title: 'Study 07 fixtures',
        body: 'Synthetic CI fixtures and mock_provider Terraform validation; no live AWS apply.',
      },
      {
        title: 'Study 09 telemetry',
        body:
          'SHA-256-pinned GTX 1050 Ti telemetry from AndersonTavares0/llm-research-bench (MIT, commit d4fbafa), separate from empirical trials and scenario economics.',
      },
    ],
    adrHeading: 'Decision records by study',
    adrIntro:
      'Each study links to the ADR that fixes its protocol and to its committed data artifact.',
    pixHeading: 'Study 08 status: Pix paused',
    pixBody: [
      'Study 08 (Pix descriptive analysis) is paused upstream and not published. The collector, dbt models and offline tests are merged, but no report, web artifact or published numbers exist.',
      'The BCB Olinda transaction endpoints are returning upstream errors, so the manual refresh workflow is disabled and publication waits until a live run clears the four verification gates. Nothing from Study 08 appears as a finding or a number on this site.',
    ],
  },
  home: {
    metaTitle: 'Applied Data Science — Anderson Tavares',
    metaDescription:
      'Two evidence-led cases and a methodological archive: Olist operations on 99,441 orders and Reliability & ML (CI verification and an edge-SLM decision), each with artifacts and explicit limits.',
    title: 'I build data/ML systems whose claims can be checked — and I show where they stop.',
    lead:
      'Two evidence-led cases: Olist operations, where a late promise, a complaint and a two-quarter episode meet; and Reliability & ML, where CI verification earns the right to decide an edge-SLM question. Every headline comes with its artifact, its evidence tier and its limit.',
    byline: {
      name: 'Anderson Tavares',
      role: 'Data science student focused on data/ML engineering and reliability, with a base in infrastructure, cloud and DevOps.',
      linkLabel: 'About',
    },
    primaryCta: 'Open the Olist case',
    secondaryCta: 'Open Reliability & ML',
    figure: {
      subtitle:
        'Share of delivered orders arriving late (%) by purchase quarter · São Paulo sellers.',
      withinSellerLabel: 'Within-seller gap vs SP → SP baseline',
      inEpisodeLabel: 'Inside episode',
      outsideLabel: 'Outside episode',
      overallLabel: 'All quarters',
      episodeTag: 'Post hoc episode',
      legendRjEpisode: 'SP → RJ (episode)',
      legendRjOther: 'SP → RJ (outside episode)',
      legendSp: 'SP → SP baseline',
      ciLabel: '95% CI',
      sellersLabel: 'sellers',
      nRjLabel: 'n (RJ)',
      nSpLabel: 'n (SP)',
      limitLabel: 'Stated limit',
      limitBody:
        'The episode window was chosen after reading the series (post hoc). Seller sets differ between splits, and the dataset has no carrier identifier — so the data locate the episode but do not isolate route from period or name the cause.',
      sourceLabel: 'Source: p04.json · ADR 0009',
      dataLinkLabel: 'p04.json',
      adrLinkLabel: 'ADR 0009',
      cta: 'Read Study 04',
      tableSummary: 'Quarterly data behind the figure',
      tableQuarter: 'Purchase quarter',
      tableRj: 'SP → RJ late %',
      tableSp: 'SP → SP late %',
      tableNRj: 'n (RJ)',
      tableNSp: 'n (SP)',
      ariaIntro:
        'Horizontal bar chart by purchase quarter comparing late-delivery share for SP → RJ against the SP → SP baseline.',
    },
    dossiers: {
      heading: 'Two anchor cases, two separate verdicts',
      intro:
        'They share a discipline — decisions first, evidence beside every claim — not a population or a combined KPI. Open the one that matches the role.',
      olist: {
        label: 'Case 01 · Olist operations (Studies 01–04)',
        title: 'A late promise, a complaint, and an episode',
        thesis:
          'One marketplace, 99,441 orders. Four connected studies follow the problem from dissatisfaction to the written complaint, then test whether the pattern is a route or a period, and what a model can honestly add.',
        points: [
          'The promised date is conservative on average, yet 6.77% of deliveries arrive late; late orders average 2.27 stars against 4.29 on time.',
          '9,139 low-star complaints split into two queues: late complaints are about the parcel (65.7% against 18.5%), on-time complaints about the product (68.9% against 18.1%).',
          'The within-seller São Paulo → Rio gap is +21.4 pp in a post hoc two-quarter episode and drops to +0.7 pp outside it.',
          'A checkout risk score reaches AUC 0.685 and 1.97× lift at the top 10% — a modest signal, no-go for deployment.',
        ],
        cta: 'Open the Olist case',
      },
      reliability: {
        label: 'Case 02 · Reliability & ML (Studies 07, 09)',
        title: 'Verification earns the right to decide',
        thesis:
          'Two independent modules under one thesis: systems should prove their promises under constraint. First verify that the pipeline rebuilds and catches faults; then use that discipline to decide when a 4 GB edge SLM beats cloud APIs.',
        points: [
          '10/10 verification-pipeline rebuilds on the synthetic fixture (1 SHA-256, median 31.1 s) and 15/15 controlled faults detected and recovered.',
          'At 21.75M tok/mo, cloud costs $3.30/mo against $83.57/mo for a burdened 4 GB edge node; cloud won 10,000/10,000 baseline Monte Carlo draws.',
          'The 7-scenario matrix is conditional: scenario 2 (air-gap/LGPD) and scenario 7 (custom SLM vs n8n + cloud API) are GO; standard SaaS, multi-agent and open chatbots are NO-GO.',
        ],
        cta: 'Open Reliability & ML',
      },
    },
    archiveStrip: {
      heading: 'Methodological archive: two pre-specified null tests',
      body:
        'Studies 05 and 06 asked public claims to survive rules written before the result. Both ended in no evidence of a difference with low statistical power — and are kept separate, never pooled.',
      cta: 'Open the archive',
    },
    engineering: {
      heading: 'Engineering proof, after the narrative',
      body:
        'The pipeline is scripted and tested end to end: raw text, tested dbt marts, offline parity checks, committed JSON exports and a static site that builds without a database.',
      steps: ['raw', 'dbt', 'tests', 'export', 'site'],
      methodCta: 'Method, evidence policy and commands',
      docs: 'dbt docs',
      repo: 'GitHub repository',
    },
    studies: {
      heading: 'All eight studies',
      intro:
        'The two anchor cases above are the main route. This index keeps every study searchable and shows its evidence status; limitations are part of each study.',
      search: 'Filter studies',
      all: 'All',
      filterOlist: 'Olist (01–04)',
      filterArchive: 'Archive (05–06)',
      filterReliability: 'Reliability & ML (07, 09)',
      empty: 'No study matches these filters.',
      clear: 'Clear filters',
      countLabel: 'studies shown',
      legendSummary: 'Evidence status legend',
      columns: { question: 'Question & study', evidence: 'Evidence', verdict: 'Verdict / result' },
      pixNote:
        'Study 08 (Pix) is paused upstream and not published; it appears only as a status note on the Method page and contributes no numbers here.',
    },
    evidenceLegend: {
      descriptive: 'Measured or described from observed data; associational.',
      predictive: 'A model evaluated honestly; no-go verdict where deployment is not justified.',
      'post-hoc': 'Exploratory split chosen after reading the data.',
      'pre-specified-null': 'Rules fixed before the result; no evidence of a difference.',
      'pre-specified-descriptive':
        'Protocol fixed before the run; descriptive engineering measurement.',
      'decision-study':
        'Pre-specified decision study; measured telemetry separated from scenarios.',
    },
    closing: {
      heading: 'The measurement is the easy part. Deciding what it means is the work.',
      body:
        'If you are hiring for entry-level data/ML engineering or reliability roles — with a base in infrastructure, cloud and DevOps — the pipelines, CI checks, decision records and caveats are what I would most like to discuss.',
      cta: 'About and contact',
    },
    projectsHeading: 'Studies',
    projectsIntro:
      'Each case study states its question, its scope, the method, the result, and what the data cannot support. The limitations are part of the argument, not a footnote.',
    projects: [
      {
        slug: 'retail-analytics',
        number: '01',
        kind: 'Measured',
        title: 'E-commerce Performance & Fulfillment Analytics',
        question: 'Which factors are associated with customer satisfaction and repeat purchase?',
        headline: 'R$ 16.0M in recorded payment value. 96.9% of customers buy exactly once.',
        headlineNote:
          'Late delivery is concentrated on the São Paulo → Rio crossing: 14.17% late, against 4.66% within São Paulo. Project 04 shows most of the gap falls in 2017 Q4 to 2018 Q1. The pattern is associational; the data do not identify the carrier or the cause.',
        method: 'PostgreSQL · dbt · SQL · Python',
        tags: ['dbt', 'PostgreSQL', 'cohorts', 'delivery'],
        cta: 'Read the case study',
      },
      {
        slug: 'late-delivery',
        number: '02',
        kind: 'Predicted',
        title: 'Late-Delivery Risk Prediction & Temporal Validation',
        question: 'At the moment of purchase, can we rank orders by their risk of arriving late?',
        headline: 'AUC 0.685. The riskiest 10% contains 19.7% of late orders.',
        headlineNote:
          'That is 1.97× the base rate — a modest ranking signal, not a deployment-ready queue. The top 5% is less precise than the top 10%.',
        method: 'Python · pandas · scikit-learn',
        tags: ['temporal holdout', 'calibration', 'capacity', 'no-go'],
        cta: 'Read the case study',
      },
      {
        slug: 'voice-of-customer',
        number: '03',
        kind: 'Heard',
        title: 'Customer Complaint Topic Modeling & Comparative Analysis',
        question: 'What do 9,139 written complaints say, and how do late orders differ?',
        headline: 'Late complaints are about the parcel: 65.7% against 18.5%.',
        headlineNote:
          'On-time complaints are about the product: 68.9% against 18.1%. The corpus is selected by outcome, and the report states that before the result.',
        method: 'Python · NLP · LDA topic modelling',
        tags: ['LDA', 'compositional', 'selection', 'audit'],
        cta: 'Read the case study',
      },
      {
        slug: 'route-or-period',
        number: '04',
        kind: 'Tested',
        title: 'Is Late Delivery the Route or the Period?',
        question: 'Does lateness travel with the São Paulo to Rio route, or with the calendar?',
        headline: 'The within-seller gap is +21.4 pp in a post hoc episode and +0.7 pp outside it.',
        headlineNote:
          'An exploratory episode description, not a pure route-versus-period test. Sellers differ between the two splits, and the dataset cannot say what happened.',
        method: 'SQL · dbt · Python · bootstrap',
        tags: ['within-seller', 'bootstrap', 'post hoc', 'revision'],
        cta: 'Read the case study',
      },
      {
        slug: 'focus-vs-naive',
        number: '05',
        kind: 'Tested',
        title: 'Does the Focus Survey Beat a Naive Rule?',
        question: 'Does the Focus survey median compiled by the Banco Central beat a rule that needs no survey?',
        headline: 'Focus has lower error at every origin, but no headline test survives Holm; one pre-specified sensitivity crosses at 0.049.',
        headlineNote:
          'Twenty-four annual targets, two naive benchmarks and a Holm correction. Relative RMSE runs from 0.48 to 0.96. The eight headline cells contain seven distinct tests (the two January benchmarks coincide) and none rejects; without 2015 and 2021 the October-vs-previous-year sensitivity reaches Holm 0.049.',
        method: 'Benchmarks · Diebold-Mariano · Holm',
        tags: ['pre-specified', 'benchmark', 'low power'],
        cta: 'Read the design',
      },
      {
        slug: 'cvm-leverage',
        number: '06',
        kind: 'Tested',
        title: 'Did Leverage Predict a Fall in Interest Coverage?',
        question: 'Among listed non-financial companies, did interest coverage fall more at the highly leveraged ones between 2020 and 2025?',
        headline: 'No evidence of a difference, and the point estimate has the wrong sign for the hypothesis.',
        headlineNote:
          'The high-leverage group’s median change points the other way (-0.09 against -0.53, difference +0.44), but the 95% interval -0.63 to 1.46 includes zero and p is 0.106. 235 companies, and 139 of 374 leave the panel: 127 lack a filing in one of the two years and 12 have filings in both without coverage defined in both.',
        method: 'CVM filings · bootstrap · permutation',
        tags: ['pre-specified', 'bootstrap', 'survivorship'],
        cta: 'Read the study',
      },
      {
        slug: 'pipeline-reliability',
        number: '07',
        kind: 'Verified',
        title: 'Pipeline Reliability & Reproducibility',
        question: 'Does this repository’s verification pipeline rebuild deterministically on fresh runners, and how fast do its guards catch and recover from controlled faults?',
        headline: '10/10 verification-pipeline rebuilds on the synthetic fixture (median 31.1 s, 1 SHA-256); 15/15 controlled faults detected and recovered.',
        headlineNote:
          'Single-repository CI case study on synthetic fixtures (run #52748210516, commit c75d0bb). Wide Clopper–Pearson intervals (69.2%–100% for n = 10; 47.8%–100% for n = 5), ceiling effects on deterministic drills, and one documented protocol deviation fixed in PR #91.',
        method: 'GitHub Actions · PostgreSQL · dbt · Clopper–Pearson',
        tags: ['pre-specified', 'CI/CD', 'reproducibility', 'fault drills'],
        cta: 'Read the study',
      },
      {
        slug: 'slm-viability',
        number: '09',
        kind: 'Decided',
        title: 'Edge SLM Viability & Risk Decision Study',
        question: 'When does a local 4 GB edge SLM actually beat budget cloud APIs, when does multi-agent fail, and do we even need a chatbot?',
        headline: 'At 21.75M tok/mo, cloud costs $3.30/mo vs $83.57/mo local edge; high-volume and air-gap exceptions stay conditional.',
        headlineNote:
          'Single GTX 1050 Ti (4096 MiB) telemetry from llm-research-bench + hypothetical VarejoSul Ops scenario. Gemma-4:E2B leads at 34.3 PT-BR words/s; multi-agent and 5-user chatbots are No-Go; defensive cyber tracks remain unmeasured.',
        method: 'dbt · Pareto · Monte Carlo · LOO/LOGO Ridge · Interactive simulator',
        tags: ['pre-specified', 'SLM', 'TCO', 'LGPD', 'multi-agent'],
        cta: 'Read the decision study',
      },
    ],
  },

  projects: {
    'retail-analytics': {
      metaTitle: 'E-commerce Performance & Fulfillment Analytics — Anderson Tavares',
      metaDescription:
        '99,441 Olist orders in PostgreSQL and dbt: R$ 16.0M in recorded payment value, a 3.12% repeat rate, and a late-delivery gap on the São Paulo → Rio crossing that falls mostly in two quarters.',
      kicker: 'Project 01 · E-commerce Performance & Fulfillment Analytics',
      shortTitle: 'Fulfilment analytics',
      title: 'E-commerce Performance & Fulfillment Analytics',
      deck:
        'A dbt and PostgreSQL analysis of 99,441 orders. In a 25-month window almost every customer bought once, and lateness concentrates on one crossing, mostly in two quarters. The data describe that association; they do not identify the cause or rule out seller variation over time.',
      heroStats: [
        { value: 'R$ 16.0M', label: 'recorded payment value in 25 months', note: 'R$ 160.99 average order; freight is 14.1% of it. This is payment value, not realized revenue after refunds.' },
        { value: '96.9%', label: 'customers buy exactly once', note: '3.12% ever repeat; 0.48% in the next calendar month.' },
        { value: '6.77%', label: 'deliveries arrive late', note: 'Late orders average 2.27 stars against 4.29 on time.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the data shows',
        implications: 'What I would do',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'The question was which factors measured in the records are associated with customer satisfaction and repeat purchase, rather than what happened. The marketplace had 99,441 orders and a review score for almost every one. Candidate factors such as marketing, loyalty and discounts are not in the data, so they could not be tested; the analysis measures the associations the records support.',
        'Three findings came out of it. In this 25-month window, 96.9% of customers never placed a second order. The promised delivery date is conservative on average, though promises vary widely by lane. And the minority of late deliveries is not spread evenly across the country: it concentrates on a single crossing, and Project 04 shows most of that excess in two quarters (a window chosen after reading the series).',
      ],
      why: [
        'In this window, 96.9% of customers never place a second order, so almost all recorded payment value comes from one-order customers. Keep three things separate: recorded payment value (gross receipts before refunds or costs), the lateness–rating association (delivery experience), and any retention or acquisition decision. The data show low repeat activity inside 25 months, not the economics of acquisition or whether a loyalty programme would pay back.',
        'Among the delivery outcomes measured, late orders receive much lower scores: 2.27 stars against 4.29 on time. This is an observed association, not a benchmark against every other factor in the marketplace, and it does not establish that lateness is the strongest possible signal of dissatisfaction.',
      ],
      data: [
        'The dataset is the Olist Brazilian e-commerce dataset: 99,441 orders placed between September 2016 and October 2018, across nine related tables — orders, items, payments, reviews, products, sellers, customers, geolocation and category translation.',
        'The analysis covers 96,476 deliveries with an observed delivery timestamp. Orders without one are kept as separate buckets rather than imputed: cancelled or unavailable, still open at the snapshot, and eight delivered orders with a missing timestamp. They are not one outcome.',
        'Two scope limits shape every number. The snapshot ends on 17 October 2018, so September and October 2018 are partial months. Review scores are near-census — 98,673 of 99,441 orders carry one — but a score is not a written comment. Only 57.57% of late orders and 39.07% of on-time orders carry a comment, and Project 03 models the selected 9,139 low-star comment corpus. There is no cost, margin, refund or carrier data.',
        'The unit of analysis is the order for delivery, money and reviews, and the person (customer_unique_id) for repeat purchase: 96,096 people placed the 99,441 orders.',
      ],
      method: {
        intro: [
          'Every number comes from a tested model in projects/01-retail-analytics/dbt_project. Raw CSVs are loaded into PostgreSQL with every column kept as text; casting and renaming happen in dbt staging through macros that treat an empty cell as NULL.',
        ],
        steps: [
          'Aggregate three finer-grained tables before joining them. Order items, payments and reviews are each more granular than an order; a direct join multiplies rows and nothing errors. An order with four items and three payments would count twelve times.',
          'Build marts for revenue by month, category revenue, delivery outcomes, lateness by state, lateness by lane, cohort retention and RFM. Each key is tested with unique and not-null; foreign keys use relationships tests.',
          'Measure lateness in whole days. The promised date is midnight for all 99,441 orders, while the delivery timestamp carries a time. Comparing to the second misclassified 1,292 orders.',
          'Run 99 data tests in dbt build, including month-zero retention equals 100%, the late flag agrees with days late, and a longer promise can never make more orders late.',
        ],
      },
      findings: {
        intro: [
          'Recorded payment value was R$ 16,008,872.12 across 99,441 orders, an average of R$ 160.99. Freight is R$ 2.25M, or 14.1% of what customers paid. November 2017 is the largest month at R$ 1.19M (53% above October) from 7,544 orders — consistent with Black Friday.',
        ],
        bullets: [
          'Almost every customer in this window bought once. 93,099 of 96,096 customers placed exactly one order (96.88%), and 2,997 ever placed a second (3.12%). One-order customers account for 94.1% of recorded payment value; repeat customers for 5.9%. The 25-month window truncates later returns, so this describes the window and does not prove those customers never returned.',
          'Ordering again in the next calendar month is 0.48%, and retention stays near 0.2% after that. It does not decay from a high base; it starts low. The offset is a calendar month, not a 30-day window, and the 25-month observation window truncates anyone who would return later. The figure is a floor.',
          'RFM is reported but weak. Frequency barely varies when 96.9% of customers order once, so the frequency score is a count capped at five, not a quintile split. “Champions” means bought recently, spent well and returned at least once — 1,065 customers, not a large loyal segment.',
          '6,535 of 96,476 deliveries arrived after the promised date, 6.77%. Late orders average 2.27 stars against 4.29 for on-time orders. Beyond a week late, about 80% of reviewers give one or two stars, against 9.27% of on-time reviewers.',
          'São Paulo is late on 4.49% of 40,495 deliveries. Rio de Janeiro is late on 12.10% of 12,353; Bahia on 12.16%; Ceará on 13.76%. The average delivered order arrives 11.88 days early, so the promise is conservative on average, even though its length varies across lanes.',
          'Seller dispatch timing does not account for the gap on its own. Sellers dispatch in about three days on lanes with volume. A Rio seller delivering inside Rio is late 4.76% of the time, close to São Paulo’s 4.66%. That makes dispatch time or seller quality an unlikely sole explanation, but it does not rule out seller variation over time or other seller effects; the exact paired-seller count is not stored in the committed route artefact, so it is not quoted here.',
          'Pooled over the 25 months, the lane is where the problem concentrates, and Project 04 shows most of it falls in 2017 Q4 to 2018 Q1. São Paulo → Rio carries 8,129 of Rio’s 12,353 deliveries and is late 14.17%. Every intrastate lane with at least 250 deliveries sits at 4.8% or below. The median on the crossing is 12.8 days and the ninetieth percentile is 31.0, so the tail is the problem. This is an observed association: the route marks where to investigate the carrier and hand-off, not proof that the route itself causes the delay.',
          'Promises vary across lanes and are not calibrated to observed service. Within São Paulo the average promise is 17.9 days, Rio → Rio 19.7, São Paulo → Minas Gerais 25.0, São Paulo → Distrito Federal 24.6 and São Paulo → Rio 27.0; the farther São Paulo → Pará lane reaches 37.3 days. São Paulo → Rio is therefore not an exceptionally short promise, and no lane is uniquely tight. Three more days on the São Paulo → Rio promise would report 11.60% instead of 14.17%; seven more would report 8.37%.',
          'Category item value sums to R$ 13,591,643.70 against R$ 16,008,872.12 of recorded payments because it counts item price only. The R$ 2,417,228.42 gap is mostly freight (R$ 2,251,909.54); the remaining R$ 165,318.88 includes R$ 162,591.95 from 775 orders that carry a payment but no item line. It is not a mistake. The top ten of 74 categories account for 62.4% of item value.',
          'Product category is missing for 1,451 orders and 1,603 items (R$ 179,535.28 in item value). The mart normalises blank category names to NULL and labels them uncategorized instead of leaving an empty category; the three categories without an English translation keep their Portuguese names.',
          'Recorded payment value includes cancelled and unavailable orders — 1,234 orders and R$ 269,735.11, about 1.7% — because a payment was recorded. Excluding them would be a different but equally defensible definition. The report states which one is in use.',
        ],
        outro: [
          'The Rio estimate is an association, not a causal forecast. An illustrative scenario makes its assumptions explicit: setting all 12,353 Rio deliveries to São Paulo’s observed late rate of 4.49% against Rio’s 12.10% would imply about 940 fewer late orders over the 25-month snapshot, a compositional shift rather than a forecast for any parcel. Assuming late orders score ≤2 at the observed 62.39% and on-time orders at 9.27% would then imply roughly 499 fewer one- and two-star reviews (940 × 53.12 percentage points). The scenario assumes composition and score propensities stay fixed and that reassigned orders resemble Rio’s current late orders. It is cumulative over the observed period, not an annual rate or a causal effect.',
        ],
      },
      implications: {
        intro: [
          'The recommendation follows from where the delay concentrates, not from the size of the review gap. The lane is the first place to investigate, and Project 04 narrows it further to a period; this is not a finding about seller fault.',
        ],
        items: [
          {
            title: 'Investigate what happened on the São Paulo → Rio crossing, not seller quality alone',
            body:
              'The crossing carries two thirds of Rio’s orders at 14.17% late, and most of that excess falls in 2017 Q4 to 2018 Q1 (Project 04). The question for the carriers is why the ninetieth percentile is 31 days on a lane whose median is 12.8, and why 379 orders arrive more than two weeks after the promise. No carrier identifier exists, so this needs the operational side, not another query.',
          },
          {
            title: 'Then recalibrate the promise, lane by lane',
            body:
              'Promises vary by lane (17.9 days within São Paulo, 19.7 within Rio, 24.6 to Distrito Federal, 25.0 to Minas Gerais and 27.0 on São Paulo → Rio) but do not track observed service. Three more days on São Paulo → Rio would report 11.60% and seven more 8.37%, while the average parcel arrives 10.9 days early. Widening a promise changes the measurement rather than the parcel, so it belongs alongside the operational question, not instead of it.',
          },
          {
            title: 'Test the missing-parcel result before acting on it',
            body:
              'Cancelled or unavailable orders score 1.662, essentially tied with orders arriving 8–14 days late at 1.672, while orders still open at the snapshot score 1.796. The earlier version collapsed all three into “never delivered” and mixed a refund with a parcel in transit. Until the difference is tested, it is an observation.',
          },
          {
            title: 'Feed the prediction project',
            body:
              'The delivery buckets are the natural target for Project 02. The constraint is already clear: only features knowable at purchase time may enter the model, and the training labels must have matured before the test cutoff.',
          },
        ],
      },
      limitations: [
        'The dataset is a snapshot from September 2016 to October 2018, not a live feed. September and October 2018 are partial. Anything here is one observation of one period, not a trend.',
        'Review scores are near-census — 98,673 of 99,441 orders carry one — but the averages describe the 768 orders without one only by assumption. Written comments are much more strongly selected: only 57.57% of late orders and 39.07% of on-time orders carry one, and low-star comments are more selected still. Project 03 handles that selected corpus explicitly.',
        '“Recorded payment value” means the gross value recorded in the payment table. There is no cost, margin, refund or return data, so no statement about profit is possible — only about money collected.',
        'Recorded payment value includes 1,234 orders later cancelled or marked unavailable, worth R$ 269,735.11, because a payment was recorded. Excluding them would be a different and equally defensible definition.',
        'customer_unique_id is derived and imperfect. Repeat-purchase findings are a floor, not a ceiling; a person who changes details may appear twice.',
        'Order counts and item counts are different grains. Products and categories come from fct_order_items; money, delivery and reviews come from fct_orders. Mixing them is the most likely way to produce a wrong total.',
        'A lane is a pair of states, not a measured route. Seller and customer states are the finest geography the dataset carries.',
        'The dataset has no carrier identifier. The lane finding says where the delay concentrates; it cannot identify the carrier or the cause.',
        'Lane figures cover 96,411 of 96,476 delivered orders. Multi-seller orders are common (1,285 orders contain items from more than one seller), but only 65 delivered orders have sellers in more than one state and therefore no single lane; multi-seller orders whose sellers share a state keep that lane.',
        'Where delivery timestamps are missing, 2,965 orders are excluded from delivery statistics rather than imputed, and kept as separate buckets where the customer experience is the subject.',
        'This study is exploratory: the repo shows no hypothesis fixed before the analysis. The lane finding came from drilling into the state gap (decision 0006), and its concentration in two quarters appeared later (decision 0009). Every finding is an association, not a cause.',
        'External context: empirical marketplace research links fulfilment performance to customer ratings — e.g., Akturk, Ketzenberg and Yıldırım (2022, https://doi.org/10.1002/joom.1204) — as background only; it does not validate or explain the Olist estimates.',
      ],
      reproduction: {
        intro:
          'The pipeline is one command from a clean clone. The download is revision-pinned and verified by exact byte size, so a changed source fails the build rather than moving a published number.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py charts',
        ],
        note:
          'dbt build also runs 99 data tests. The report and charts are committed, so the website builds without a database.',
      },
      charts: {
        revenue: {
          title: 'Monthly recorded payment value',
          subtitle: 'Gross payment value; the near-empty edge months are excluded from the chart',
          note: 'mart_revenue_monthly. Recorded payment value, not realized revenue. Excluded: Sep 2016 and Sep–Oct 2018 (24 orders). No orders in Nov 2016; Dec 2016 has one. Bars are months, not a continuous series.',
          description:
            'Column chart of monthly recorded payment value from October 2016 to August 2018. It climbs through 2017, peaks in November 2017 at R$ 1.19M, then flattens near R$ 1.0–1.16M through 2018.',
        },
        categories: {
          title: 'The categories that carry the marketplace',
          subtitle: 'Top 12 by item value; share is of all item value',
          note: 'mart_category_revenue. Labels show item value, share and average item price. Freight is excluded.',
          description:
            'Horizontal bars of the twelve categories with the most item value, best first. Health and beauty leads at R$ 1.26M, followed by watches and gifts at R$ 1.21M and bed, bath and table at R$ 1.04M.',
        },
        delivery: {
          title: 'Average review score by delivery outcome',
          subtitle: 'Mean of the latest review per delivered order; lower is worse',
          note: 'mart_delivery_performance. Bars show mean score; the label gives n and the share of reviews at 2 stars or below.',
          description:
            'Horizontal bars of mean review score by delivery outcome. On-time orders average 4.29 with 9.27% low-star reviews; the three late buckets average 2.72, 1.67 and 1.72; cancelled or unavailable orders average 1.66. The share of one- and two-star reviews is printed with each bar.',
        },
        states: {
          title: 'Late delivery by customer state',
          subtitle: 'States with at least 1,000 delivered orders; the dashed line is the national rate',
          note: 'mart_late_delivery_by_state. Late means delivered after the promised date. n is delivered orders.',
          description:
            'Horizontal bars of late-delivery percentage by customer state, worst first. Ceará is 13.76%, Bahia 12.16% and Rio de Janeiro 12.10%; São Paulo is 4.49% and is highlighted. Each bar carries its number of deliveries.',
        },
        lanes: {
          title: 'Late delivery by seller → customer lane',
          subtitle: 'The 12 worst lanes with at least 250 deliveries, plus the same-state lanes with volume',
          note: 'mart_late_delivery_by_lane. Blue bars are intrastate lanes; the dashed line is the national rate. A lane is a state pair, not a road.',
          description:
            'Horizontal bars of late-delivery percentage by lane. São Paulo to Alagoas is worst at 23.92%, São Paulo to Maranhão 18.98% and São Paulo to Rio de Janeiro 14.17% with 8,129 deliveries. The six same-state lanes shown are at 4.76% or below.',
        },
        cohort: {
          title: 'Repeat purchase by calendar-month offset',
          subtitle: 'Share of eligible customers ordering again; bars are retention, the line is exposure',
          note: 'mart_cohort_retention. Offset 1 means the next calendar month, which can be 28–62 days. Later offsets use older cohorts only; the 25-month window truncates the tail.',
          description:
            'Bars of retention by month offset, starting at 0.48% in month one and staying near 0.2%. A line shows the eligible customer count falling from 96,095 at offset one to 31,243 at offset twelve as younger cohorts drop out.',
        },
        repeat: {
          title: 'How often customers come back',
          subtitle: 'Customers on a log scale; 5+ combines 5, 6, 7, 9 and 17 orders',
          note: 'mart_rfm. One order per customer is the overwhelming majority. Counts are customers, not orders.',
          description:
            'Lollipop chart on a logarithmic horizontal scale. 93,099 customers placed one order (96.88%); 2,745 placed two; 203 placed three; the tail continues to one customer with 17 orders.',
        },
        status: {
          title: 'What the payment total includes',
          subtitle: 'Recorded payment value by order status, on a log scale',
          note: 'fct_orders. Amber marks cancelled or unavailable orders: a payment was recorded, so they remain in the payment total. Realized revenue would exclude them and any refunds.',
          description:
            'Lollipop chart of recorded payment value by order status on a logarithmic scale. Delivered orders hold R$ 15.42M; shipped R$ 177k; cancelled R$ 143k and unavailable R$ 126k, both highlighted; the remaining statuses are smaller.',
        },
      },
    },
    'late-delivery': {
      metaTitle: 'Late-Delivery Risk Prediction & Temporal Validation — Anderson Tavares',
      metaDescription:
        'A checkout-time model on 32,150 temporal holdout orders: ROC AUC 0.685, top-decile lift 1.97×, calibration slope 0.82, and an honest no-go for deployment.',
      kicker: 'Project 02 · Late-Delivery Risk Prediction & Temporal Validation',
      shortTitle: 'Late-delivery risk',
      title: 'Late-Delivery Risk Prediction & Temporal Validation',
      deck:
        'A classifier restricted to what is known when the order is placed, evaluated on a temporal holdout. The result is a modest ranking signal and a clear no-go for deployment.',
      heroStats: [
        { value: '32,150', label: 'temporal holdout orders', note: '4.42% late. Trained on 43,691 mature orders at 5.61%.' },
        { value: '0.685', label: 'ROC AUC', note: '95% bootstrap interval 0.671–0.698.' },
        { value: '1.97×', label: 'lift at the top 10%', note: '19.7% recall at 8.7% precision. The top 5% is worse.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the model does',
        implications: 'What I would do',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'Project 01 measured late delivery from the order side and found a large review-score gap — late orders average 2.27 stars against 4.29 on time — with lateness concentrated on the São Paulo → Rio lane. This project asks the forward-looking question: at the moment the order is placed, can we rank orders by their risk of arriving late?',
        'The answer is yes, weakly. The ranking is better than a customer-state baseline and worse than a deployable queue. The interesting part is not the AUC; it is the selection rule that made an earlier version look better than it was.',
      ],
      why: [
        'A checkout score only creates operational value if four things are named first: the triage user (e.g., an operations desk or seller-support queue), the daily review capacity it can staff, the concrete action taken on a flagged order (carrier escalation, proactive warning, or promise adjustment), and the cost of acting versus missing a late parcel. AP, calibration and top-k curves measure ranking and probability fit; on their own they do not answer whether that action pays off.',
        'The honest answer changes the decision. A top-decile lift of 1.97× does not justify a production queue without a cost model and a prospective pilot. The project is useful because it says so before anyone builds the queue.',
      ],
      data: [
        'The target is is_late: the delivery date is strictly after the promised date. Orders without an observed delivery timestamp have no label and are excluded. That is not the same as “never delivered”: the 2,965 excluded orders are mostly in flight or cancelled at the end of the dataset (1,107 shipped, 619 cancelled, 609 unavailable, and smaller statuses).',
        'Training uses purchases before 2018-01-01 and deliveries before 2018-04-01. The three-month gap is the point. A naive rule — purchase before April, keep only delivered orders — drops every order still in transit on 1 April. Those in-flight orders are not a random subset: they were late at a much higher rate. Removing them makes the training set look easier than the population it must predict.',
        'After the gap, the mature training set is 43,691 orders at 5.61% late. The test is purchases on or after 2018-04-01 with an observed label: 32,150 orders at 4.42% late. January–March 2018 is kept as a retrospective description only, because its 12.89% late rate reflects the 2018-02/03 backlog.',
        'The unit is one order: one row per delivered order with a label, using only information available at checkout.',
      ],
      method: {
        intro: [
          'The feature contract is an allow-list, not a blocklist: a new mart column fails closed until someone adds it on purpose. It permits only information that exists when the order is placed.',
        ],
        steps: [
          'Allowed: cyclic month (sine/cosine) and day-of-week (sine/cosine) encodings, purchase hour and weekend flag; promise_days; customer and seller state, plus a same-state flag; order composition (category, counts, item value, freight, value, freight share, weight, volume, photos, missing dimensions); payment count, installments and method flags. Missing measurements stay missing (NaN) for median imputation instead of being coerced to zero.',
          'Forbidden: approval time, carrier hand-off, delivery date, delivery duration, days late, the label, review score and order status. Arrival time would predict lateness almost perfectly, which is why including it would make the forecast worthless. A unit test enforces the exclusion.',
          'Model selection uses rolling origin at 2017-07-01, 2017-10-01 and 2018-01-01. Each model is fitted on labels matured three months before the origin and scored on the next three months. Average precision selects logistic regression, 0.119 against 0.108 for boosting.',
          'The final model is refit on the full mature training set and evaluated once on the April–August holdout. Both models are reported there as a sensitivity check, not used to re-select. Metrics are ROC AUC and average precision for ranking, Brier and a calibration summary for probabilities, and precision/recall/lift at 5%, 10% and 20% capacity.',
        ],
      },
      findings: {
        intro: [
          'Logistic regression reaches ROC AUC 0.685 (95% interval 0.671–0.698) and average precision 0.082 (0.076–0.091) against a 4.42% base rate. Gradient boosting reaches AUC 0.679 and AP 0.087. The paired bootstrap difference in AP is −0.0048 (−0.0122 to +0.0036); the interval includes zero, so this holdout does not distinguish them.',
        ],
        bullets: [
          'At 10% capacity — 3,215 orders — the model finds 280 late orders: 8.7% precision, 19.7% recall and 1.97× lift. The 95% percentile intervals use 500 bootstrap resamples, so tail resolution is limited: 7.7–9.6% precision, 17.7–21.7% recall and 1.77–2.17× lift.',
          'Precision rises with capacity, but the gain flattens. At 5% capacity, 1,608 orders, precision is 7.7% and recall 8.7%; at 20%, 6,430 orders, precision is 9.2% and recall 41.8%. The top 5% is the least pure slice of the curve, so the model should not be used as a narrow shortlist.',
          'A customer-state baseline captures 12.2% of late orders at 10% capacity, 5.4% precision and 1.22× lift. The model’s 8.7% precision is better, but the gain is modest.',
          'The aggregate probability level is close: mean prediction is 4.26% against 4.42% observed. The deciles are not uniformly calibrated. Middle and upper-middle bins under-predict — the ninth decile predicts 7.0% and observes 9.8% — while the top decile over-predicts, 12.3% against 8.7%. The calibration slope is 0.82 with intercept −0.47. The score is a ranking, not a probability for an individual order.',
          'The signal moves with the period. Monthly AUC ranges from 0.60 to 0.79; top-decile recall falls to 10.4% in August. Rolling origins are weaker still: AUC 0.59–0.62 and average precision 0.056–0.184 across three windows.',
          'In the committed artefact (produced before the cyclic month/day and missing-value contract update), permutation importance ranks promise_days first (a 0.026 drop in AP), then customer_state (0.017) and seller_state (0.003). Basket value, freight, weight, payment and category add almost nothing; month and day terms are near zero or slightly negative. The model must be retrained after the contract update to refresh this artefact.',
          'The model class is not settled. Logistic regression won the rolling-origin comparison; boosting was slightly better on the final holdout. Neither paired interval excludes zero. Reporting one as “the model” would overstate what this split can decide.',
        ],
        outro: [
          'The practical reading is narrow. The score can order a review queue better than geography alone, but not well enough to promise a stable yield. The top 5% being less precise than the top 10% is a direct warning against treating the highest scores as a precise shortlist.',
        ],
      },
      implications: {
        intro: [
          'The recommendation is a no-go for production, with a narrow path to a pilot. The constraint is not the code; it is the evidence.',
        ],
        items: [
          {
            title: 'Do not deploy this as a triage queue yet',
            body:
              'The lift is modest, the capacity curve is irregular and there is no cost model. A prospective pilot is defensible only if operations can measure the late rate for reviewed orders against unreviewed ones, with a capacity and decision rule fixed in advance.',
          },
          {
            title: 'Do not expose the score as a customer-facing probability',
            body:
              'The mean is close but the slope is 0.82. If a probability is needed, recalibrate on recent delivered orders and monitor it as the regime moves. A single holdout cannot establish calibration stability.',
          },
          {
            title: 'Monitor and retrain as labels mature',
            body:
              'A production system would retrain monthly as outcomes arrive, not freeze the training window at one cutoff. It would track the late rate, the promise distribution and the state mix, because each one moved during the observed period.',
          },
          {
            title: 'Keep the operational question first',
            body:
              'The model confirms that the promise and the seller–customer state pair carry the signal. It does not say that changing the promise causes a better outcome. The causal question remains the corridor question from Project 01, narrowed by Project 04 to a period.',
          },
        ],
      },
      limitations: [
        'The signal is modest. AUC 0.685 and top-decile lift 1.97× are not enough to justify deployment without a cost model and a prospective pilot.',
        'There is one holdout and a moving regime. Monthly AUC ranges from 0.60 to 0.79 and rolling origins from 0.59 to 0.62. A production decision needs a longer rolling evaluation.',
        'The reported percentile intervals use 500 bootstrap resamples, which gives limited resolution in the tails. They resample orders, not customers, so repeated orders by the same customer are not clustered.',
        'Excluded orders are not a random sample. 2,965 orders have no observable late label; most are in flight or cancelled at the end of the dataset. The model says nothing about whether a cancelled order would have been late.',
        'The training gap costs data. Training before 2018-01-01 avoids delivery-speed selection but discards the period with the highest late rate, January–March 2018.',
        'No carrier or warehouse identifier. The dataset stops at seller and state, so the most plausible operational cause of lateness is not in the model.',
        'The label is the promise, not the customer’s expectation. An order can be late against an aggressive promise and still arrive when the customer expected it.',
        'Multi-seller orders are distinct from multi-state orders. 1,285 orders contain items from more than one seller, but only 65 of the 96,476 delivered orders have sellers in more than one state; only those lack a single seller state. Imputation keeps them in evaluation but weakens geography for those 65.',
        'Feature importance is associational. Shuffling promise_days breaks its correlation with lane difficulty, so the drop is not the causal effect of changing the promise.',
        'There is no cost model. The dataset has no intervention cost, refund value or margin. The capacity framing avoids inventing one; a real deployment would compare the cost of reviewing an order with the cost of a late delivery.',
        'The study is exploratory and was not pre-specified. The split and training rule were revised after a first run, whose 2.35× lift came from a training sample selected on delivery speed (decision 0007); the final design was shaped on this data.',
        'Methodological context: time-respecting evaluation and imbalance-aware metrics follow standard guidance — Hewamalage, Bergmeir and Bandara (2023, https://doi.org/10.1007/s10618-022-00894-5) on temporal evaluation pitfalls and Davis and Goadrich (2006, https://doi.org/10.1145/1143844.1143874) on precision–recall versus ROC curves — cited as framing, not as validation of this model.',
      ],
      reproduction: {
        intro:
          'The feature contract, split and evaluation helpers have unit tests, including checks that no forbidden post-purchase column can enter the feature list, that month and day enter as cyclic sine/cosine pairs rather than linear integers, that missing measurements stay missing for imputation, and that training stops three months before the test cutoff. The committed model metrics and importance table predate this contract update and require a database-backed `tasks.py train` refresh.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py train',
        ],
        note:
          'train writes model_metrics.json, the permutation-importance table and the report figures. The trained model itself is not committed.',
      },
      charts: {
        calibration: {
          title: 'Calibration on the temporal holdout',
          subtitle: 'Predicted against observed late rate in ten score bins of 3,215 orders each',
          note: 'model_metrics.json. The dashed diagonal is perfect calibration; the horizontal line is the 4.42% observed rate. Mean prediction is 4.26%. The ninth decile predicts 7.0% and observes 9.8%; the top decile predicts 12.3% and observes 8.7%. Slope 0.82, intercept −0.47.',
          description:
            'Scatter plot of predicted against observed late-delivery rate for logistic regression and gradient boosting. The ninth decile predicts 7.0% and observes 9.8%; the top decile predicts 12.3% and observes 8.7%. The observed base rate is 4.42%.',
        },
        capacity: {
          title: 'Precision at review capacity',
          subtitle: 'Reviewing the highest-scoring 5%, 10% or 20% of the 32,150 test orders; the dashed line is the 4.42% base rate',
          note: 'model_metrics.json. Labels give recall, lift and the number of orders reviewed. The dashed line is the 4.42% base rate. Precision at 5% is lower than at 10%.',
          description:
            'Bars of precision at 5%, 10% and 20% capacity: 7.7%, 8.7% and 9.2%. A dashed line marks the 4.42% base rate. Recall rises from 8.7% to 41.8%, and lift from 1.74× to 2.09×.',
        },
        stability: {
          title: 'Stability across time',
          subtitle: 'Rolling-origin average precision by cutoff, and monthly AUC on the holdout',
          note: 'model_metrics.json. Rolling origins train on labels matured three months earlier and score the next three months. Each cutoff shows its own window late rate (3.37%, 8.69%, and 12.89%) as the third bar rather than a single holdout reference. Monthly AUC is within the April–August holdout.',
          description:
            'Two tabs. Rolling origin: average precision by cutoff for logistic and boosting models, from about 0.056 to 0.184, paired with each window’s own base rate (0.034, 0.087, and 0.129) as a third bar. Test month: monthly ROC AUC for the holdout, from 0.60 in August to 0.79 in June.',
        },
        importance: {
          title: 'What the model is using',
          subtitle: 'Drop in average precision when one raw feature is shuffled',
          note: 'feature_importance.csv. Raw-feature shuffling keeps a category as one concept. The values are associational, not causal effects.',
          description:
            'Horizontal bars of permutation importance. promise_days leads at 0.026, customer_state follows at 0.017, seller_state at 0.003, and the remaining features are near zero.',
        },
      },
    },
    'voice-of-customer': {
      metaTitle: 'Customer Complaint Topic Modeling & Comparative Analysis — Anderson Tavares',
      metaDescription:
        '9,139 written 1–2 star complaints: late complaints are about the parcel (65.7%) and on-time complaints about the product (68.9%), with the selection stated first.',
      kicker: 'Project 03 · Customer Complaint Topic Modeling & Comparative Analysis',
      shortTitle: 'Complaint topics',
      title: 'Customer Complaint Topic Modeling & Comparative Analysis',
      deck:
        'A topic model over the Portuguese text customers wrote. Late and on-time customers are not having the same conversation: one is about the parcel, the other about the product.',
      heroStats: [
        { value: '9,139', label: 'usable complaints', note: '1–2 star reviews on delivered orders, at least two tokens after normalisation.' },
        { value: '29.7%', label: 'of complaints are late orders', note: 'Late orders are 6.8% of deliveries. The corpus is selected by outcome.' },
        { value: '65.7% vs 18.5%', label: 'delivery + non-receipt share', note: 'Late complaints against on-time complaints. Product topics go the other way.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the complaints say',
        implications: 'What I would do',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'Project 01 measured late delivery from the order side and found a large review-score gap: late orders average 2.27 stars against 4.29 on time. This project reads the other side: the Portuguese text customers actually wrote. The question is what they complain about, and whether that changes when the parcel arrives late.',
        'The short answer is that it changes almost completely. Late complaints are about the parcel. On-time complaints are about the product. That is a more useful result than a single sentiment score because the two failures have different owners.',
      ],
      why: [
        'A single “low satisfaction” queue hides two different operational problems. A late order that never arrived needs the delivery operation. An on-time order with the wrong colour needs catalogue, quality or packaging. Routing both to the same team because both scored one star wastes the signal in the text.',
        'The result also changes how review volume should be read. Late orders are 6.8% of deliveries but 29.7% of the complaint corpus, because late orders are both more likely to carry a written comment (57.57% against 39.07%) and much more likely to carry a low-star comment (42.04% against 7.22%). Review scores themselves are near-census; it is the written comment that is selected. A complaint count without its denominator is not a satisfaction metric.',
      ],
      data: [
        'There are 99,224 review rows, but most orders have no written comment, and the ones that do are selected by the outcome. Restricting to delivered orders and the latest review per order gives 96,476 deliveries.',
        'On-time orders: 89,941, with 35,138 comments (39.07%) and 6,490 low-star comments (7.22%). Late orders: 6,535, with 3,762 comments (57.57%) and 2,747 low-star comments (42.04%).',
        'The selection is the first finding, not a caveat at the end. A late order is 1.47 times as likely to receive a written review, and a low-star review is 5.8 times as likely. Late orders are 6.8% of deliveries but 29.7% of the complaints we can read. Every share below is a share of complaints, not of orders or customers.',
        'The corpus contains 9,237 low-star comments; 9,139 retain at least two tokens after normalisation, so 98 one-word verdicts such as “ruim” are dropped. A further 3,039 low-star reviews carry no written comment and never enter.',
        'The unit is one complaint: the latest 1–2 star review with a written comment for one delivered order, 9,139 in all.',
      ],
      method: {
        intro: [
          'The method is deliberately simple and fixed before looking at the outcome. The delivery label is joined after the topics are fitted, never used as an input.',
        ],
        steps: [
          'One review per delivered order: the latest by review_created_at, then review_id. Joining all 99,224 review rows directly would add 551 duplicate rows across 547 orders and inflate every denominator.',
          'Keep 1–2 star reviews with a comment. The star rating is the negative signal; the model is not asked to discover sentiment, only to describe what the complaint is about.',
          'Normalise conservatively: lowercase, fold accents so “nao” and “não” are the same token, remove links, digits and punctuation, and drop a manually curated Portuguese function-word list (no seller names). Negation stays, because “nao recebi” and “recebi” are different complaints.',
          'Fit LDA with six topics on unigrams and bigrams (min_df 20, max_df 0.5, random_state 0, max_iter 30). Assign each complaint to its highest-weight topic and label the topics from their top terms. A runtime check confirms every topic still contains its anchor term.',
          'Check stability rather than assuming it. Refit with seeds 1–4: mean adjusted Rand index 0.258 against seed 0, mean top-term Jaccard 0.413. The exact partition is not stable; the logistics/product contrast is. A stratified manual audit read 30 complaints, five per topic; its row-level sample was not saved, so those 30 judgments are not independently reproducible from the repository.',
        ],
      },
      findings: {
        intro: [
          'The comparison is compositional: each topic’s share of late complaints against its share of on-time complaints. The denominators are 2,711 late complaints and 6,428 on-time complaints, and differences are in percentage points with 95% two-proportion intervals.',
        ],
        bullets: [
          'Delivery problems are 39.8% of late complaints against 11.0% of on-time complaints (+28.8 pp, interval +26.8 to +30.8). Non-receipt is 25.9% against 7.5% (+18.4 pp). Delay is 16.2% against 12.6% (+3.6 pp) and is reported separately because it is mixed.',
          'Quality or “not as described” is 26.7% of on-time complaints against 5.6% of late ones (−21.1 pp). Incomplete orders are 22.8% against 4.2% (−18.6 pp), and wrong item, defect or return is 19.4% against 8.3% (−11.1 pp).',
          'Grouping the topics by hand makes the split starker. Delivery and non-receipt together are 65.7% of late complaints and 18.5% of on-time complaints. The three product topics are 18.1% against 68.9%. The grouping is an analyst’s summary, not a model output.',
          'All six topic differences have 95% intervals excluding zero and Benjamini–Hochberg q-values below 0.001. The direction does not depend on forcing each complaint into one topic: using the full distribution, delivery and non-receipt carry 58.9% of late weight against 22.8% of on-time weight; product topics carry 24.9% against 63.1%.',
          'The four-topic alternative does not overturn the headline. At k=4, the delivery/non-receipt topics hold 83.3% of late complaints and 29.3% of on-time complaints; product/order topics hold 16.7% and 70.7%. The same contrast with coarser boundaries.',
          'Six was the initial analysis choice, not a coherence optimum established in advance. A later seed-0 check ranks k=6 highest on UMass coherence (−2.677), but the seed-averaged score is highest at k=4 (−2.628 against −2.739). k=4 merges product and return complaints, so six is retained for granularity. That is a judgement about interpretation, not evidence that six is the true number of topics.',
          'The labels are readable but not reliable at the individual level. The manual audit found 20 of 30 clearly consistent, 5 partly consistent and 5 dominated by another theme. The delay topic was weakest: three of its five sampled complaints were mainly about product quality or wrong items. This is one analyst’s review, not independent coding, and the 30-case sample file was not committed (seed 20261107 is recorded but the case IDs cannot be reconstructed), so the audit counts are not independently reproducible. The committed topic artefacts predate the accent-folding/stopword cleanup and require a database-backed `tasks.py topics` refresh.',
          '22.7% of complaints have a largest topic weight below 0.5, 7.5% below 0.4, and 31.7% have a second topic at or above 0.3. Mean normalised entropy is 0.522. A late, damaged, incomplete order often has mass on more than one theme.',
        ],
        outro: [
          'The words are evidence of what each topic is about, not a causal explanation. “Correios” appears in the delivery-problem topic, but the dataset has no carrier identifier, so the topic cannot establish who caused a delay.',
        ],
      },
      implications: {
        intro: [
          'The operational implication is two queues, not one. Reducing lateness would remove the largest source of late complaints, but it would not touch the product and completeness complaints that dominate the on-time group.',
        ],
        items: [
          {
            title: 'Separate the queue by cause, not by star rating',
            body:
              'Route complaints from late orders to the delivery operation, and product complaints from on-time orders to catalogue, quality and packaging. The largest late gap is delivery; the largest on-time gap is product quality. One “low satisfaction” bucket hides both.',
          },
          {
            title: 'Report complaints per delivered order, within outcome',
            body:
              'The review rate itself changes with the outcome: 57.6% of late orders have a comment against 39.1% of on-time orders, and 42.0% have a low-star comment against 7.2%. A raw complaint count without that denominator is not a satisfaction KPI.',
          },
          {
            title: 'Code a sample by hand before operational use',
            body:
              'The six topics are a derived summary with subjective labels. Before operational use, run a formal human audit: draw a stratified sample across topics and outcomes, write an explicit codebook separating “delay”, “delivery problem” and “not received”, have at least two coders label blindly, and report inter-annotator agreement.',
          },
          {
            title: 'Keep the product queue funded',
            body:
              'Even a perfect delivery operation would leave the on-time complaints. 68.9% of the on-time complaint mix is product-related, and those orders met the promise. The two problems have different owners and different fixes.',
          },
        ],
      },
      limitations: [
        'No causal claim. A topic being more common among late complaints is an association between a delivery outcome and the subject of a complaint. The selected corpus makes even the association descriptive of complainers.',
        'No claim about all customers. Written comments are a strongly selected subset: 57.57% of late orders and 39.07% of on-time orders carry one, and low-star comments are selected further by outcome and by who chose to write. Nothing here estimates the complaint mix of the silent majority.',
        'No claim about positive experience. Only 1–2 star reviews are modelled. The analysis says what dissatisfied people complained about, not what satisfied people valued.',
        'Topics are a simplification: six topics, hard assignment, bag-of-words features, subjective labels and overlapping categories. The seed-stability check shows the exact partition is not stable even though the broad grouping is.',
        'A complaint about a late, damaged, incomplete order is forced into one topic. 22.7% have a largest weight below 0.5, and the mean normalised entropy is 0.522.',
        'Different values of k would produce a different but not necessarily wrong partition. k=4 preserves the headline contrast with coarser boundaries.',
        'One marketplace and one period: Olist, September 2016 to October 2018. The vocabulary and the delivery operation are specific to it.',
        'The label is the promise, not the carrier scan. is_late means the delivered timestamp is after the promised date. There is no carrier, route or warehouse, so “delivery problem” cannot be assigned to a responsible party.',
        'The manual audit is one analyst’s reading of 30 complaints, without a committed row-level sample file, so it supports the broad reading of the corpus but is not independently reproducible and cannot establish per-complaint accuracy.',
        'The study is largely exploratory. Decision 0008 fixes the corpus rules and joins the delivery label after the topics are fitted, but six topics was the initial choice, not an optimum set in advance, and claims were corrected in later commits. The adjusted p-values cover the six topics only.',
        'Methodological context: Hoyle et al. (2021, https://proceedings.neurips.cc/paper_files/paper/2021/hash/0f83556a305d789b1d71815e8ea4f4b0-Abstract.html) document why automated coherence metrics do not guarantee human-aligned topic evaluation, and Li and Hitt (2008, https://doi.org/10.1287/isre.1070.0154) examine selection effects in online reviews. Cited as background, not as validation of this corpus.',
      ],
      reproduction: {
        intro:
          'One script reads the built marts, fits the model and writes every table and figure. The model is deterministic given the pinned scikit-learn version, the seed and the fixed corpus.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py topics',
          'uv run pytest',
        ],
        note:
          'topics writes review_scope.json, topic_prevalence.csv, topic_groups.csv, topic_groups_k4.csv, topic_selection.csv and the figures. It fails if a library upgrade reorders the topic anchors instead of silently relabelling them.',
      },
      charts: {
        groups: {
          title: 'The complaint mix within each outcome',
          subtitle: 'Share of late and on-time complaints in three hand-grouped themes',
          note: 'topic_groups.csv. Delivery and non-receipt combine two topics; Product combines quality, incomplete order and wrong item/return. Delay is the mixed theme and is not counted as logistics.',
          description:
            'Grouped horizontal bars. Delivery and non-receipt are 65.7% of late complaints against 18.5% of on-time; product is 18.1% against 68.9%; mixed delay is 16.2% against 12.6%. Difference labels give percentage-point gaps and intervals.',
        },
        topics: {
          title: 'Each topic, late against on-time',
          subtitle: 'Share of complaints in each outcome; the line is the gap',
          note: 'topic_prevalence.csv. Intervals are 95% two-proportion intervals; all six differences exclude zero after Benjamini–Hochberg correction.',
          description:
            'Dumbbell chart for six topics. Delivery problem is 39.8% of late against 11.0% of on-time; not received 25.9% against 7.5%; delay 16.2% against 12.6%; quality 5.6% against 26.7%; incomplete 4.2% against 22.8%; wrong item 8.3% against 19.4%.',
        },
        coherence: {
          title: 'Why six topics',
          subtitle: 'UMass coherence by number of topics, seed 0 against the mean of seeds 0–2',
          note: 'topic_selection.csv. k=6 is highest at seed 0; the seed-averaged score is highest at k=4. Six was the initial choice and is retained for granularity, not because it is the coherence optimum.',
          description:
            'Line chart of coherence for k=4 to 10. The seed-0 line peaks at k=6 (−2.677); the seed-averaged line peaks at k=4 (−2.628). The differences are small relative to the spread across seeds.',
        },
        mixed: {
          title: 'Many complaints are mixed',
          subtitle: 'How much weight the largest topic carries',
          note: 'review_scope.json. A largest weight below 0.5 means no single theme dominates; mean normalized entropy is 0.522 on a 0–1 scale. Hard assignment is a simplification, and it is measurable.',
          description:
            'Stat bars: 22.7% of complaints have a largest topic weight below 0.5, 7.5% below 0.4, and 31.7% have a second topic at or above 0.3. Mean normalised entropy is 0.522 on a 0–1 scale.',
        },
      },
    },
    'route-or-period': {
      metaTitle: 'Is Late Delivery the Route or the Period? — Anderson Tavares',
      metaDescription:
        'Among the sellers observed in each split, the São Paulo–Rio gap is 21.36 points in a post hoc episode and 0.67 outside it (95% interval −0.38 to 1.82). Other destinations also worsened; this describes an episode, not a clean route-versus-period test.',
      kicker: 'Project 04 · Is Late Delivery the Route or the Period?',
      shortTitle: 'Route or period',
      title: 'Is Late Delivery the Route or the Period?',
      deck:
        'Projects 01 to 03 located late delivery on the São Paulo to Rio crossing. This study describes that gap within sellers and across a post hoc period split, while checking whether the episode also appears elsewhere.',
      heroStats: [
        { value: '+9.4 pp', label: 'same-seller gap, all quarters', note: 'São Paulo to Rio minus São Paulo to São Paulo, 182 sellers, 95% interval 7.9 to 11.0.' },
        { value: '+21.4 pp', label: 'inside 2017 Q4 to 2018 Q1', note: '69 sellers, interval 18.3 to 24.3. The window was chosen after reading the series.' },
        { value: '+0.7 pp', label: 'outside that window', note: '108 sellers, interval −0.4 to 1.8. The gap is indistinguishable from zero.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the data shows',
        implications: 'What I would do',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'The earlier studies say late delivery concentrates on São Paulo to Rio: 14.17% of deliveries late against 4.66% for São Paulo to São Paulo. That is a pooled number over 25 months and over every seller who ships on those lanes.',
        'Two different stories produce it. In one, the route is slow and stays slow. In the other, the sellers or the calendar differ. The question is which one the data support.',
      ],
      why: [
        'A fix that targets the wrong cause costs money and changes nothing. Renegotiating a carrier for a permanently slow route and absorbing a one-off disruption are different decisions.',
        'It also tests my own earlier conclusion. A claim I published should be allowed to fail.',
      ],
      data: [
        'The table is mart_seller_route_quarter: delivered and late orders per seller, destination state and purchase quarter, for orders fulfilled by a single seller. Orders with items from several sellers have no one seller to hold responsible and are excluded.',
        'The analysis uses sellers in São Paulo, who ship to both São Paulo and Rio. On these orders the pooled gap is 14.25% against 4.70%, close to the 14.17% and 4.66% of Project 01, which covers every order with a single seller state.',
        'Quarters are by purchase date. 2016 has too few orders to give a rate and is left out of the reference period.',
      ],
      method: {
        intro: [
          'Two comparisons, each removing one explanation.',
        ],
        steps: [
          'Within seller. For each São Paulo seller with at least 10 delivered orders to each state, take its Rio late rate minus its own São Paulo late rate. Average the gaps, one per seller.',
          'The interval is a percentile bootstrap that resamples at the seller level (2,000 draws), because orders from one seller are not independent. Sellers qualify separately inside and outside the window, so any seller without at least 10 deliveries to each state in a given split is dropped from that split.',
          'Within period. Repeat the within-seller gap for orders bought inside 2017 Q4 to 2018 Q1 and for the rest, and compare each destination with itself across the two.',
          'The window was chosen after reading the quarterly series, so the split is descriptive and is labelled that way throughout.',
        ],
      },
      findings: {
        intro: [
          'Across all quarters, the same sellers are 9.4 points later on Rio than on São Paulo. The within-seller comparison removes stable seller mix, but not seller-by-time changes or other time-varying confounders.',
        ],
        bullets: [
          'The gap is not spread evenly. Inside 2017 Q4 to 2018 Q1 it is 21.4 points. Outside it is 0.7 points, with an interval from −0.4 to 1.8.',
          'Outside the window, São Paulo to Rio is 4.3% late and São Paulo to São Paulo is 4.0%; the estimated gap is small and its interval includes zero. This does not establish that the route has no persistent effect.',
          'Inside the window the São Paulo to Rio late share was 25.0% in 2017 Q4 and 31.7% in 2018 Q1, then 5.3% in 2018 Q2.',
        ],
        outro: [
          'Other destinations also worsened in the episode: Minas Gerais 9.1% against 2.7%, Rio Grande do Sul 13.0% against 2.7%, Santa Catarina 16.2% against 4.7%, Bahia 18.5% against 9.4%, and Paraná 8.4% against 1.9%. Rio was the worst at 28.5% against 4.3%, so the episode was broader than one corridor.',
        ],
      },
      implications: {
        intro: [
          'The data show excess concentration on the corridor during a broader episode, with Rio the worst case. They do not identify what happened or separate route, period and seller-by-time effects.',
        ],
        items: [
          {
            title: 'Do not infer a permanent lane effect from this split',
            body: 'Outside the selected window the estimated gap is small and its interval includes zero, but this is not evidence that a permanent route effect is absent.',
          },
          {
            title: 'Look at what changed in those two quarters',
            body: 'Peak-season volume, a carrier disruption or a regional event would each fit. Telling them apart needs parcel volumes, carrier identity and an incident log, none of which this dataset carries.',
          },
          {
            title: 'Monitor by lane and by quarter',
            body: 'A pooled late rate hid an episode for 25 months. A rate per lane per quarter would have shown it as it happened.',
          },
        ],
      },
      limitations: [
        'The episode window was chosen after reading the data, so the in-window and out-of-window split is descriptive, not a test of a hypothesis fixed beforehand.',
        'Only orders from a single seller are counted, and a seller needs at least 10 delivered orders to each state. 69 sellers qualify inside the window and 108 outside, out of 182 overall; sellers that do not appear in both splits are dropped from the comparison across periods, so the split is not a paired panel of a fixed seller set.',
        'The within-seller comparison removes time-invariant seller differences but not seller-by-period changes, product mix, price, shipping cost or promised delivery time. Other destinations also rise in the episode.',
        'The data carry no carrier, no parcel volume and no event log. They locate the episode and cannot explain it.',
        'The comparison is São Paulo sellers shipping to Rio and to São Paulo. It says nothing about other origins.',
        'The result is an exploratory description of a post hoc episode and corridor, not a pure route-versus-period decomposition or evidence that seller variation is absent. Attributing a cause or external event to those two quarters requires an independent source and a separate research design.',
      ],
      reproduction: {
        intro:
          'One script reads the tested mart and writes a small report with every number on this page. It is deterministic given the seed.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py route',
          'uv run pytest',
        ],
        note:
          'route writes projects/04-route-or-period/reports/route_vs_period.json. Only aggregates are written; no order or seller identifiers leave the database.',
      },
      charts: {
        quarterly: {
          title: 'São Paulo to Rio was late in two quarters, not in the rest',
          subtitle: 'Share of delivered orders that arrived late, by purchase quarter, for São Paulo sellers',
          note: 'mart_seller_route_quarter. 2016 is omitted because it has too few orders. The shaded band is the episode, chosen after reading the series.',
          description:
            'Line chart by purchase quarter from 2017 Q1 to 2018 Q3. São Paulo to Rio runs between 3.3% and 5.3% in every quarter except 2017 Q4 at 25.0% and 2018 Q1 at 31.7%. São Paulo to São Paulo stays between 2.3% and 7.6%.',
        },
        gap: {
          title: 'The within-seller gap is largest inside the episode',
          subtitle: 'Per-seller late-rate gap, São Paulo to Rio minus São Paulo to São Paulo, with a 95% interval',
          note: 'Bootstrap over sellers, 2,000 draws. Each seller counts once. The episode split is post hoc.',
          description:
            'Dot and whisker chart. All quarters: plus 9.4 points, interval 7.9 to 11.0. Inside the episode: plus 21.4, interval 18.3 to 24.3. Outside the episode: plus 0.7, interval minus 0.4 to 1.8.',
        },
        destinations: {
          title: 'Other destinations were late in the same quarters, Rio most',
          subtitle: 'Late share inside the episode against the other quarters, São Paulo sellers',
          note: 'mart_seller_route_quarter. Reference quarters start in 2017 Q1.',
          description:
            'Grouped bar chart for seven destinations. Rio rises from 4.3% to 28.5%, Bahia from 9.4% to 18.5%, Santa Catarina from 4.7% to 16.2%, Rio Grande do Sul from 2.7% to 13.0%, Minas Gerais from 2.7% to 9.1%, Paraná from 1.9% to 8.4% and São Paulo from 4.0% to 5.9%.',
        },
      },
    },
    'focus-vs-naive': {
      metaTitle: 'Does the Focus Survey Beat a Naive Rule? — Anderson Tavares',
      metaDescription:
        'A pre-specified scorecard of the Focus survey median compiled by the Banco Central do Brasil against two naive benchmarks, 2002 to 2025. Focus has the lower error, but no headline test cell survives the Holm correction; one pre-specified sensitivity crosses at 0.049.',
      kicker: 'Project 05 · Does the Focus Survey Beat a Naive Rule?',
      shortTitle: 'Focus vs naive',
      title: 'Does the Focus Survey Beat a Naive Rule?',
      deck:
        'The Banco Central do Brasil publishes the Focus survey, a median of market analysts’ forecasts for annual inflation. This study scores that median, year by year, against two rules that need no survey. The scoring rules were fixed in the repository before any error was computed.',
      heroStats: [
        { value: '24', label: 'calendar years scored', note: 'IPCA from 2002 to 2025, compounded from the monthly series. 2000 and 2001 are a sensitivity.' },
        { value: '4', label: 'origins a year', note: 'The Focus median at the first survey on or after 15 January, April, July and October.' },
        { value: '8 cells', label: 'tests, Holm at 0.05', note: 'Diebold-Mariano with a small-sample correction, per origin and benchmark: 8 cells but 7 distinct tests, because the two January benchmarks coincide. None rejects in the headline; one sensitivity crosses at 0.049.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the data shows',
        implications: 'What the answer would mean',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'Does the Focus survey median for calendar-year inflation predict better than a rule that needs no survey?',
        'The two rules are the last published 12-month IPCA and the previous calendar year’s IPCA. Each uses only information that was public on the forecast date.',
      ],
      why: [
        'A survey that cannot beat a naive rule adds cost without adding accuracy. One that does beats it on the same information, which is a claim that can be checked.',
        'It is also the first study here that tests a published forecast rather than customer outcomes. The answer may well be no difference, and this page is written so that answer counts.',
      ],
      data: [
        'Target: calendar-year IPCA, compounded from the monthly series (Banco Central SGS 433), for 2002 to 2025. That is 24 annual targets — the effective unit of information. Neighbouring survey dates for the same year are near-duplicates and would inflate the sample without adding independent targets.',
        'Forecast: the Focus survey median compiled by the Banco Central for IPCA in each target year, at four fixed quarterly origins: the first survey date on or after 15 January, April, July and October. Choosing one date per quarter captures how the information set evolves over the year (12, 9, 6 and 3 months left).',
        'Benchmarks: two zero-survey baselines using only public IBGE releases before the origin — the last 12-month IPCA (tracks recent momentum) and the previous calendar year’s IPCA (simple persistence). Together with four origins they form the pre-specified eight-cell family (4 × 2); the two January cells are identical by construction, so the family contains seven distinct tests, not eight independent ones.',
        'The headline starts in 2002. The survey panel was new before then, and the 2002 start comes from an earlier exploratory note; the report says so rather than presenting it as fixed in advance. For institutional and forecasting context on the Focus survey (not as proof of our result), see Gaglianone et al. (2017, https://www.bcb.gov.br/pec/wps/ingl/wps436.pdf).',
      ],
      method: {
        intro: [
          'Every rule below was written into the repository before any error was computed — an internal pre-specification recorded in git, not an external registry entry. The full specification is decision 0010.',
        ],
        steps: [
          'Metrics per origin: RMSE, MAE, relative RMSE (Focus divided by the benchmark) and mean error (forecast minus realised).',
          'Test: Diebold-Mariano (1995, https://users.ssc.wisc.edu/~behansen/718/DieboldMariano1995.pdf) on squared-error differentials d_t = e_Focus² − e_bench², with the Harvey-Leybourne-Newbold (1997, https://doi.org/10.1016/S0169-2070(96)00719-4) small-sample correction. The test assumes a stationary loss differential. Even though annual targets are non-overlapping (h = 1), persistent inflation shocks can induce serial correlation, so variance uses a Bartlett-weighted HAC estimator with floor(n^(1/3)) = 2 lags at n = 24. One test per origin and benchmark: eight cells in all; because the two January benchmarks coincide, seven are distinct. Holm is applied to the pre-specified eight-cell family.',
          'Decision rule: Focus is better only if its relative RMSE is below 1 and the Holm-corrected test (pre-specified family of eight cells, level 0.05) rejects. Otherwise the report says no evidence of a difference. It says Focus is worse only if that direction is the significant one.',
          'Sensitivities fixed in advance: without 2015 and 2021, the two large inflation shocks; 2000 to 2025; baseCalculo = 1; and release dates approximated for every year.',
        ],
      },
      findings: {
        intro: [
          'Focus has the lower RMSE at every origin against both benchmarks. The relative RMSE runs from 0.96 at the January origin to 0.48 in October against the previous year’s IPCA. The error gap widens as the year goes on, which is what one expects when later surveys know more.',
          'None of the eight headline cells rejects after the Holm correction (seven distinct tests; the two January rows coincide). The strongest is October against the previous year: raw p of 0.010, Holm-corrected 0.083. By the rule fixed in advance, the headline verdict is no evidence of a difference.',
        ],
        bullets: [
          'The effective sample is 24 annual targets, with possible serial dependence across inflation cycles. That gives low statistical power, so effect magnitude and uncertainty matter more than p-values alone: a large point gain (relative RMSE 0.48 to 0.96) can still fail to separate cleanly from chance.',
          'Without 2015 and 2021, the two large inflation shocks, one of the eight cells in that pre-specified sensitivity crosses the line: October against the previous year, Holm 0.049. It is reported as a sensitivity, not as the headline; it was chosen by the rule, not after the fact, but it is one of 40 cells across the headline and the four sensitivities.',
          'At the January origin the two benchmarks are the same number by construction: the last published 12-month IPCA is December’s, which is the previous calendar year. The two January rows are therefore identical.',
          'Focus is biased low at every origin in the headline: the mean error runs from -0.46 to -0.85 percentage points. That is a descriptive fact, not a test, and a few years drive it: 2002, 2015 and 2021 are large under-forecasts.',
        ],
        outro: [
          'In short: Focus is closer, and the data cannot yet separate that from chance at this sample size.',
        ],
      },
      implications: {
        intro: [
          'What each answer licenses was decided before the answer existed, so the reading is not chosen afterwards.',
        ],
        items: [
          {
            title: 'If Focus is not better',
            body: 'The survey adds no measurable accuracy over a naive rule for these horizons. That is a statement about forecast accuracy only.',
          },
          {
            title: 'If Focus is better',
            body: 'The gain is in the calendar-year forecast against these two benchmarks. It does not show the forecast is unbiased, rational or efficient.',
          },
          {
            title: 'Either way',
            body: 'Focus is not independent of policy. Its expectations feed the central bank’s decisions, so beating a naive rule says nothing about whether those decisions were right.',
          },
        ],
      },
      limitations: [
        'Low power and serial dependence. There are 24 annual targets and four origins, giving eight test cells (seven distinct, because the two January benchmarks coincide) with a Holm correction. Persistent inflation shocks can correlate consecutive years, so the HAC variance (2 lags) is conservative insurance rather than a cure for a short series. A no-difference result is a likely and legitimate outcome, and it is published as one.',
        'The 2002 start is inherited from an exploratory note, not from a hypothesis fixed in advance. The headline says so, and 2000 to 2025 is reported as a sensitivity.',
        'The headline uses baseCalculo = 0. The service does not document what this field means, so that choice is not verified. baseCalculo = 1 is reported next to it.',
        'Release dates before 2017 are approximated as the tenth of the following month. A mistake there can move a benchmark by at most one observation. The fourth pre-specified sensitivity, approximating release dates for every year, reports the same eight cells beside the other sensitivities.',
        'Focus is not independent of policy. Its expectations feed the central bank’s decisions, so beating a naive rule says nothing about rationality or efficiency.',
        'Holm is conservative with few observations, which makes a real difference harder to declare.',
        'Out of scope for this release: monthly targets, and the Selic and exchange-rate expectations.',
      ],
      reproduction: {
        intro:
          'Load the Banco Central data, build the mart, export it in the input contract of the scoring script and run it.',
        commands: [
          'uv run python tasks.py focus',
          'uv run python tasks.py dbt-build',
          'uv run python projects/05-focus-vs-naive/scripts/export_input.py focus_input.json',
          'uv run python projects/05-focus-vs-naive/scripts/score.py focus_input.json',
          'uv run python tasks.py web-export',
        ],
        note:
          'export_input.py reads the tested mart into the input contract; the columns are documented in the focus_score module. The scorecard is committed at projects/05-focus-vs-naive/reports/focus_scorecard.json. The Banco Central data is open (ODbL) and is not committed.',
      },
      charts: {
        scorecard: {
          title: 'Focus against two naive benchmarks, by origin',
          subtitle:
            'Root mean squared error in percentage points, and relative RMSE. Below 1 means Focus was more accurate than the benchmark.',
          note: 'Headline: 24 targets, 2002 to 2025, baseCalculo 0. The verdict is Holm-corrected across the eight pre-specified cells (seven distinct tests; the two January rows coincide) and the p-value shown is the corrected one.',
          description:
            'Table with one row per origin: Focus RMSE, the two benchmark RMSEs, relative RMSE against each benchmark, and the Holm-corrected verdict with its p-value. Relative RMSE is below 1 in every row, and every verdict is no evidence of a difference.',
        },
        sensitivities: {
          title: 'Sensitivities fixed in advance',
          subtitle: 'The same eight-cell family under four alternative choices. They sit next to the headline and do not replace it.',
          note: 'One of the 32 cells across the four scenarios crosses the Holm line (without 2015–2021, October vs previous year, Holm 0.049); no headline cell does.',
          description:
            'Table with one row per scenario: number of targets, range of relative RMSE, number of the eight cells where Focus is better, and the lowest Holm p-value with its origin and benchmark.',
        },
        errors: {
          title: 'Forecast error by target year, one panel per origin',
          subtitle: 'Forecast minus realised IPCA in percentage points. A point above zero is an over-forecast.',
          note: 'Headline sample, baseCalculo 0. Zero is the reference line.',
          description:
            'Four small bar charts of forecast error by target year from 2002 to 2025, one per origin, on the same scale with a zero reference line. The largest misses are the under-forecasts of 2002, 2015 and 2021, mostly at the January origin.',
        },
      },
    },
    'cvm-leverage': {
      metaTitle: 'Did Leverage Predict a Fall in Interest Coverage? — Anderson Tavares',
      metaDescription:
        'A pre-specified test on CVM filings of 235 non-financial listed companies. Between 2020 and 2025 the median change in interest coverage points the other way at the highly leveraged ones, but the 95% interval includes zero and the data show no evidence of a difference.',
      kicker: 'Project 06 · Did Leverage Predict a Fall in Interest Coverage?',
      shortTitle: 'Leverage and coverage',
      title: 'Did Leverage Predict a Fall in Interest Coverage?',
      deck:
        'Listed Brazilian companies file annual statements with the securities regulator, the CVM. This study asks whether interest coverage fell more between fiscal 2020 and 2025 at companies that were highly leveraged in 2020. The groups, the test and the decision rule were fixed before any coverage figure was computed.',
      heroStats: [
        { value: '235', label: 'companies in the panel', note: 'Non-financial, with a consolidated filing in 2020 and 2025 and coverage defined in both. 139 of 374 leave the panel: 127 lack a filing in one year and 12 have filings in both without coverage defined in both; the attrition table shows all four stages by baseline leverage group.' },
        { value: '+0.44', label: 'high minus low, median change', note: 'The high-leverage group’s median change points the other way, the opposite of the hypothesis. 95% bootstrap interval -0.63 to 1.46 includes zero.' },
        { value: '0.106', label: 'permutation p', note: 'Above 0.05 and the interval includes zero: by the rule fixed in advance, no evidence of a difference.' },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the data shows',
        implications: 'What the answer would mean',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'Among non-financial listed companies, did interest coverage fall more between fiscal 2020 and fiscal 2025 at companies that were highly leveraged in 2020 than at lightly leveraged ones?',
        'Interest coverage is EBIT divided by financial expenses. Leverage is gross debt divided by total assets, measured in 2020. High is the top tercile of leverage and low is the bottom tercile.',
      ],
      why: [
        'Interest rates rose across this period, so the expectation is that debt service weighed more on the companies carrying the most debt. That is a claim the filings can check.',
        'The answer may well be no difference, and this page is written so that answer counts. It is the second study here on Brazilian economic data and the first on company filings.',
      ],
      data: [
        'Source: the annual financial statements (DFP) and the company registry that the CVM publishes as open data (ODbL, https://dados.cvm.gov.br/dataset/cia_aberta-doc-dfp). The files are downloaded on demand and are not committed to this repository.',
        'Population: non-financial companies with a consolidated filing in fiscal 2020 and fiscal 2025. Banks, insurers, brokerages and other financial intermediaries are excluded, and so is every holding company, using the sector in the registry.',
        'Measures: EBIT is DFP account 3.05 (operating income before financial result and taxes) and financial expenses are the negative of account 3.06.02. Account 3.06.02 is broader than pure interest expense — it can include FX, derivatives, fees and monetary adjustments — so this ratio is an accounting proxy, not pure debt-service coverage. For context on interest coverage ratios in a different population (U.S. non-financial firms, not as evidence for Brazil), see Federal Reserve (2020, https://www.federalreserve.gov/econres/notes/feds-notes/interest-coverage-ratios-assessing-vulnerabilities-in-nonfinancial-corporate-credit-20201203.html). Only the highest version of a restated filing is used.',
        'Attrition: 374 non-financial companies have a filing, 247 have one in both years, and 235 also have coverage defined in both. 139 of 374 leave the panel: 127 lack a filing in one of the two years and 12 have filings in both but no coverage defined in both. By baseline leverage group, the 374 split into 107 low, 94 middle, 96 high and 77 with no defined baseline leverage; the four attrition stages for each group are in the chart below. That is a survivorship limit.',
      ],
      method: {
        intro: [
          'Every rule below was written down before any coverage figure was computed. The full specification is decision 0011 in the repository.',
        ],
        steps: [
          'Outcome: the change in coverage per company, fiscal 2025 minus fiscal 2020. The test statistic is the difference in the median change, high group minus low group. Medians are used because coverage is skewed and can be negative.',
          'Decision rule: the high group deteriorated more only if its median change is lower, the 95% bootstrap interval of the difference (2000 draws, seed 11) excludes zero, and the permutation p-value (5000 draws, seed 11) is below 0.05. Otherwise the report says no evidence of a difference.',
          'Placebo: the same test on a split unrelated to leverage, company name A–M against N–Z. The placebo covers 234 of the 235 panel companies (160 A–M against 74 N–Z); 2W ECOBANK S.A. is excluded because its name starts with a digit, not an A–Z letter. If the placebo also rejected, the result would not be reported as meaningful.',
          'Sensitivities fixed in advance: quartiles instead of terciles, end year 2023 instead of 2025, individual instead of consolidated statements, and a version stratified on baseline coverage.',
        ],
      },
      findings: {
        intro: [
          'In the headline, the median change in coverage was -0.09 in the high-leverage group (78 companies) and -0.53 in the low-leverage group (79). The difference, high minus low, is +0.44, pointing the opposite way from the hypothesis; the interval below includes zero, so the verdict is no evidence of a difference.',
          'The 95% bootstrap interval runs from -0.63 to 1.46 and the permutation p-value is 0.106. By the rule fixed in advance, the verdict is no evidence of a difference. The placebo, company name A–M (160) against N–Z (74), is not significant either (p 0.196); the one excluded company, 2W ECOBANK S.A., has a name beginning with a digit.',
        ],
        bullets: [
          'The signs are mixed across specifications. Three of the five differences are positive (headline +0.44, quartiles +0.81, end year 2023 +0.27) and two are negative (individual statements -0.03, stratified on baseline coverage -0.37). No specification supports the hypothesis, and none contradicts it with confidence.',
          'With quartiles the permutation p-value is 0.018, but the interval, -0.77 to 1.79, includes zero. The rule needs both, so the verdict stays no evidence of a difference. It is one of five tests and is reported as such.',
          'With individual statements the panel grows to 363 companies and the difference is -0.03 (p 0.948). Stratifying on baseline coverage gives -0.37 (interval -1.61 to 0.62, p 0.516), using four strata; its reported group medians are weighted within-stratum medians so their difference reconciles with the stratified estimate. The placebo group sizes are 160 A–M and 74 N–Z (234 of 235; 2W ECOBANK S.A. excluded for a digit-initial name).',
          'The sample is small and the ratio is noisy. The intervals are wide enough to hold both a clear difference in either direction and none at all.',
        ],
        outro: [
          'In short: the data do not show that leverage predicted a larger fall in coverage, and the point estimate leans the other way. They cannot rule out a real effect of either sign.',
        ],
      },
      implications: {
        intro: [
          'What each answer licenses was decided before the answer existed, so the reading is not chosen afterwards.',
        ],
        items: [
          {
            title: 'If the high group had fallen more',
            body: 'It would have been an association between 2020 leverage and the change in coverage, not a measured effect of interest rates.',
          },
          {
            title: 'As it turned out',
            body: 'No evidence of a difference. The study does not show that leverage was harmless, and it does not show that it was protective. The positive point estimate is not a finding.',
          },
          {
            title: 'Either way',
            body: 'Two endpoints (2020 and 2025) are a descriptive comparison, not causal identification of a Selic-cycle effect. Identifying a rate-cycle effect would require a firm-year panel, a comparable financing-cost measure, and pre-cycle exposure, while addressing sector exclusions and annual attrition.',
          },
        ],
      },
      limitations: [
        'Survivorship. 139 of 374 non-financial companies with a filing leave the panel: 127 lack a filing in one of the two years and 12 have filings in both but no coverage defined in both. Companies that were delisted, restructured or stopped filing are not in the panel. If missingness differs with leverage, the surviving panel can be biased in either direction; the attrition counts show its size and cannot repair it.',
        'Descriptive endpoint comparison, not a rate-cycle causal design. Fiscal 2020 is itself a shock year, so a change from 2020 to 2025 mixes recovery from 2020 with everything else in between. Causal identification of a Selic-cycle effect would require a firm-year panel, a comparable financing-cost measure, and pre-cycle exposure, plus handling sector exclusions and annual attrition.',
        'Not causal. Leverage correlates with sector and asset type, and a company with low coverage in 2020 has more room to move.',
        'The sector exclusion was done by hand from the registry. It uses the current sector, not the sector at the time, and it also covers every sector that begins with Emp. Adm. Part. Companies with no sector in the registry are not in the panel.',
        'Coverage is a crude accounting proxy. DFP account 3.06.02 captures total financial expenses rather than pure interest expense, is heavily skewed, can be negative, and varies with classification choices.',
        'Two observations per company, not a path. The years 2020 and 2025 were chosen by me before the numbers were computed, not by the data.',
        'Group sizes are 78 and 79 companies. The 78 middle-tercile companies are reported but not used in the test.',
      ],
      reproduction: {
        intro:
          'Download and load the CVM data, build the mart, export the company-year table and run the analysis.',
        commands: [
          'uv run python tasks.py cvm',
          'uv run python tasks.py dbt-build',
          'uv run python projects/06-cvm-leverage/scripts/analyse.py INPUT.csv',
          'uv run python tasks.py web-export',
        ],
        note:
          'The input columns are documented in the cvm_leverage.estimate module. The report is committed at projects/06-cvm-leverage/reports/cvm_leverage.json. The CVM data is open (ODbL), requires attribution, and is not committed.',
      },
      charts: {
        results: {
          title: 'Change in interest coverage, high against low leverage',
          subtitle: 'Median change in coverage per company, fiscal 2025 minus fiscal 2020, in the headline groups.',
          note: 'Terciles of fiscal-2020 leverage within the 235-company panel. The difference interval is a 95% percentile bootstrap and the p-value is a two-sided permutation test.',
          description:
            'Table with one row per group. The high-leverage group has 78 companies and a median change of -0.09. The low-leverage group has 79 companies and a median change of -0.53. The difference, high minus low, is +0.44, with an interval from -0.63 to 1.46 and a p-value of 0.106. The middle tercile, 78 companies, is not used in the test.',
        },
        differences: {
          title: 'The difference, high minus low, in each specification',
          subtitle: 'Median change in coverage, with its 95% interval. The line at zero is no difference; right of it the high group fell less.',
          note: 'The headline and four sensitivities fixed in advance, and the placebo. Intervals are percentile bootstrap. No specification has an interval that excludes zero.',
          description:
            'Dot and interval chart with one row per specification and a zero line. The headline difference is +0.44, quartiles +0.81, end year 2023 +0.27, individual statements -0.03, stratified on baseline coverage -0.37, and the placebo +0.30. Every interval includes zero.',
        },
        sensitivities: {
          title: 'Sensitivities and placebo',
          subtitle: 'Fixed in decision 0011 before any coverage figure was computed. They sit next to the headline and do not replace it.',
          note: 'Quartiles have p 0.018, but the interval includes zero, so the rule gives no evidence of a difference. The placebo row shows the A–M and N–Z group sizes (160 and 74, 234 of 235 companies; 2W ECOBANK S.A. is excluded because its name starts with a digit). The headline table below also reports attrition by baseline leverage group across all four stages.',
          description:
            'Table with one row per scenario: the number of companies, the difference high minus low, its 95% interval, the permutation p-value and the verdict. Every verdict is no evidence of a difference, and the placebo is not significant. A separate table shows attrition by baseline leverage group across all four stages.',
        },
      },
    },
    'pipeline-reliability': {
      metaTitle: 'Pipeline Reliability & Reproducibility — Anderson Tavares',
      metaDescription:
        'A pre-specified CI case study on ubuntu-24.04 with caches disabled: 10/10 verification-pipeline rebuilds on the synthetic fixture (median 31.1 s, 1 SHA-256) and 15/15 controlled fault detections and recoveries across three synthetic-fixture scenarios.',
      kicker: 'Project 07 · Pipeline Reliability & Reproducibility',
      shortTitle: 'Pipeline reliability',
      title: 'Pipeline Reliability & Reproducibility',
      deck:
        'A pre-specified descriptive case study of this repository’s own verification pipeline on fresh GitHub-hosted ubuntu-24.04 runners. Ten verification-pipeline rebuilds on the synthetic fixture and fifteen controlled fault drills on synthetic fixtures — with wide exact intervals and every limitation stated up front.',
      heroStats: [
        {
          value: '10/10',
          label: 'verification-pipeline rebuilds on synthetic fixture',
          note: 'Exact Clopper–Pearson 95% CI: 69.2%–100%. All 10 trials matched 1 unique SHA-256 fingerprint (9ee0c0353787...).',
        },
        {
          value: '31.1 s',
          label: 'median rebuild wall time',
          note: '31.07 s median, IQR 12.9 s (28.3–41.2 s), range 27.5–43.8 s with caches disabled.',
        },
        {
          value: '15/15',
          label: 'fault drills detected & recovered',
          note: '5/5 in each of S1, S2 and S3 (exact 95% CI: 47.8%–100% per scenario). Ceiling effect on deterministic drills.',
        },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the trials show',
        implications: 'What this supports',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'RQ1 — Reproducibility: On a fresh ubuntu-24.04 runner at one pinned commit with caches disabled, does a verification-pipeline rebuild on the synthetic fixture complete successfully, what is the distribution of its rebuild time, and do repeated trials produce the exact same deterministic artifact fingerprint?',
        'RQ2 — Reliability: Under three controlled, pre-specified faults injected into the repository’s existing verification loops, how often and how quickly does the system detect each fault and recover to a verified good state?',
      ],
      why: [
        'Every study in this repository claims to be reproducible from committed SQL and scripts. Measuring that claim directly — instead of assuming CI passing once means the pipeline is deterministic — tests the operational contract behind the portfolio.',
        'The study is descriptive, pre-specified and non-causal. It tests the guards already documented in docs/architecture.md on synthetic fixtures and reports exact intervals, raw observations and protocol deviations rather than production-style claims.',
      ],
      data: [
        'Object of study: this repository’s own verification pipeline running on GitHub-hosted ubuntu-24.04 runners against a postgres:18 service container, using synthetic fixtures only (no real Olist or CVM data and no external API calls). The committed run recorded `psql` client 16.16 in its old `postgres` field; the service container was postgres:18. The harness now records `select version()` from the server, the image tag/id, and CPU/RAM separately; the committed matrix predates those fields and was not re-run. The committed matrix was also obtained under the stricter invalidity rule (any scenario exception invalidated a trial); the tightened harness invalidates only preparation failures and treats post-injection exceptions as valid outcomes.',
        'Sample: 25 independent fresh-runner jobs in GitHub Actions run #52748210516 at pinned commit c75d0bb (2026-12-30 UTC) — 10 verification-pipeline rebuild trials on the synthetic fixture for RQ1 and 5 fresh-runner trials for each of 3 fault scenarios (15 trials) for RQ2.',
        'Unit of analysis: one fresh runner job (one trial). Stages inside a trial are not independent observations. Runner queue, provisioning, checkout and post-job cleanup are excluded from rebuild_seconds.',
        'Prior exposure: before ADR 0016 was written, historical GitHub Actions run durations were inspected on 2026-12-30 to check feasibility. Those historical durations are context, not study data; the protocol was not blinded to them.',
      ],
      method: {
        intro: [
          'The protocol, sample sizes, stage boundaries and fault definitions were committed in ADR 0016 before measurement — an internal pre-specification recorded in git. No null-hypothesis significance tests or p-values are reported.',
        ],
        steps: [
          'RQ1 fixed 7-stage pipeline (caches disabled): deps_install (uv sync --locked and npm ci), lint (ruff check and format --check), pytest, offline_contract (export_data.py --check --offline), dbt_ci (synthetic-fixture dbt build against postgres:18), backup_verify (db-backup-verify --via-docker), and fingerprint (canonical SHA-256 over sorted analytics_marts tables and web/src/data/*.json).',
          'RQ2 controlled fault drills: S1 truncates the custom-format pg_dump file by 50% after checksum recording and before restore verification; S2 injects review_score=9 into a temporary copy of the CI fixture; S3 backdates the Focus staging fixture survey_date to 21 days old (past the 14-day freshness SLO).',
          'Timing boundaries: detection_seconds runs from fault activation completion to the failing verification command exiting non-zero; recovery_seconds runs from detection to the recovery command returning exit 0. Fixture setup and fault preparation are excluded.',
          'Statistics: exact Clopper–Pearson 95% confidence intervals for binomial proportions (out of 10 in RQ1, out of 5 per scenario in RQ2), plus median, IQR, minimum, maximum and all 25 raw trial observations committed in reliability_summary.json.',
        ],
      },
      findings: {
        intro: [
          'In run #52748210516 (commit c75d0bb, 2026-12-30 UTC), all 10 verification-pipeline rebuilds on the synthetic fixture succeeded (10/10, exact Clopper–Pearson 95% CI: 69.2%–100%) and produced 1 unique SHA-256 artifact fingerprint (9ee0c0353787...) across all 10 runs.',
        ],
        bullets: [
          'RQ1 rebuild wall time across 10 trials: median 31.1 s (31.07 s), IQR 12.9 s (28.3–41.2 s), range 27.5–43.8 s. Four trials ran slightly above 41 s and six ran between 27.5 s and 31.7 s. The recorded OS strings include azure and aws kernels; the study reports the spread descriptively and does not attribute timings to kernel or host type.',
          'RQ1 stage medians: dbt_ci 12.85 s, pytest 9.59 s, deps_install 6.48 s, backup_verify 2.06 s, offline_contract 0.50 s, fingerprint 0.29 s, and lint 0.10 s. Together, dbt_ci and pytest account for over 70% of the median rebuild time.',
          'S1 — Backup/restore integrity (50% truncated dump): detected 5/5 (95% CI: 47.8%–100%), median 0.36 s (range 0.21–0.40 s); recovered 5/5 (95% CI: 47.8%–100%), median 0.74 s (range 0.64–0.97 s).',
          'S2 — Synthetic-fixture schema/contract break (review_score=9): detected 5/5 (95% CI: 47.8%–100%), median 11.63 s (range 8.42–12.55 s); recovered 5/5 (95% CI: 47.8%–100%), median 10.16 s (range 9.05–13.48 s). Detection and recovery both require running dbt_ci.',
          'S3 — Freshness SLO breach (21-day stale Focus survey_date > 14d): detected 5/5 (95% CI: 47.8%–100%), median 0.33 s (range 0.26–0.33 s); recovered 5/5 (95% CI: 47.8%–100%), median 0.33 s (range 0.25–0.33 s).',
          'Protocol deviation recorded: the initial run (#52747211762) had 5 invalid S1 trials because Docker wrote dump.pg as root during fault preparation, preventing truncation by the runner user. PR #91 fixed container ownership (--user uid:gid), and the entire 25-trial study was re-run cleanly on commit c75d0bb (#52748210516).',
        ],
        outro: [
          'The 100% rebuild and 100% fault-detection rates are ceiling effects on deterministic verification drills with small samples, not evidence of zero operational risk. Even at 10/10 and 5/5, the exact 95% lower bounds are 69.2% and 47.8%.',
        ],
      },
      implications: {
        intro: [
          'The results document what the repository’s verification loops currently catch and where the rebuild time goes, without claiming production-grade reliability.',
        ],
        items: [
          {
            title: 'Deterministic outputs are verified, not assumed',
            body: 'All 10 verification-pipeline rebuilds on the synthetic fixture produced the identical SHA-256 fingerprint over sorted mart tables and JSON exports. Any non-deterministic ordering or environment drift would break that check.',
          },
          {
            title: 'Fast guards catch integrity and freshness faults in under a second',
            body: 'S1 checksum/restore verification (0.36 s median) and S3 freshness SLO checks (0.33 s median) fail fast, while S2 schema breaks wait on a full dbt_ci run (11.63 s median).',
          },
          {
            title: 'Protocol deviations belong in the report',
            body: 'The Docker root-ownership failure in run #52747211762 caught a real harness bug in S1 preparation. PR #91 fixed it, but the raw trial artifacts of that invalid run were not committed, so it is reported only as a protocol deviation and does not carry an independent audit trail in the repository.',
          },
        ],
      },
      limitations: [
        'Single-repository CI case study on synthetic fixtures. This measures one repository on GitHub-hosted ubuntu-24.04 runners, not production reliability, not a multi-team benchmark, and not timings that transfer to a laptop or another CI provider.',
        'Small samples yield wide exact intervals. With n = 10 in RQ1 the Clopper–Pearson 95% CI for 10/10 is 69.2%–100%; with n = 5 per scenario in RQ2 the 95% CI for 5/5 is 47.8%–100%.',
        'Ceiling effects on deterministic drills. Truncating a dump, injecting review_score=9 and backdating survey_date are scripted, controlled faults. Reaching 100% detection and recovery reflects deterministic guards, not immunity to real incidents.',
        'Protocol deviation: initial run #52747211762 had 5 invalid S1 trials due to Docker root file ownership on dump.pg during prep; fixed in PR #91 (--user uid:gid) and re-run cleanly on commit c75d0bb (#52748210516). Its raw artifacts were not retained/committed, so the invalid run is not independently reproducible from the repository. The committed 25-trial matrix was obtained under the stricter invalidity rule then in force (any scenario exception invalidated a trial) and was not re-run after the harness was tightened to invalidate only preparation failures; no post-injection exception occurred in the committed trials.',
        'Prior exposure: historical GitHub Actions durations were viewed before ADR 0016 was written to confirm feasibility; the protocol was not blinded to them.',
        'Terraform AWS module (infra/terraform/) is validated via terraform fmt -check, terraform validate and terraform test with mock_provider (no AWS credentials, no live apply). Mocks do not verify real AWS API acceptance, IAM limits or cost.',
        'Prometheus and Grafana observability tooling is an ephemeral local/CI demonstration stack, not a hosted or long-running production monitoring service. Primary timings come from monotonic timestamps in the harness.',
        'No causal claim. This study describes reproducibility and recovery under controlled conditions; it does not establish that adding IaC or observability caused any outcome.',
      ],
      reproduction: {
        intro:
          'Trigger the dedicated reliability study workflow in GitHub Actions or run the local study harness and aggregator against the committed per-trial reports.',
        commands: [
          'uv run python tasks.py reliability-analyze --input-dir <trials-dir> --out-json projects/07-pipeline-reliability/reports/reliability_summary.json --out-csv projects/07-pipeline-reliability/reports/reliability_trials.csv',
          'uv run python web/scripts/export_data.py --project p07',
          'uv run pytest projects/07-pipeline-reliability/tests',
        ],
        note:
          'Raw per-trial results and the summary from run #52748210516 (commit c75d0bb) are committed at projects/07-pipeline-reliability/reports/reliability_summary.json and exported to web/src/data/p07.json.',
      },
      charts: {
        stages: {
          title: 'Verification-pipeline rebuild time on synthetic fixture by stage',
          subtitle: 'Median duration in seconds across 10 fresh ubuntu-24.04 trials with caches disabled (sorted slowest first)',
          note: 'p07.json · run #52748210516 (commit c75d0bb). Total rebuild median is 31.07 s (IQR 12.90 s, range 27.48–43.83 s). Stage medians do not sum exactly to the overall median.',
          description:
            'Horizontal bar chart of median stage durations across 10 verification-pipeline rebuilds on the synthetic fixture: dbt_ci 12.85 s, pytest 9.59 s, deps_install 6.48 s, backup_verify 2.06 s, offline_contract 0.50 s, fingerprint 0.29 s, and lint 0.10 s.',
        },
        faults: {
          title: 'Controlled fault-injection drills (RQ2)',
          subtitle: 'Five independent fresh-runner trials per scenario (15 trials total) with exact Clopper–Pearson 95% confidence intervals',
          note: 'p07.json · run #52748210516 (commit c75d0bb). Small sample (n = 5) yields wide 95% intervals (47.8%–100%). 5/5 detection and recovery reflect deterministic drills.',
          description:
            'Table of three fault scenarios: S1 backup/restore integrity detected 5/5 (median 0.36 s, range 0.21–0.40 s) and recovered 5/5 (median 0.74 s, range 0.64–0.97 s); S2 fixture schema break detected 5/5 (median 11.63 s, range 8.42–12.55 s) and recovered 5/5 (median 10.16 s, range 9.05–13.48 s); S3 freshness SLO breach detected 5/5 (median 0.33 s, range 0.26–0.33 s) and recovered 5/5 (median 0.33 s, range 0.25–0.33 s).',
        },
        trials: {
          title: 'Raw rebuild wall time across all 10 verification-pipeline rebuilds on synthetic fixture',
          subtitle: 'Individual trial wall times in seconds against the 31.1 s median reference line (all 10 succeeded with identical SHA-256)',
          note: 'p07.json · run #52748210516 (commit c75d0bb). Hover a bar to inspect the recorded OS string (descriptive context only; no kernel/host attribution). Runner queue and checkout time are excluded per ADR 0016.',
          description:
            'Bar chart of all 10 verification-pipeline rebuilds on the synthetic fixture ranging from 27.48 s (rq1-10) to 43.83 s (rq1-08), with a dashed reference line at the 31.07 s median.',
        },
      },
    },
    'slm-viability': {
      metaTitle: 'Edge SLM Viability & Risk Decision Study — Anderson Tavares',
      metaDescription:
        'A pre-specified engineering decision study on 4 GB edge SLMs vs budget cloud APIs: Pareto frontier, Monte Carlo TCO ($3.30 vs $83.57 at 21.75M tok/mo; cloud won all 10,000 baseline draws), multi-agent failure compounding, LGPD/ANPD compliance and an interactive architecture simulator.',
      kicker: 'Project 09 · Edge SLM Viability & Risk Decision Study',
      shortTitle: 'Edge SLM viability',
      title: 'Edge SLM Viability & Risk Decision Study',
      deck:
        'Running Small Language Models (0.5B–4B) locally on 4 GB edge hardware is frequently pitched as cheaper and safer than cloud APIs. Bridging pinned GTX 1050 Ti telemetry from llm-research-bench with a pre-specified TCO, queueing and risk model shows the opposite for typical SME workloads: budget cloud APIs won every one of 10,000 baseline Monte Carlo draws at VarejoSul volume; the exceptions require strict air-gap/LGPD rules or sustained post-break-even economics, with multi-node scaling declared as an unbenchmarked scenario.',
      heroStats: [
        {
          value: '$3.30 vs $83.57',
          label: 'cloud vs 4 GB edge / mo',
          note: 'VarejoSul Ops (21.75M tok/mo): Gemini 2.5 Flash-Lite ($3.30) and GPT-4o-mini ($4.95) vs burdened 4h-ops edge ($83.57; $13.57 at 0h ops). Monte Carlo P(Edge wins) = 0.0% (0/10,000 baseline draws).',
        },
        {
          value: '34.3 w/s',
          label: 'Pareto knee PT-BR speed',
          note: 'Gemma-4:E2B (IQ4_XS + MTP): 1,510 MiB primary system-performance VRAM (separate empirical benchmark trials: 2,036.7 MiB), 0.520 composite quality, +22.7% PT-BR token tax vs +111.8% on SmolLM2:1.7B.',
        },
        {
          value: '30/30 vs 18/30',
          label: 'strict JSON Schema vs object',
          note: 'Exact McNemar p = 0.000488 at ~7k ctx; Wilson 95% CI 88.6–100% (30/30) vs 42.3–75.4% (18/30). LOO/LOGO Ridge OOM safety margin Δ_OOM = 495.2 MiB (LOO R² = 0.87, LOGO R² = 0.85, n = 7 models).',
        },
      ],
      sectionLabels: {
        question: 'The question',
        why: 'Why it matters',
        data: 'Data and scope',
        method: 'Method',
        findings: 'What the analysis shows',
        implications: 'Decision rules',
        limitations: 'Limitations',
        reproduction: 'Reproduce it',
      },
      tocTitle: 'On this page',
      question: [
        'For a real SME operational workload, does running a local 0.5B–4B Small Language Model on commodity 4 GB edge hardware (≤ 3,840 MiB safe VRAM ceiling) actually pay off against budget cloud APIs once CapEx, electricity, engineering maintenance and queueing are priced?',
        'When does 3-step multi-agent orchestration lose to a single strict-schema call, when does a 2-tier cascade beat co-resident specialists, and when should a team skip custom ML entirely in favour of n8n + deterministic rules + a Zero Data Retention (ZDR) cloud API?',
      ],
      why: [
        'Hardware benchmarks alone — raw tokens per second on a single prompt — do not answer an engineering manager’s build-or-buy decision. Portuguese tokenization taxes up to +111.8%, KV-cache memory cliffs and 4 hours/month of GPU maintenance can invert a seemingly cheap local node.',
        'At the same time, Brazilian teams face real LGPD cross-border transfer obligations (ANPD Resolution 19/2024) and subtle API traps: standard cloud endpoints can offer Zero Data Retention (ZDR) under a DPA, whereas discounted Batch APIs often retain payloads asynchronously and break strict PII policies.',
      ],
      data: [
        'Measured hardware telemetry (MIT licence): pinned from sibling repository https://github.com/AndersonTavares0/llm-research-bench at commit d4fbafa0 with six SHA-256-verified snapshots on one NVIDIA GeForce GTX 1050 Ti (4096 MiB GDDR5, 112 GB/s, 75 W TDP, Proxmox VE CT 108, llama.cpp b12024). The primary system-performance metrics come from system_metrics.json (4 models field-verified); the remaining 3 models retain researchData.json provenance, and the 10-trial empirical benchmark runs are stored separately as a second measured condition.',
        'Strict evidence separation per ADR 0017: 7 evaluated SLMs (0.5B–4.0B), 5 measured benchmarks (completion cap, JSON Schema grammar, native vs JSON tool calling, KV-cache precision/needle, GPU layer offloading) and 21 sweep rows are [MEASURED]; concurrency slots (n = 3) and HotpotQA pilot (n = 15) are [PARTIAL]; defensive cyber tracks (bm-defensive-cwe, bm-defensive-cve, bm-defensive-chatbot) are [UNMEASURED / READY] and treated as an unverified security boundary.',
        'Worked business scenario [SCENARIO / ECONOMIC MODEL]: VarejoSul Ops is a hypothetical Brazilian e-commerce/logistics operator processing 15,000 tickets/month (1,200 input + 250 output tokens = 21.75M tokens/month, 3× peak burst), swept from 5M to 500M tokens/month against dated 2026-12-30 API tariffs (Gemini 2.5 Flash-Lite, Claude Haiku 5.5, GPT-4o-mini, GPT-5.4-mini) and Brazilian commercial electricity ($0.19/kWh taxed estimate).',
      ],
      method: {
        intro: [
          'The provenance contract, worked scenario, economic bounds, leakage-free ML protocol and 7-scenario Go / Conditional / No-Go rubric were fixed in ADR 0017 before running the decision engine; post-review implementation corrections and the multi-node scenario assumption are recorded in ADR 0018.',
        ],
        steps: [
          'dbt mart pipeline: raw SLM tables stay TEXT, safe-cast in staging (adding safe_boolean), and build mart_slm_pareto_frontier, mart_slm_sweep_envelope and mart_slm_tco_baseline with tested primary keys and singular physical-ceiling assertions.',
          '3-objective Pareto frontier: maximise composite quality (ARC, HellaSwag, GSM8K, IFEval), effective Portuguese output speed (generation_tok_s / pt_br_fertility), and VRAM headroom inside the 3,840 MiB safe ceiling (256 MiB OS/driver reserve).',
          'Deterministic & Monte Carlo TCO (N = 10,000, seed 42): prices $270 refurbished hardware over 36 months ($7.50/mo), 40 W idle / 135 W load power at 720 h/mo and demand-over-capacity utilization (volume / nodes / 472), plus 0–8 h/mo ops labor ($17.50/h base), varying API rates ±50% and electricity ±30%. Above the 330.4M tok/mo single-node 70% daemon ceiling, the scenario scales nodes (CapEx/idle linearly; ops 1 + 0.5 × (nodes − 1)); 500M uses 2 nodes. Quality rework, ZDR caching and batch discounts are separate labelled scenarios, not added to the baseline.',
          'Leakage-free predictive ML on n = 7 models (4 families): Leave-One-Out and family-grouped Leave-One-Group-Out Ridge regression predicting peak VRAM and log(decode speed) strictly from pre-run static features (parameters, quant bits, context, KV bits, MTP), including the bilinear ctx×KV footprint (ctx_kv_mbit). For the 7 models ctx_kv_mbit is constant and only parameters, quant bits and MTP vary; 1,000-draw bootstrap CIs accompany the metrics, and the 21 sweep rows are summarised separately without transferring single-model KV slopes as measured. The q95 residuals remain diagnostics; the recommended Δ_OOM is the maximum positive out-of-fold residual (495.2 MiB) for conservative VRAM budgeting.',
        ],
      },
      findings: {
        intro: [
          'Across 10,000 Monte Carlo baseline simulations at VarejoSul Ops volume (21.75M tok/mo), budget cloud APIs won every draw (0/10,000 for local edge): Gemini 2.5 Flash-Lite costs $3.30/mo and GPT-4o-mini costs $4.95/mo, versus $83.57/mo for local edge with 4 h/mo ops (and $13.57/mo even at 0 h/mo hobby ops).',
        ],
        bullets: [
          'Pareto frontier & Portuguese token tax: 4 of 7 models are Pareto-optimal (Gemma-4:E2B MTP, Qwen2.5:0.5B, SmolLM2:1.7B, Qwen3.5:4B). Gemma-4:E2B (MTP) is the knee model at 34.3 effective PT-BR words/s (46.3 tok/s, 1.35 fertility, +22.7% token tax) and 1,510 MiB peak VRAM. SmolLM2:1.7B decodes faster in raw tokens (52.1 tok/s) but suffers a +111.8% PT-BR token tax (2.33 fertility), dropping to 22.4 PT-BR words/s.',
          'Economic break-even vs single-GPU capacity: at 4 h/mo ops, the single-node closed-form break-even is 60.6M tok/mo vs GPT-5.4-mini, 414.8M vs GPT-4o-mini, 586.7M vs Claude Haiku 5.5 and 668.1M vs Gemini 2.5 Flash-Lite (0 h/mo: 9.5M, 64.8M, 91.7M and 104.5M). One GTX 1050 Ti running Gemma-4:E2B caps at 330.4M tok/mo (70% 24/7 daemon utilization) and 90.9M tok/mo in business hours, so a single 4 GB card saturates before beating budget Flash-Lite. Above that ceiling the scenario scales nodes: 500M uses 2 nodes ($144.71/mo edge 4h vs $75.86/mo Gemini and $113.79/mo GPT-4o-mini). Multi-node break-even estimates are labelled scenario extrapolations, not cluster benchmarks: GPT-4o-mini crosses at ~655.4M tok/mo while Gemini and Claude have no crossing up to 2,000M; GPT-5.4-mini already crosses at 60.6M single-node.',
          'Grammar & tool reliability kill naive multi-agent chains: strict JSON Schema hit 30/30 valid outputs versus 18/30 for unconstrained json_object (exact McNemar p = 0.000488), and completion cap 512 cured all 6 length truncations (24/30 → 30/30). Wilson 95% CIs are 88.6–100% for 30/30 JSON Schema and 42.3–75.4% for 18/30 json_object; tool calling reaches 18/18 (82.4–100%) vs a 2–8/18 JSON-mediated range that mixes 1.9k/3.8k/7k contexts. Chaining 3 unconstrained steps multiplies tokens ~3.5×; Beta-binomial Monte Carlo gives 21.6% point reliability (95% interval 7.5–43.6%) for json_object and 0.0014–2.9% / 1.3–29.2% for JSON-tool low/high, with no point-1.0 claim; 3 co-resident 2B specialists require ~4,530 MiB (OOM).',
          'Interactive multi-user chatbots are No-Go on 4 GB edge: at 5 concurrent users, the deterministic service×5 estimate reaches ~39.8 s (empirical concurrency sensitivity ~41.65 s, no measured p95), nearly 10× a 4 s SLA, and all three defensive cybersecurity suites (bm-defensive-cwe, bm-defensive-cve, bm-defensive-chatbot) remain unmeasured (status = ready).',
          'Small-sample OOM budgeting (n = 7 models, with ctx_kv_mbit constant and only parameters, quant bits and MTP varying): LOO Ridge achieves R² = 0.872 (MAE 224.9 MiB; bootstrap 95% interval 0.18–0.93) and family-grouped LOGO R² = 0.851 (MAE 228.2 MiB; interval −0.02–0.94) for peak VRAM; decode speed is R² = 0.569 (MAE 11.4 tok/s) LOO and R² = 0.735 (MAE 9.5 tok/s) LOGO. The recommended conservative Δ_OOM = 495.2 MiB (max positive out-of-fold residual; q95 LOO 394.2 MiB) puts Gemma-4:E2B at 1,510 + 495.2 = 2,005.2 MiB, still below 3,840 MiB.',
        ],
        outro: [
          'Use the interactive simulator below to test how volume, concurrent users, ops hours and air-gap/LGPD constraints flip the verdict between n8n + Cloud API, 2-Tier Cascade, Local Edge SLM and No-Go Chatbot.',
        ],
      },
      implications: {
        intro: [
          'The 7-scenario matrix translates hardware telemetry into four concrete engineering rules.',
        ],
        items: [
          {
            title: 'Default to n8n + deterministic rules + ZDR cloud API below break-even',
            body: 'When no air-gap ban applies and volume sits below the cheapest-cloud single-node break-even (60.6M vs GPT-5.4-mini; 414.8M vs GPT-4o-mini; 586.7M vs Claude Haiku 5.5; 668.1M vs Gemini 2.5 Flash-Lite), low-code orchestration calling Gemini 2.5 Flash-Lite or GPT-4o-mini over a Zero Data Retention (ZDR) endpoint with an ANPD Res. 19/2024 DPA beats local GPU ops on cost, latency and delivery speed. Avoid non-ZDR Batch APIs for PII.',
          },
          {
            title: 'Deploy Gemma-4:E2B locally only under air-gap/LGPD zero-egress or sustained batch scale',
            body: 'When zero-egress is mandatory, a single-slot Gemma-4:E2B (IQ4_XS + MTP) daemon with strict JSON Schema grammar and completion cap ≥ 512 is GO inside 3,840 MiB VRAM (including the 495.2 MiB conservative OOM margin).',
          },
          {
            title: 'Replace 3-step multi-agent chains with 1 structured call or a 2-tier cascade',
            body: 'Co-residing three 2B specialists causes OOM (4,530 MiB > 4,096 MiB). If routing is needed, pair a deterministic/0.5B tier (621 MiB) with one resident 2B model (2,131 MiB total) or escalate the hard 20% tail to cloud — and audit cross-model routing recall before production.',
          },
          {
            title: 'Do not ship an open-ended 4 GB chatbot',
            body: 'Use a deterministic intent router / state machine for the 80%+ routine queries and keep LLM generation behind guarded fallback paths until defensive prompt-injection suites are actually measured.',
          },
        ],
      },
      limitations: [
        'Single physical GPU testbed. All [MEASURED] telemetry comes from one NVIDIA GTX 1050 Ti (Pascal, 4096 MiB GDDR5, 112 GB/s, no Tensor Cores). Primary system-performance fields (4 models) and the separate empirical 10-trial benchmark condition (Gemma-4:E2B 2,036.7 MiB) are kept separate; 3 models lack a system_metrics row. Numbers do not transfer directly to RTX 30/40-series, Apple Silicon or datacenter GPUs.',
        'Hypothetical worked business case. VarejoSul Ops (15,000 tickets/mo, 21.75M tok/mo) is a transparent decision scenario, not a real company’s production log. Full-system power (40 W idle / 135 W load) is an engineering estimate, not wall-meter measured.',
        'Small-sample ML estimator (n = 7 models across 4 families; ctx_kv_mbit is constant and only parameters, quant bits and MTP vary; n = 6 ctx/KV sweep points). LOO/LOGO Ridge illustrates leakage-free validation with 1,000-draw bootstrap CIs and empirical conservative OOM margin calibration (495.2 MiB max residual; q95 diagnostics 394.2/445.8 MiB); the 21 sweep rows are summarised separately and single-model KV slopes are not treated as measured per architecture.',
        'Multi-node TCO above 330.4M tok/mo is a scenario extrapolation. CapEx and idle power scale linearly with nodes and ops hours by 1 + 0.5 × (nodes − 1); it has not been benchmarked on a real two-node cluster.',
        'Scenario-only economics. Quality rework, ZDR caching, batch discounts and multi-node break-even are explicitly labelled scenarios built from measured failure rates or dated tariffs; they are not added to baseline TCO and need production logs/contracts to validate.',
        'Chatbot latency uses a deterministic service×5 approximation without a measured p95; concurrency slots (n = 3 leases, non-equal context) are a directional pilot.',
        'Cascade oracle is exploratory on a separate RTX 3060 Ti 8 GiB host (n = 100 per dataset, one greedy run per arm, no technical replicates); McNemar tests are not significant and the oracle is an upper bound, not a deployable router.',
        'Unmeasured defensive cybersecurity tracks. bm-defensive-cwe, bm-defensive-cve and bm-defensive-chatbot are specification-ready (measured = false) in llm-research-bench; security-critical and open chatbot deployments remain NO-GO until measured on GPU.',
        'Moving tariffs. Cloud API prices and Brazilian electricity taxes change rapidly; dated 2026-12-30 tariffs and ±50% / ±30% Monte Carlo bands bound drift but do not eliminate it.',
      ],
      reproduction: {
        intro:
          'Load the pinned llm-research-bench telemetry, build and test the dbt SLM marts, run the Python decision engine and export p09.json.',
        commands: [
          'uv run python tasks.py slm-load',
          'uv run python tasks.py dbt-build --select stg_slm_models+',
          'uv run python tasks.py slm-analyze',
          'uv run python tasks.py slm-analyze --check',
          'uv run python tasks.py web-export --project p09',
          'uv run pytest projects/09-slm-viability/tests',
        ],
        note:
          'Upstream telemetry is pinned from https://github.com/AndersonTavares0/llm-research-bench (commit d4fbafa, MIT) with six SHA-256-verified snapshots; primary system-performance metrics and separate empirical trials keep distinct provenance. The full report is committed at projects/09-slm-viability/reports/slm_viability.json and exported to web/src/data/p09.json; a Python parity test exercises the TypeScript simulator logic.',
      },
      charts: {
        pareto: {
          title: 'Pareto frontier on 4 GB VRAM: quality vs effective Portuguese speed',
          subtitle: 'Effective PT-BR words/s (accounting for tokenizer fertility) against 4-benchmark composite quality; bubble area = peak VRAM',
          note: 'p09.json · llm-research-bench commit d4fbafa (GTX 1050 Ti, 4096 MiB). All 7 models sit within the 3,840 MiB safe ceiling; 4 are Pareto-optimal.',
          description:
            'Scatter plot of 7 SLMs showing effective PT-BR words per second on the x-axis and composite quality on the y-axis, sized by peak VRAM. Four models form the Pareto frontier: Qwen2.5:0.5B (56.0 w/s, 0.305), SmolLM2:1.7B (22.4 w/s, 0.398), Gemma-4:E2B MTP (34.3 w/s, 0.520 — knee model), and Qwen3.5:4B (13.4 w/s, 0.540).',
        },
        tco: {
          title: 'Monthly TCO sensitivity across 5M–500M tokens/month',
          subtitle: 'Local 4 GB edge (4h burdened ops, 0h hobby ops, and 10,000-run Monte Carlo P10–P90 band) vs budget cloud APIs',
          note: 'p09.json · ADR 0017 tariffs as of 2026-12-30 (82.8% input / 17.2% output). Logarithmic cost axis; dashed red vertical line marks VarejoSul Ops (21.75M tok/mo) and 330.4M marks the node-doubling scenario ceiling.',
          description:
            'Logarithmic line and shaded-band chart comparing monthly USD cost from 5M to 500M tokens. Local Edge 4h ops ranges from $83.11 to $144.71 across 5–500M tokens (1 node through 250M; 2 nodes at 500M). At 21.75M tokens the Monte Carlo P10–P90 band is $27.87–$140.76; Claude Haiku 5.5 and the 2-tier cascade are shown. At 21.75M tokens, Gemini 2.5 Flash-Lite is $3.30 and GPT-4o-mini is $4.95. GPT-5.4-mini crosses Local Edge 4h at 60.6M tokens.',
        },
        simulator: {
          title: 'Interactive simulator: Cloud Wins Unless…',
          subtitle: 'Adjust monthly token volume, concurrent users, engineering ops hours and air-gap/LGPD rules to see the binding constraint flip the architecture verdict.',
          note: 'Deterministic TypeScript model mirroring ADR 0017 / p09.json and tco.py formulas from simulator_assumptions ($7.50/mo CapEx per node, 40 W idle + 95 W incremental = 135 W load at $0.19/kWh over 720 h/mo, $17.50/h ops; one node covers 330.4M tok/mo at the 70% daemon ceiling of 472M physical capacity, scaling nodes above 330.4M with 0.5× ops amortization per extra node). Batch and interactive SLA semantics are separate; no p95 is measured.',
          description:
            'Interactive decision simulator with presets for VarejoSul Ops (21.75M), Air-Gap LGPD (30M), and Scale Batch (200M), four controls, separate batch/interactive latency labels and a live verdict panel.',
        },
        architectures: {
          title: 'Architecture comparison on 4096 MiB VRAM',
          subtitle: 'Five deployment patterns evaluated on token amplification, 4 GB VRAM residency, OWASP/LGPD posture and operational verdict',
          note: 'p09.json · Based on Gemma-4:E2B (1,510 MiB primary system-performance VRAM) and Qwen2.5:0.5B (621 MiB) footprints plus measured grammar/tool reliability with Wilson intervals.',
          description:
            'Table comparing Single-Pass Structured (GO), Multi-Agent 3-Step (NO-GO, 4,530 MiB OOM), 2-Tier Cascade (CONDITIONAL, 2,131 MiB), n8n + Cloud API (GO default below break-even), and Open Chatbot (NO-GO, 5,329 MiB with five KV slots, unmeasured security + SLA collapse).',
        },
        scenarios: {
          title: 'Pre-specified 7-scenario Go / Conditional / No-Go matrix',
          subtitle: 'Verdicts evaluated strictly against the ADR 0017 decision rubric, with post-review corrections in ADR 0018',
          note: 'p09.json · Geometric shapes (● Go, ▲ Conditional, ◆ No-Go) encode verdicts without relying on color alone.',
          description:
            'Table of 7 scenarios: VarejoSul Standard SaaS (No-Go), Air-Gapped LGPD JSON Extraction (Go), High-Volume Batch Triage (Conditional), Multi-Agent 3-Step (No-Go), Interactive Multi-User Chatbot (No-Go), Multi-Specialist vs 2-Tier Cascade (Conditional), and Custom SLM vs n8n + Cloud API (Go).',
        },
      },
    },
  },
  about: {
    metaTitle: 'About — Anderson Tavares',
    metaDescription:
      'Data science student focused on data/ML engineering and reliability, with a base in infrastructure, cloud and DevOps. PostgreSQL, dbt, Python, Docker and GitHub Actions, with reproducible pipelines and explicit limits.',
    title: 'Anderson Tavares',
    intro: [
      'Data science student focused on data/ML engineering and reliability, with a base in infrastructure, cloud and DevOps. I work with PostgreSQL, Docker, dbt, Python and GitHub Actions so every table, model and figure can be rebuilt, tested and checked from scratch.',
      'This portfolio is organised as two anchor cases and a methodological archive: Olist operations (Studies 01–04), Reliability & ML (Studies 07 and 09), and two pre-specified null tests on Brazilian public data (Studies 05 and 06). Study 08 (Pix) is paused upstream and not published.',
    ],
    lookingFor: 'Seeking entry-level data/ML engineering and reliability roles, with an infrastructure, cloud and DevOps base.',
    toolsHeading: 'What I work with',
    tools: [
      { area: 'Querying and modelling', items: 'PostgreSQL, dbt, advanced SQL (window functions, CTEs), dimensional modelling' },
      { area: 'Analysis', items: 'Python (pandas, scikit-learn, matplotlib, seaborn), statistical reasoning, topic modelling' },
      { area: 'Engineering', items: 'Git, Docker, pytest, GitHub Actions, uv, Terraform (mock-validated), React and TypeScript for the published site' },
      { area: 'Reliability', items: 'Reproducible CI checks, controlled fault drills, SHA-256 provenance, offline artifact parity' },
      { area: 'Communication', items: 'Technical writing, decision memos, bilingual documentation (EN/PT)' },
    ],
    methodHeading: 'Method and evidence',
    methodBody:
      'The shared pipeline, evidence tiers, limitations, reproduction commands, licences and decision records are documented once on the Method page and in the archive, so they are not repeated here.',
    methodCta: 'Read the method',
    contactHeading: 'Contact',
    contactNote:
      'The fastest way to reach me is email. I am happy to walk through the SQL, the evaluation design, the CI checks or the parts that did not work.',
    links: [
      { label: 'GitHub', value: 'AndersonTavares0', href: 'https://github.com/AndersonTavares0' },
      { label: 'LinkedIn', value: 'andersonlimatavares', href: 'https://www.linkedin.com/in/andersonlimatavares' },
      { label: 'Email', value: 'anderson.g.tavares@gmail.com', href: 'mailto:anderson.g.tavares@gmail.com' },
    ],
    note:
      'Code is MIT. The Olist dataset is CC BY-NC-SA 4.0, non-commercial, and is not redistributed here. All published numbers are aggregates from the tested marts; no raw review text is reproduced.',
  },
  footer: {
    line: 'Applied Data Science — two evidence-led cases and a methodological archive.',
    source: 'Source and reproduction',
    licence: 'Code MIT · Data CC BY-NC-SA 4.0',
    note: 'Built as a static site. No tracking, no cookies, no analytics.',
  },
  common: {
    figure: 'Figure',
    sourceLabel: 'Source',
    definition: 'Definition',
    readCase: 'Read the case study',
    published: 'Published',
    methodLabel: 'Method',
    limitationLabel: 'What this cannot say',
    openSource: 'View the repository',
    backHome: 'Back to the home page',
  },
}
