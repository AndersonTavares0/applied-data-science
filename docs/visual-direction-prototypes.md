# Visual Direction & Prototypes — Operational Evidence Atlas

**Status:** Specification (PR 2 · `docs/visual-direction-prototypes`)  
**Scope:** Visual system, color/typography tokens, WCAG verification, desktop/mobile wireframes, bilingual content examples, and chart grammar for `web/`.  
**Does not cover:** React implementation changes or data exports (those land in subsequent PRs).

**Naming note (2026-12-30):** this specification predates [decision 0020](decisions/0020-two-anchor-cases-and-an-archive.md).
“Collection 01” is now Case 1, “Collection 02 · Tested Claims” is the Archive, and
Case 2 (studies 07 and 09) was added later. The wireframes below keep the old names as a record.

---

## 1. Concept: Operational Evidence Atlas (*Atlas de evidências operacionais*)

The site is structured like a printed scientific atlas adapted for the web: quiet neutral surfaces, high-contrast ink, generous measure, and figures that carry both the **finding** and its **limit** in the same frame. It is **not** a SaaS BI dashboard and never forces unrelated datasets into a shared scorecard.

Two collections live under one visual grammar without being pooled into a single KPI:

| Collection | Lens | Core Question | What must stay separate |
|---|---|---|---|
| **01 · Olist E-commerce Operations** (Studies 01–04) | **Route × Calendar** | Where does the review-score gap concentrate, can lateness be ranked at checkout, what do complaints say, and does the pooled route reading survive the calendar? | Observational operational metrics (99,441 orders, Sep 2016 – Oct 2018). Never presented as a portfolio-wide KPI. |
| **02 · Tested Claims** (Studies 05–06) | **Claim · Benchmark · Estimate · Uncertainty** | Does a plausible claim survive a pre-specified test against a naive benchmark or comparison group? | Independent public datasets (Focus/IPCA 2002–2025; CVM 2020–2025). Both end in *no evidence of a difference* — never combined into a single win/loss metric. |

### Design Principles

1. **Verdict with its caveat, first.** Every headline result ships beside its main limitation and evidence status badge (`Descriptive`, `Predictive`, `Exploratory / Post hoc`, `Pre-specified / Null`).
2. **One job per chart.** Zero decorative gauges, zero fake sparklines, zero dual-axis distortions, zero animated number counters that imply live telemetry.
3. **Engineering proves execution *after* the narrative.** The dbt/SQL/Python pipeline and test counts substantiate reproducibility; they do not open the page before the reader understands what was asked and found.
4. **Redundant encoding.** Color never carries meaning alone — every chart series and status badge pairs color with a distinct shape, dash pattern, or direct text label.

---

## 2. Palette & Typography Tokens

Tokens extend the existing `web/src/index.css` and `web/tailwind.config.js` setup (`Source Serif 4`, `Geist`, `Geist Mono`) with adjusted Okabe-Ito-inspired chart tokens so that even thin lines and direct labels pass WCAG AA contrast on both surfaces.

### 2.1 Typography

| Role | Tailwind Family | Font Stack | Use |
|---|---|---|---|
| Display / Headings | `font-display` | `"Source Serif 4 Variable", "Source Serif 4", Georgia, serif` | Page titles, study questions, section headings, editorial verdicts |
| Body / UI / Chart Text | `font-sans` | `"Geist Variable", "Geist", system-ui, sans-serif` | Prose (`max-w-[70ch]`, `leading-[1.75]`), controls, navigation, Recharts labels |
| Metadata / Numbers / Code | `font-mono` | `"Geist Mono Variable", "Geist Mono", ui-monospace, monospace` | Eyebrows, evidence badges, table headers, tabular figures, SQL/CLI blocks |

**Rules:**
- Use `font-variant-numeric: tabular-nums` on tables, stat pairs, axis ticks, and confidence intervals.
- Keep editorial prose to `70ch` max width (`max-w-prose`).
- Minimum readable font size: `11px` only for uppercase mono eyebrows (`tracking-[0.1em]`); body copy is `16–17px`; chart labels are `11–12px`.

### 2.2 CSS Variables (Light & Dark)

