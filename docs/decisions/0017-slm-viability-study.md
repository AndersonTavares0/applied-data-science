# 0017. Edge SLM viability, TCO, multi-agent, and chatbot decision study is pre-specified

**Status:** Accepted  
**Updated by:** [0020](0020-two-anchor-cases-and-an-archive.md) for the site grouping only (“Collection 03” is now Case 2).  
**Date:** 2026-12-30

## The situation

Running Small Language Models (SLMs, 0.5B–4B parameters) locally on commodity
edge hardware ($\le 4096\text{ MiB}$ VRAM) is frequently pitched as a cheaper,
safer alternative to cloud LLM APIs. Meanwhile, the sibling repository
[`AndersonTavares0/llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench)
(MIT licence) already collected physical hardware telemetry, quantization
benchmarks, KV-cache scaling sweeps, JSON grammar adherence tests, and
tool-calling trials on a dedicated NVIDIA GeForce GTX 1050 Ti (4096 MiB GDDR5,
112 GB/s, 75 W TDP, Proxmox VE CT 108, `llama.cpp b12024`).

Raw hardware benchmarks alone do not answer an engineering manager's decision:
**does running a local SLM actually pay off for a real business workload, when
is multi-agent orchestration worse than a single structured call, and do we
even need a chatbot?**

This record fixes the provenance contract, worked business scenario, economic
assumptions, leakage-free predictive ML protocol, and `Go / Conditional / No-Go`
decision rubric for **Project 09 — Edge SLM Viability & Risk Decision Study**
before running the decision engine or publishing any result.

## The decision

### Identity, collection, and repository bridge

- Project directory: `projects/09-slm-viability/`.
- Site slug: `slm-viability`, published under Collection 03 expanded to
  **“Reliability & ML Systems” / “Confiabilidade e Sistemas de ML”** (grouping
  Study 07 and Study 09; `projects/08-pix-descriptive/` remains paused in-repo
  pending upstream BCB Olinda stability per decision `0015`).
- Export contract: `web/src/data/p09.json` (offline-verifiable via
  `web/scripts/export_data.py --check --offline`).
- **Pinned upstream provenance (MIT licence):**
  - Repository: `https://github.com/AndersonTavares0/llm-research-bench`
  - Pinned commit: `d4fbafa025654a6822870e6da178a2d5ce38b504`
  - Primary consolidated dataset: `website/src/data/researchData.json`
    (`SHA-256: 90f3a9f559a3a91c19b2dd3e52f667eac69674e74668a282d351132a28af3a83`)
- **Strict evidence separation (non-negotiable):**
  - `[MEASURED]`: 7 evaluated SLMs (`0.5B`–`4.0B`), 5 measured benchmarks
    (`bm-completion-cap`, `bm-constraint-format`, `bm-tool-calling`,
    `bm-kv-needle`, `bm-offload-layers`), and 21 physical sweep rows.
  - `[PARTIAL]`: `bm-concurrency-slots` (`n = 3` leases, non-equal context) and
    `bm-hotpotqa-pilot` (`n = 15` items). Used only as bounded directional
    evidence with explicit caveats.
  - `[UNMEASURED / READY]`: `bm-defensive-cwe`, `bm-defensive-cve`,
    `bm-defensive-chatbot` are explicitly marked unmeasured in upstream
    metadata; they are **never** cited as measured safety scores and are
    treated as an unverified risk boundary.
  - `[SCENARIO / ECONOMIC MODEL]`: all cloud prices, electricity tariffs, CapEx
    amortization, ops labor, queueing estimates, and worked business workloads.

### Core decision questions

1. **Pareto viability (Quality × Speed × VRAM):** Which `(model, quantization)`
   configurations on 4096 MiB VRAM are non-dominated after reserving 256 MiB
   for OS/driver headroom (`<= 3840 MiB` safe ceiling)?
2. **Economic break-even (Local Edge vs. Cloud API):** For a realistic worked
   enterprise demand (**VarejoSul Ops**, a hypothetical mid-size Brazilian
   e-commerce/logistics operator processing **15,000 tickets/month** ≈
   **21.75 M tokens/month**: 1,200 input + 250 output tokens per ticket, 3×
   peak burst) and across a **5 M–500 M tokens/month** sweep, when does a local
   4 GB node beat budget cloud APIs — and when does cloud still win once
   engineering maintenance (`h_eng * r_eng`) and error rework are priced?
3. **Single-pass vs. Multi-agent orchestration:** Using measured grammar
   adherence (`30/30` strict JSON Schema vs. `18/30` unconstrained
   `json_object`), tool-calling reliability (`18/18` native vs. `2–8/18`
   JSON-mediated), and 4 GB VRAM slot scaling, when does a 3-step multi-agent
   chain compound latency ($k\times$), token cost, and failure probability
   ($1 - p^k$) enough to lose to a single structured call?
4. **Do we even need a chatbot?** Comparing an open-ended interactive
   multi-user chatbot ($C \ge 5$ concurrent users, $L_{\text{ctx}} \ge 4096$,
   $p_{95} \le 4\text{ s}$) against deterministic internal batch triage /
   structured JSON extraction under the 4 GB VRAM queueing envelope.
5. **Generic model vs. specialist models vs. orchestrator/cascade routing:**
   On 4096 MiB VRAM, loading multiple 2B–3B specialists simultaneously causes
   OOM or disk/PCIe cold-swap penalties, whereas a **tiered cascade** (tiny
   `0.5B` / deterministic classifier handling easy cases + escalating only the
   hard tail to either 1 resident `2B–3B` SLM or a cloud API) stays inside the
   memory envelope and can cut cost/latency without paying multi-agent swap
   overhead. Project 09 models this explicitly (single generic SLM vs.
   specialist/tiny model vs. multi-specialist swap vs. hybrid edge-to-cloud
   cascade).
6. **Why build a custom decision model / SLM instead of `n8n` (low-code
   automation) for triage or chatbots?**
   Most real-world teams do **not** need a custom ML stack or free-form LLM
   chatbot: a deterministic decision tree / workflow tool like `n8n` calling a
   budget cloud API handles low-to-medium volume with faster delivery and zero
   GPU ops. A custom local decision model + SLM is justified only when one or
   more binding constraints hold: strict air-gap/LGPD zero-egress, sub-second
   deterministic routing/auditability under CI version control, or high-volume
   cost/latency regimes past break-even. For customer-facing chatbots, a
   **deterministic decision-model router** (intent classification + fixed
   state-machine flows) avoids hallucination on 80%+ of routine queries and
   restricts LLM generation to guarded fallback paths.

### Dated reference pricing table (accessed 2026-12-30 UTC)

All economic inputs are versioned in `projects/09-slm-viability/` with primary
sources and varied in Monte Carlo sensitivity (`N = 10,000`, fixed seed `42`):

- **Cloud budget APIs (USD per 1M tokens, standard non-cached):**
  - Google `gemini-2.5-flash-lite`: `$0.10` input / `$0.40` output (`ai.google.dev/gemini-api/docs/pricing`)
  - Anthropic `claude-haiku-5-5` ($\le 100\text{K}$ ctx): `$0.10` input / `$0.50` output (`anthropic.com/pricing`)
  - OpenAI `gpt-4o-mini`: `$0.15` input / `$0.60` output (`openai.com/api/pricing`)
  - OpenAI `gpt-5.4-mini` (higher mini tier): `$0.75` input / `$4.50` output (`platform.openai.com/docs/pricing`)
- **Electricity tariffs:**
  - Brazil commercial pure tariff (`ELETRO12_CEETCOM12`, ANEEL/Ipeadata):
    `R$ 0.815/kWh` (`~$0.144/kWh` at Dec 2026 PTAX `R$ 5.6691/USD`), noting
    that all-in taxed invoices commonly exceed `R$ 1.00–1.20/kWh`
    (`$0.18–$0.21/kWh`).
  - US commercial reference (EIA Table 5.3, Oct 2026 prelim.): `$0.1406/kWh`.
- **Edge node CapEx & power:**
  - Refurbished host + used GTX 1050 Ti: `$220–$320` (base `$270`), amortized
    straight-line over 36 months (`$7.50/month`).
  - Full-system power envelope (engineering estimate, not wall-meter measured):
    `40 W` idle / `135 W` inference load (GPU 75 W TDP).
- **Sensitivity & Monte Carlo bounds:** API prices `±50%`, electricity `±30%`,
  utilization `10%–80%`, ops maintenance `0–8 h/month` at `$25–$100/hr`
  (including an explicit `0 h/mo` hobby/sunk-ops slice vs. burdened enterprise
  ops).

### Architecture: dbt + Python decision/ML engine

- **dbt layer (`projects/01-retail-analytics/dbt_project/`):**
  - Raw tables (`raw.slm_models`, `raw.slm_benchmarks`, `raw.slm_sweeps`,
    `raw.slm_cost_tariffs`) loaded as `TEXT` (decision `0001`).
  - Staging views (`stg_slm_models`, `stg_slm_benchmarks`, `stg_slm_sweeps`,
    `stg_slm_cost_tariffs`) using `safe_cast.sql` (adding `safe_boolean`).
  - Marts (`mart_slm_pareto_frontier`, `mart_slm_sweep_envelope`,
    `mart_slm_tco_baseline`) with primary-key contracts (`unique`, `not_null`),
    singular tests (`assert_slm_vram_within_physical_ceiling`,
    `assert_slm_positive_throughput`, `assert_slm_provenance_sha256_valid`),
    and unit tests (`_slm__unit_tests.yml`).
  - All `stg_slm_*+` models added to `CI_EXCLUDE` in `tasks.py` so `dbt-ci` on
    the synthetic Olist fixture stays clean.
- **Leakage-free predictive ML model (`src/slm_viability/predict.py`):**
  - Predicts `vram_peak_mib` and $\log(\text{generation\_tok\_s})$ strictly
    from pre-run static features (`parameters_b`, quantization bit-width,
    context length, KV precision, decoding mode) using Leave-One-Out /
    Leave-One-Group-Out CV (`Ridge` baseline vs. regularized tree/linear
    comparison), reporting out-of-fold MAE, RMSE, $R^2$, and an empirical
    upper residual quantile ($\Delta_{\text{OOM}}$) for safe VRAM budgeting.
  - Because `n` is small (7 evaluated models, 21 sweep rows), the model is
    explicitly reported as a **small-sample engineering estimator with wide
    error margins**, never as a universal hardware law.

### Pre-specified `Go / Conditional / No-Go` rubric (5 scenarios)

1. **VarejoSul Ops — Standard SaaS Triage (15k tickets/mo, 21.75 M tok/mo):**
   Evaluate edge vs. cloud TCO, capacity, and ops burden.
2. **Air-Gapped / LGPD Strict JSON Extraction (single-slot batch, zero egress):**
   `GO` only if strict JSON Schema grammar is enabled (`30/30` measured),
   completion cap is $\ge 512$ tokens, and `vram_peak + margin <= 3840 MiB`.
3. **High-Volume Internal Batch Triage (100 M–500 M tok/mo, single-slot):**
   `GO` only when volume exceeds Monte Carlo break-even $M^*$ AND stays below
   the 70% utilization capacity ceiling; otherwise `CONDITIONAL` or `NO-GO`.
4. **Multi-Agent 3-Step Orchestration on 4 GB Edge:**
   Evaluated on compounded latency ($k\times$), KV-cache pressure, and
   compounded step reliability ($p^k$); `NO-GO` for simple triage when a single
   strict-schema call meets the task.
5. **Interactive Multi-User Customer Chatbot ($C \ge 5$ concurrent, $4\text{K}+$ ctx, $\le 4\text{ s}$ SLA):**
   `NO-GO` on 4 GB edge (bandwidth/queueing collapse, OOM cliff, unmeasured
   defensive chatbot guardrails).
6. **Multi-Specialist Orchestrator vs. Hybrid Edge-to-Cloud Cascade:**
   Co-residing 3+ `2B–3B` specialists on 4 GB VRAM is `NO-GO` (exceeds
   `3840 MiB` safe ceiling, forcing OOM or cold-swap thrashing); a **2-tier
   cascade** (deterministic/tiny `0.5B` router `~621 MiB` + 1 resident `2B`
   specialist or cloud escalation on the hard 15–20% tail) is `CONDITIONAL /
   GO` when escalation rate stays low and routing recall is audited.
7. **Custom Decision Model / SLM vs. `n8n` + Cloud API (Build vs. Orchestrate):**
   For standard SaaS workflows under break-even volume with no data-egress
   ban, **`n8n` + deterministic rules + 1 budget cloud API call** is `GO`
   (cheaper, faster to ship, zero GPU maintenance). Custom code + local SLM is
   `GO` only under air-gap/LGPD compliance, strict CI-tested auditability, or
   high-volume saturation beyond cloud break-even.

## What it costs

- **Single physical GPU testbed.** All `[MEASURED]` numbers come from one GTX
  1050 Ti (Pascal, 4096 MiB GDDR5, no Tensor Cores). Conclusions do not
  transfer directly to RTX 30/40-series, Apple Silicon, or datacenter GPUs.
- **Worked business case is hypothetical.** *VarejoSul Ops* is an explicit
  decision scenario to make costs and capacity concrete; it is not a real
  company's production log.
- **Small sample for ML regression.** With 7 models and 21 sweep rows, CV
  estimators illustrate leakage-free methodology and OOM margin calibration,
  not high-precision generalisation across unseen architectures.
- **Unmeasured safety tracks stay unmeasured.** Defensive CWE/CVE/AppSec
  benchmarks in `llm-research-bench` are `ready` (not yet measured on GPU), so
  security-critical deployments remain `NO-GO` until measured.
- **Prices move quickly.** Cloud API rates and Brazilian electricity taxes
  change frequently; the dated tariff table and `±50%` / `±30%` sensitivity
  bands mitigate point-in-time drift but do not eliminate it.