```css
:root {
  /* Surfaces & Ink */
  --paper: #f6f7f9;
  --surface: #ffffff;
  --surface-2: #eceff3;
  --ink: #14181d;
  --ink-soft: #3b4652;
  --muted: #586471;
  --rule: #dde1e6;
  --grid: #e4e8ec;

  /* Semantic & UI */
  --brand: #4a55d6;          /* Links, active nav, interactive focus */
  --brand-strong: #3a44b8;   /* Hover / high-emphasis brand */
  --accent: #a34a08;         /* Highlighted period / caveat marker */
  --late: #a34a08;           /* Late-delivery semantic text/callout */
  --danger: #a4261a;         /* Critical error / excluded / warning */
  --ok: #006d5b;             /* Pre-specified / verified / passed test */

  /* Okabe-Ito-inspired Chart Tokens (adjusted for >= 4.5:1 on --surface) */
  --chart-on-time: #0072b2;       /* Blue: baseline / on-time / control */
  --chart-late: #b45309;          /* Burnt amber: late / episode / treatment */
  --chart-non-delivery: #5c6b7a;  /* Slate: non-delivery / missing / excluded */
  --chart-null: #006d5b;          /* Bluish green: pre-specified / null-zone */
  --chart-alt: #3b4652;           /* Dark slate: benchmark / secondary series */
  --chart-ref: #6b7785;           /* Reference line: zero / pooled mean / threshold */

  color-scheme: light;
}

.dark {
  /* Surfaces & Ink */
  --paper: #0a0c0f;
  --surface: #0f1318;
  --surface-2: #151a20;
  --ink: #e6e9ed;
  --ink-soft: #c4ccd5;
  --muted: #9aa5b1;
  --rule: #232b34;
  --grid: #1d242c;

  /* Semantic & UI */
  --brand: #9aa8ff;
  --brand-strong: #b9c2ff;
  --accent: #ffb454;
  --late: #ffb454;
  --danger: #f08a7d;
  --ok: #56b4e9;

  /* Okabe-Ito-inspired Chart Tokens */
  --chart-on-time: #56b4e9;       /* Sky blue */
  --chart-late: #e69f00;          /* Orange */
  --chart-non-delivery: #8e9aa8;  /* Slate */
  --chart-null: #009e73;          /* Bluish green */
  --chart-alt: #cdd5de;           /* Light slate */
  --chart-ref: #7a8794;           /* Reference line */

  color-scheme: dark;
}
```

> **Note on migration from existing `web/src/index.css`:** The current light tokens `--chart-late: #d97706` and `--chart-non-delivery: #808d9a` fall below 4.5:1 on white (`#ffffff`). Darkening them to `#b45309` and `#5c6b7a`, shifting `--chart-on-time` to Okabe-Ito blue `#0072b2`, and adding `--ok`, `--chart-null`, and `--chart-ref` brings every data mark and text label above 4.5:1.

### 2.3 WCAG 2.1 Contrast Verification Table

All ratios computed from relative luminance (`(L1 + 0.05) / (L2 + 0.05)`). Thresholds: **≥ 4.5:1** normal text (AA), **≥ 3.0:1** large text / UI components / chart marks.

| Foreground | Background | Light Pair | Light Ratio | Dark Pair | Dark Ratio | Status |
|---|---|---|---|---|---|---|
| `--ink` | `--paper` | `#14181d` / `#f6f7f9` | **16.63:1** | `#e6e9ed` / `#0a0c0f` | **16.08:1** | AA / AAA |
| `--ink` | `--surface` | `#14181d` / `#ffffff` | **17.82:1** | `#e6e9ed` / `#0f1318` | **15.30:1** | AA / AAA |
| `--ink` | `--surface-2` | `#14181d` / `#eceff3` | **15.45:1** | `#e6e9ed` / `#151a20` | **14.36:1** | AA / AAA |
| `--ink-soft` | `--paper` | `#3b4652` / `#f6f7f9` | **8.97:1** | `#c4ccd5` / `#0a0c0f` | **12.07:1** | AA / AAA |
| `--ink-soft` | `--surface` | `#3b4652` / `#ffffff` | **9.62:1** | `#c4ccd5` / `#0f1318` | **11.49:1** | AA / AAA |
| `--ink-soft` | `--surface-2` | `#3b4652` / `#eceff3` | **8.34:1** | `#c4ccd5` / `#151a20` | **10.78:1** | AA / AAA |
| `--muted` | `--paper` | `#586471` / `#f6f7f9` | **5.64:1** | `#9aa5b1` / `#0a0c0f` | **7.82:1** | AA |
| `--muted` | `--surface` | `#586471` / `#ffffff` | **6.04:1** | `#9aa5b1` / `#0f1318` | **7.45:1** | AA |
| `--muted` | `--surface-2` | `#586471` / `#eceff3` | **5.24:1** | `#9aa5b1` / `#151a20` | **6.99:1** | AA |
| `--brand` | `--surface` | `#4a55d6` / `#ffffff` | **5.90:1** | `#9aa8ff` / `#0f1318` | **8.36:1** | AA |
| `--brand` | `--paper` | `#4a55d6` / `#f6f7f9` | **5.50:1** | `#9aa8ff` / `#0a0c0f` | **8.78:1** | AA |
| `--brand-strong` | `--surface` | `#3a44b8` / `#ffffff` | **7.78:1** | `#b9c2ff` / `#0f1318` | **10.85:1** | AA / AAA |
| `--accent` / `--late` | `--surface` | `#a34a08` / `#ffffff` | **5.93:1** | `#ffb454` / `#0f1318` | **10.57:1** | AA |
| `--accent` / `--late` | `--paper` | `#a34a08` / `#f6f7f9` | **5.53:1** | `#ffb454` / `#0a0c0f` | **11.10:1** | AA |
| `--danger` | `--surface` | `#a4261a` / `#ffffff` | **7.32:1** | `#f08a7d` / `#0f1318` | **7.67:1** | AA |
| `--danger` | `--paper` | `#a4261a` / `#f6f7f9` | **6.82:1** | `#f08a7d` / `#0a0c0f` | **8.05:1** | AA |
| `--ok` | `--surface` | `#006d5b` / `#ffffff` | **6.29:1** | `#56b4e9` / `#0f1318` | **8.08:1** | AA |
| `--ok` | `--paper` | `#006d5b` / `#f6f7f9` | **5.87:1** | `#56b4e9` / `#0a0c0f` | **8.49:1** | AA |
| `--chart-on-time` | `--surface` | `#0072b2` / `#ffffff` | **5.19:1** | `#56b4e9` / `#0f1318` | **8.08:1** | AA |
| `--chart-late` | `--surface` | `#b45309` / `#ffffff` | **5.02:1** | `#e69f00` / `#0f1318` | **8.28:1** | AA |
| `--chart-non-delivery` | `--surface` | `#5c6b7a` / `#ffffff` | **5.47:1** | `#8e9aa8` / `#0f1318` | **6.51:1** | AA |
| `--chart-null` | `--surface` | `#006d5b` / `#ffffff` | **6.29:1** | `#009e73` / `#0f1318` | **5.45:1** | AA |
| `--chart-alt` | `--surface` | `#3b4652` / `#ffffff` | **9.62:1** | `#cdd5de` / `#0f1318` | **12.58:1** | AA / AAA |
| `--chart-ref` | `--surface` | `#6b7785` / `#ffffff` | **4.56:1** | `#7a8794` / `#0f1318` | **5.08:1** | AA |

### 2.4 Evidence Status Badges (Color + Shape + Text)

| Status | Shape Cue | Token | Meaning |
|---|---|---|---|
| **Descriptive** | `●` filled circle | `--chart-on-time` | Measured association in the observed sample; no causal claim. |
| **Predictive** | `◆` diamond | `--brand` | Temporal holdout evaluation with feature allow-list; not a deployed queue. |
| **Exploratory / Post hoc** | `▲` triangle | `--accent` | Window or split chosen after inspecting the series; hypothesis-generating. |
| **Pre-specified / Null** | `○` hollow circle | `--chart-null` | Rules, groups, and tests committed before results; no evidence of a difference. |

---

## 3. Wireframes (Desktop & Mobile)

### 3.1 Home Page

**Structural rule:** Replace the current 4-KPI strip (which mixes `studies` count with Olist-specific order metrics at the top of the whole portfolio) with:
1. Thesis & central question.
2. One spotlight figure that shows **both the pattern and its limit**.
3. Two equal, unpooled reading paths (Collection 01 vs Collection 02).
4. Question-led study index (filterable by collection/status/search).
5. Engineering & pipeline reproducibility section **after** the narrative.

#### Desktop (`>= 1024px`, `max-w-site: 75rem`)

```text
+------------------------------------------------------------------------------+
| [Applied Data Science]      Collections  Studies  About       [EN|PT] [Theme]|
+------------------------------------------------------------------------------+
|                                                                              |
|  ATLAS DE EVIDÊNCIAS OPERACIONAIS · REPRODUCIBLE STUDIES                     |
|  Two questions, two disciplines: localise what moved, and test whether the   |
|  claim survives pre-specified rules.                                         |
|  [Short 2-line deck: no combined portfolio KPI; every finding carries its    |
|   denominator, source, and limit.]                                           |
|                                                                              |
|  +------------------------------------------------------------------------+  |
|  | SPOTLIGHT FIGURE · Pattern AND Limit (Study 04, Olist SP -> RJ)        |  |
|  | Title: The SP -> RJ within-seller gap spikes in 2017 Q4–2018 Q1        |  |
|  | Sub:   Within-seller late-rate difference (pp), post hoc window vs rest|  |
|  |                                                                        |  |
|  |   +25 |        [▲ +21.4 pp episode]                                    |  |
|  |     0 |---*----+------------------+-----[● +0.7 pp outside]--------    |  |
|  |       2017 Q1   Q2   Q3   Q4  2018 Q1   Q2   Q3                        |  |
|  |                                                                        |  |
|  | LIMIT: Post hoc window; seller sets differ; no carrier identifier.     |  |
|  | Source: p04.json · ADR 0009 · [Read Study 04 ->]                       |  |
|  +------------------------------------------------------------------------+  |
|                                                                              |
|  TWO READING PATHS (explicitly NOT pooled)                                   |
|  +----------------------------------+  +----------------------------------+  |
|  | COLLECTION 01 · 01–04            |  | COLLECTION 02 · 05–06            |  |
|  | Olist E-commerce Operations      |  | Tested Claims                    |  |
|  | Lens: Route × Calendar           |  | Lens: Claim · Benchmark · CI     |  |
|  | 99,441 orders · 2016–2018        |  | 2 independent public datasets    |  |
|  | Pattern + prediction + text +    |  | Both pre-specified; both ended   |  |
|  | post hoc episode check.          |  | in no evidence of a difference.  |  |
|  | [Explore Collection 01 ->]       |  | [Explore Collection 02 ->]       |  |
|  +----------------------------------+  +----------------------------------+  |
|                                                                              |
|  STUDIES BY QUESTION         [Search...]  [All] [Olist] [Tested Claims]      |
|  +------------------------------------------------------------------------+  |
|  | #  | Question                             | Status            | Link   |  |
|  | 01 | Where does the review gap sit?       | ● Descriptive     | Read ->|  |
|  | 02 | Can checkout rank late orders?       | ◆ Predictive      | Read ->|  |
|  | 03 | What do low-star comments cite?      | ● Descriptive     | Read ->|  |
|  | 04 | Is lateness the route or the period? | ▲ Post hoc        | Read ->|  |
|  | 05 | Does Focus beat a naive rule?        | ○ Pre-spec / Null | Read ->|  |
|  | 06 | Did leverage predict coverage drop?  | ○ Pre-spec / Null | Read ->|  |
|  +------------------------------------------------------------------------+  |
|                                                                              |
|  +------------------------------------------------------------------------+  |
|  | EXECUTION PROOF (after narrative)                                      |  |
|  | Raw CSV (TEXT) -> PostgreSQL -> dbt build (91 tests) -> Python -> JSON |  |
|  | Every published figure reads a committed JSON export. 133 unit tests.  |  |
|  | [dbt docs]  [GitHub repository]  [Author & About ->]                   |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)

```text
+----------------------------------+
| Applied Data Science [Menu]      |
+----------------------------------+
| OPERATIONAL EVIDENCE ATLAS       |
| Localise what moved; test whether|
| the claim survives the rules.    |
|----------------------------------|
| SPOTLIGHT · Pattern & Limit      |
| SP -> RJ gap spikes in           |
| 2017 Q4–2018 Q1 (+21.4 pp) vs    |
| +0.7 pp outside.                 |
| [Responsive SVG timeline]        |
| LIMIT: Post hoc window; seller   |
| sets differ; no carrier ID.      |
| [Read Study 04 ->]               |
|----------------------------------|
| PATH 01 · Olist (01–04)          |
| Route × Calendar · 99,441 orders |
| [Explore Olist ->]               |
|----------------------------------|
| PATH 02 · Tested Claims (05–06)  |
| Pre-specified · Null results     |
| [Explore Tested Claims ->]       |
|----------------------------------|
| STUDIES BY QUESTION              |
| [Search...] [All] [01] [02]      |
| 01 · Where does the review gap…  |
|   ● Descriptive · Read ->        |
| 02 · Can checkout rank late…?    |
|   ◆ Predictive · Read ->         |
| ... (stacked cards, no scroll)   |
|----------------------------------|
| EXECUTION PROOF                  |
| CSV -> PG -> dbt -> Py -> JSON   |
| [dbt docs]  [GitHub]             |
+----------------------------------+
```

---

### 3.2 Collection 01 — Olist E-commerce Operations

**Structural rule:** Make the **01 → 02 → 03 → 04** progression visible as a sequence that shows how the **pooled route reading shifts once period is considered**.

#### Desktop (`>= 1024px`)

```text
+------------------------------------------------------------------------------+
| <- Home                                                                      |
| COLLECTION 01 · OLIST E-COMMERCE OPERATIONS (2016–2018)                      |
| E-commerce Operations & Customer Experience                                  |
| One marketplace, 99,441 orders, and four steps from pooled observation to a  |
| calendar-aware re-reading.                                                   |
|                                                                              |
| +------------------------------------------------------------------------+   |
| | SEQUENCE: HOW THE POOLED READING SHIFTS (01 -> 02 -> 03 -> 04)         |   |
| |                                                                        |   |
| | [01 Measure] -----> [02 Predict] -----> [03 Text] -----> [04 Check]    |   |
| |  ● Descriptive       ◆ Predictive       ● Descriptive     ▲ Post hoc   |   |
| |  SP->RJ looks        Checkout model     9,139 low-star    Gap is       |   |
| |  worst in pooled     catches risk in    comments cite     +21.4 pp in  |   |
| |  data (late rates    future holdout     delay / missing   Q4'17–Q1'18  |   |
| |  concentrate here).  window (top 10%).  items (selected). vs +0.7 pp.  |   |
| |                                                                        |   |
| |   Pooled view:  [=== SP -> RJ appears chronic ===]                     |   |
| |   By quarter:   [--][--][==== EPISODE ====][--][--]  <- shifts reading |   |
| +------------------------------------------------------------------------+   |
|                                                                              |
| 2×2 STUDY CARDS (ordered 01..04, each showing Question, Verdict, Status)     |
| +----------------------------------+  +----------------------------------+   |
| | 01 · ● Descriptive               |  | 02 · ◆ Predictive                |   |
| | Question + Headline + Caveat     |  | Question + Headline + Caveat     |   |
| | [Read Study 01 ->]               |  | [Read Study 02 ->]               |   |
| +----------------------------------+  +----------------------------------+   |
| +----------------------------------+  +----------------------------------+   |
| | 03 · ● Descriptive               |  | 04 · ▲ Exploratory / Post hoc    |   |
| | Question + Headline + Caveat     |  | Question + Headline + Caveat     |   |
| | [Read Study 03 ->]               |  | [Read Study 04 ->]               |   |
| +----------------------------------+  +----------------------------------+   |
|                                                                              |
| SCOPE & DATA CONTRACT  |  WHAT THIS COLLECTION DOES NOT ESTABLISH            |
| (99,441 orders, CC BY-NC-SA 4.0, no carrier ID, no margin, no refunds)       |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)

```text
+----------------------------------+
| <- Home                          |
| COLLECTION 01 · OLIST            |
| E-commerce Operations & CX       |
|----------------------------------|
| VERTICAL TIMELINE (01 -> 04)     |
| ● 01 Measure (Pooled SP->RJ)     |
|   |                              |
| ◆ 02 Predict (Checkout holdout)  |
|   |                              |
| ● 03 Text (9,139 comments)       |
|   |                              |
| ▲ 04 Check (Episode +21.4 pp vs  |
|      +0.7 pp outside Q4'17–Q1'18)|
|----------------------------------|
| [Stacked cards 01, 02, 03, 04]   |
|----------------------------------|
| LIMITATIONS (always visible)     |
+----------------------------------+
```

---

### 3.3 Collection 02 — Tested Claims

**Structural rule:** Display Studies **05** and **06** side by side with an explicit **"No combined KPI"** note, foregrounding **null result** (`○ Pre-specified / Null`) and **low statistical power**.

#### Desktop (`>= 1024px`)

```text
+------------------------------------------------------------------------------+
| <- Home                                                                      |
| COLLECTION 02 · TESTED CLAIMS                                                |
| Pre-specified tests on Brazilian public data                                 |
| Rules, benchmarks, and groups were committed to git before results were run. |
|                                                                              |
| [Notice bar: These two studies use independent datasets and are NOT pooled   |
|  into a single KPI or win rate.]                                             |
|                                                                              |
| +----------------------------------+  +----------------------------------+   |
| | STUDY 05 · ○ Pre-spec / Null     |  | STUDY 06 · ○ Pre-spec / Null     |   |
| | Does Focus beat a naive rule?    |  | Did leverage predict a fall in   |   |
| |                                  |  | interest coverage?               |   |
| | VERDICT: Lower error at every    |  | VERDICT: No evidence of a        |   |
| | origin (rel. RMSE 0.48–0.96),    |  | difference; point estimate has   |   |
| | but NO test survives Holm.       |  | opposite sign (+0.44).           |   |
| |                                  |  |                                  |   |
| | POWER: Low (n = 24 annual IPCA   |  | ATTRITION: 139 of 374 firms      |   |
| | targets, 2002–2025).             |  | leave panel (n = 235 paired).    |   |
| |                                  |  |                                  |   |
| | [Mini plot: relative RMSE vs 1.0]|  | [Mini plot: diff +0.44, 95% CI   |   |
| |                                  |  |  -0.63 to +1.46 crossing 0]      |   |
| | Source: p05.json · ADR 0010      |  | Source: p06.json · ADR 0011/0014 |   |
| | [Read Study 05 ->]               |  | [Read Study 06 ->]               |   |
| +----------------------------------+  +----------------------------------+   |
|                                                                              |
| SHARED PROTOCOL (pre-specification in git · ODbL attribution · null policy)  |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)

```text
+----------------------------------+
| <- Home                          |
| COLLECTION 02 · TESTED CLAIMS    |
| [Independent datasets · no       |
|  combined KPI]                   |
|----------------------------------|
| 05 · ○ Pre-spec / Null           |
| Does Focus beat a naive rule?    |
| Lower error; 0/8 headline cells  |
| Holm · Low power (n = 24)        |
| [Mini plot: rel. RMSE vs 1.0]    |
| [Read Study 05 ->]               |
|----------------------------------|
| 06 · ○ Pre-spec / Null           |
| Leverage vs interest coverage    |
| Opposite sign; CI crosses 0      |
| 139/374 leave panel (n = 235)    |
| [Mini plot: CI -0.63 to +1.46]   |
| [Read Study 06 ->]               |
|----------------------------------|
| SHARED PROTOCOL & LICENCES       |
+----------------------------------+
```

---

### 3.4 Study Page (01–06)

**Structural rule:** The **first screen** answers four things immediately before any prose scrolls:
1. Concrete **question**.
2. **Verdict** (one conclusive sentence).
3. **Evidence status badge** (color + shape + text).
4. **Main caveat** (highlighted quiet box, never buried at the bottom).

Then immediately the **lead figure** answering the question, followed by layered sections with sticky TOC (desktop) and collapsible `<details>` TOC (mobile), closing with provenance links (`docs/decisions/NNNN-*.md` + `web/src/data/p0X.json`).

#### Desktop (`>= 1024px`)

```text
+------------------------------------------------------------------------------+
| <- Back to Collection                                                        |
|                                                                              |
| [STUDY 0X · COLLECTION 0Y]   [Badge: ▲ Exploratory / Post hoc]               |
| Concrete Question (font-display, H1, max-w-[22ch])                           |
| Verdict: One direct sentence stating the result with unit & comparison.      |
| +--------------------------------------------------------------------------+ |
| | MAIN CAVEAT: One concise sentence on what this result does NOT prove.    | |
| +--------------------------------------------------------------------------+ |
|                                                                              |
| +--------------------------------------------------------------------------+ |
| | LEAD FIGURE (answers the question directly)                              | |
| | Conclusive title · Subtitle (unit + denominator)                         | |
| | [Chart with direct labels, zero/null reference line, redundant cues]     | |
| | Source: p0X.json · Exported from tested dbt/Python output                | |
| +--------------------------------------------------------------------------+ |
|                                                                              |
| +---------------+  +-------------------------------------------------------+ |
| | STICKY TOC    |  | 01 · Design & Pre-specification / Scope               | |
| |  Design       |  | 02 · Population & Exclusions (denominators!)          | |
| |  Population   |  | 03 · Secondary Figures & Findings                     | |
| |  Findings     |  | 04 · Alternative Explanations & Checks                | |
| |  Alternatives |  | 05 · Implications (what is licensed vs not)           | |
| |  Implications |  | 06 · Limitations (always expanded)                    | |
| |  Limitations  |  | 07 · Reproduction (CLI commands)                      | |
| |  Reproduction |  |                                                       | |
| |  Provenance   |  | PROVENANCE                                            | |
| |               |  | • Decision record: docs/decisions/NNNN-*.md           | |
| |               |  | • Data artifact:   web/src/data/p0X.json              | |
| +---------------+  +-------------------------------------------------------+ |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)

```text
+----------------------------------+
| <- Collection                    |
| STUDY 0X · [▲ Post hoc]          |
| Concrete Question (H1)           |
| Verdict sentence.                |
| [MAIN CAVEAT callout box]        |
|----------------------------------|
| LEAD FIGURE                      |
| Title · Unit + denominator       |
| [Responsive SVG / scroll table]  |
| Source: p0X.json                 |
|----------------------------------|
| [v Jump to section (accordion)]  |
|----------------------------------|
| 01 · Design                      |
| 02 · Population & Exclusions     |
| 03 · Findings & Secondary Charts |
| 04 · Alternatives                |
| 05 · Implications                |
| 06 · Limitations                 |
| 07 · Reproduction                |
| PROVENANCE: ADR link · p0X.json  |
+----------------------------------+
```

---

## 4. Concrete Bilingual Content Examples (PT / EN)

### 4.1 Collection 01 Example — Study 04 (`route-or-period`)

| Field | English (`en`) | Português (`pt`) |
|---|---|---|
| **Question** | Does lateness travel with the São Paulo to Rio route, or with the calendar? | O atraso acompanha a rota São Paulo→Rio ou o calendário? |
| **Verdict** | The within-seller gap is **+21.4 pp** in a post hoc episode (2017 Q4–2018 Q1) and **+0.7 pp** outside it. | A diferença dentro do vendedor é **+21,4 pp** no episódio definido a posteriori (2017 T4–2018 T1) e **+0,7 pp** fora dele. |
| **Evidence Status** | `▲ Exploratory / Post hoc` | `▲ Exploratório / Post hoc` |
| **Main Caveat** | An exploratory episode description, not a pure route-versus-period test. Sellers differ between the two splits, and the dataset has no carrier identifier to explain what happened. | Uma descrição exploratória do episódio, não um teste puro de rota contra período. Os vendedores diferem entre os recortes, e o conjunto não tem identificador de transportadora para explicar o ocorrido. |
| **Provenance** | `docs/decisions/0009-a-route-effect-must-survive-seller-and-period.md` · `web/src/data/p04.json` | `docs/decisions/0009-a-route-effect-must-survive-seller-and-period.md` · `web/src/data/p04.json` |

### 4.2 Collection 02 Example — Study 06 (`cvm-leverage`)

| Field | English (`en`) | Português (`pt`) |
|---|---|---|
| **Question** | Among listed non-financial companies, did interest coverage fall more at the highly leveraged ones between 2020 and 2025? | Entre as empresas listadas não financeiras, a cobertura de juros caiu mais nas muito alavancadas entre 2020 e 2025? |
| **Verdict** | No evidence of a difference, and the point estimate has the opposite sign: **−0.09 vs −0.53** (difference **+0.44**, 95% CI **−0.63 to +1.46**, *p* = 0.106). | Sem evidência de diferença, e a estimativa pontual tem o sinal oposto: **−0,09 contra −0,53** (diferença de **+0,44**, IC 95% **−0,63 a +1,46**, *p* = 0,106). |
| **Evidence Status** | `○ Pre-specified / Null` | `○ Pré-especificado / Nulo` |
| **Main Caveat** | Panel attrition removes 139 of 374 firms (127 lack a filing in 2020 or 2025; 12 lack defined coverage in both), leaving 235 paired companies. | A saída do painel remove 139 de 374 empresas (127 sem demonstração em 2020 ou 2025; 12 sem cobertura definida nos dois anos), restando 235 empresas pareadas. |
| **Provenance** | `docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md` · `docs/decisions/0014-cvm-attrition-groups.md` · `web/src/data/p06.json` | `docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md` · `docs/decisions/0014-cvm-attrition-groups.md` · `web/src/data/p06.json` |

---

## 5. Chart Grammar & Annotation Guide

### 5.1 Mandatory Anatomy of Every Figure

Every chart container (`<figure>`) must render:

1. **Conclusive title** — states what the reader should notice, never just a variable name.
   - *Good:* "SP → RJ late rate spikes in 2017 Q4–2018 Q1, then returns near baseline"
   - *Avoid:* "Late delivery rate by quarter"
2. **Subtitle (unit + denominator)** — explicitly names the unit, population, and `n`.
   - *Example:* "Late delivered orders as % of delivered orders on SP → RJ (n = X) vs SP → SP (n = Y)."
3. **Reference line where meaningful** — `0` for differences/effects, `1.0` for relative RMSE ratios, pooled mean or base rate for prediction windows.
4. **Source note** — bottom caption citing the committed JSON export and decision record when relevant (`Source: p04.json · ADR 0009`).
5. **Accessible fallback** — `aria-label` or caption summarizing the takeaway, plus keyboard-focusable / clean tabular fallback for narrow viewports.

### 5.2 Chart Type Rules by Analytical Task

| Analytical Task | Allowed Chart Form | Required Annotations & Rules | Forbidden |
|---|---|---|---|
| **Geographic** (state-to-state routes) | Simplified Brazil map / OD flow **only when real geography matters** (e.g., SP → RJ vs intra-state). | Label origin/destination states directly; show raw order counts (`n`) alongside rates; avoid choropleth area distortion for small states. | Decorative maps for non-spatial metrics; unlabeled heatmaps. |
| **Temporal** (period shifts, episode check) | Line / step chart or quarterly dot/bar timeline with highlighted window band. | Shade post hoc episodes lightly with `--accent` border + direct label (`Post hoc window`). Always show the full available series, including partial final months (Sep–Oct 2018). | Truncating the series to hide quiet quarters; smoothing away sharp jumps. |
| **Predictive** (Study 02, checkout ranking) | Calibration curve (predicted vs observed), capacity/capture curve (top-k% recall & lift), and rolling-window stability chart. | **Per-window base rate** must appear next to every precision/recall/PR-AUC metric. Show temporal holdout cutoff with a vertical dashed `--chart-ref` line. | Single pooled accuracy score; ROC-AUC without base rate; hiding cutoff date. |
| **Uncertainty & Comparison** (Studies 04, 05, 06) | Point estimate + horizontal/vertical confidence interval (95% CI) + explicit null/zero reference line. | Plot the zero (`0`) or parity (`1.0`) line in `--chart-ref` dashed stroke. Label exact point estimate and interval bounds directly when `k <= 8`. Show `n` and excluded/attrited counts. | Bar charts of means hiding CIs; asterisks without exact `p`/CI; truncating the interval to exclude zero. |

### 5.3 Redundant Color + Shape / Dash / Label Matrix

| Series Role | Light Hex | Dark Hex | Stroke / Dash | Marker Shape | Label Rule |
|---|---|---|---|---|---|
| Baseline / On-time / Control | `#0072b2` | `#56b4e9` | Solid `2px` | `●` circle | Direct end-label |
| Episode / Late / Treatment | `#b45309` | `#e69f00` | Solid `2.5px` | `▲` triangle | Direct peak/end-label |
| Non-delivery / Missing / Excluded | `#5c6b7a` | `#8e9aa8` | Dotted `2 3` | `■` square | Legend + count `(n=…)` |
| Pre-specified / Null-consistent | `#006d5b` | `#009e73` | Solid `2px` | `○` hollow circle | Direct estimate + CI |
| Benchmark / Secondary series | `#3b4652` | `#cdd5de` | Dashed `5 4` | `◆` diamond | Direct label |
| Reference line (0, 1.0, cutoff) | `#6b7785` | `#7a8794` | Dashed `4 4`, `1px` | None | Inline text at edge |

### 5.4 Micro-Rules for Visual Restraint

- **Gridlines:** Horizontal only (or vertical only on horizontal CI plots), stroke `--grid`, never darker than axis labels.
- **Direct labels:** Use the existing halo rule in `web/src/index.css` (`paint-order: stroke; stroke: var(--surface); stroke-width: 2px;`) so labels remain crisp when crossing a gridline.
- **Motion:** Respect `@media (prefers-reduced-motion: reduce)`. Charts settle immediately without distracting looping animations.
- **Zero chart junk:** No 3D effects, no gradient fills under lines unless encoding cumulative area, no drop shadows on bars, no redundant dual legends.
