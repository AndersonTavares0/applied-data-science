# Market and trend research: what junior infrastructure, cloud and DevOps roles ask for in Brazil

**Status:** Research notes, not a published report. Compiled 2026-12-30 against repository `main` (`ea44ffe`).  
**Scope fixed before reading results:** primary market = junior/internship infrastructure, cloud and DevOps roles in Brazil (remote/hybrid); data/analytics engineering and international reports are comparison points; window = 12–18 months (mostly 2025–2026 publications); output limited to one next-project recommendation plus at most three stack or artifact adjustments.  
**Access date for all URLs unless stated:** 2026-12-30.  
**Tags:** **[primary]** = the source's own results/documentation; **[secondary]** = a compilation or commentary that cites the primary source; **[sample]** = a job posting inspected directly for this note; **[repo]** = verified in this repository; **[NOT VERIFIED]** = not confirmed at a primary source.

---

## Summary

The evidence points in one direction: for the target roles, **Linux + Git + Docker + CI/CD + one cloud + scripting** is the expected baseline, while **Terraform/IaC, Kubernetes, observability and recovery evidence** separate a junior candidate from a tutorial-only portfolio. Survey and platform-engineering reports also describe a market moving toward platform engineering, observability, reliability, FinOps and AI-assisted operations, but those reports are not a job-skills census and must not be read as literal hiring requirements.

The repository already demonstrates a tested PostgreSQL/dbt/Python pipeline, GitHub Actions CI, an offline JSON data contract, a backup/restore drill and scheduled open-data refreshes. Its visible gaps are **cloud deployment, Terraform/IaC, Kubernetes and observability/SLO instrumentation**. Adding another descriptive data study (Pix) would strengthen the data-science story, but would not close those gaps for the stated target roles. That is why the next project should be an applied study **about the reliability and reproducibility of this pipeline itself**, instrumented with the missing operational evidence.

---

## 1. Method and limits

Evidence was gathered in three layers:

1. **Primary global surveys and reports:** Stack Overflow Developer Survey 2026, CNCF Annual Cloud Native Survey 2025 (published January 2026), DORA 2025 and DORA's 2026 ROI report, and the 2026 InfoQ Cloud and DevOps trends report.
2. **Brazilian salary and recruiting guides:** Robert Half, Michael Page and secondary compilations (Shark IT, CAGED-based summaries). These use different populations, contract types (CLT vs PJ) and role levels.
3. **A convenience sample of 18 Brazilian junior or internship job postings** collected on 2026-12-29/30 from Gupy, Sólides, InHire and job aggregators. Some pages were closed by access time or had no publication date. The sample is manual, small and purposive; it is not a random or exhaustive labour-market sample and no prevalence estimate should be inferred from it.

Limitations:

- Surveys are self-selected and global; they are not Brazil-specific and do not measure hiring probability.
- Salary guides over-represent medium/large companies and often report a role's full range, not entry-level pay.
- Job descriptions can be stale, duplicated or aspirational; requirements listed as "differential" are not mandatory.
- Trend reports reflect expert opinion and vendor research; they describe direction of travel, not verified causality.
- No causal claim is made about skills causing hiring outcomes, nor about AI changing junior hiring.

---

## 2. Global signals

### 2.1 Stack Overflow 2026: the baseline is containers, PostgreSQL and one cloud provider

The [2026 Developer Survey](https://survey.stackoverflow.co/2026/technology/data/cloud-plat) collected 30,903 responses across 169 countries. Relevant cloud-and-tooling figures (10,889 respondents to the cloud question):

| Technology | Used in past year | Wanted next year |
|---|---:|---:|
| Docker / Docker Compose | 59.1% | 38.4% |
| AWS | 41.8% | 24.1% |
| Kubernetes | 26.0% | 21.6% |
| Terraform | 18.3% | — |
| Ansible | 12.0% | — |
| OpenTofu | 3.6% | — |
| Pulumi | 2.0% | — |

PostgreSQL is the most used database (57.9%, n = 12,061) and the most admired (62.3%). Python (58.0%), SQL and Bash/Shell (51.3%) sit in the core language list. AI use is now ordinary day-to-day tooling (83% of 17,464 respondents use at least one AI tool at work), but only 19.9% report using AI for deployment/production operations, which remains a human-owned, verification-heavy area.

**Reading:** Docker and relational databases are table stakes; AWS is the most visible cloud in the survey; Kubernetes and Terraform appear in a large minority of all developers and are likely much higher among infrastructure job postings. The survey is not role-filtered, so these numbers are context, not a requirement list.

### 2.2 CNCF 2025 (published January 2026): Kubernetes is production infrastructure; culture is the bottleneck

The [CNCF Annual Cloud Native Survey 2025](https://cncf.io/announcements/2026/01/20/kubernetes-established-as-the-de-facto-operating-system-for-ai-as-production-use-hits-82-in-2025-cncf-annual-cloud-native-survey) (628 respondents, fielded September 2025) reports:

- 98% of surveyed organisations use cloud-native techniques at least somewhere; production Kubernetes among container users rose to **82%** (66% in 2023).
- **66%** of organisations use Kubernetes to host generative-AI workloads, though many still consume pre-trained models rather than train them.
- GitOps is a maturity marker: **58%** of "cloud-native innovators" use GitOps principles extensively, versus **23%** of adopters.
- The top container challenge is now organisational: **47%** cite culture change with development teams, ahead of lack of training (36%), security (36%) and complexity (34%).
- Kubernetes, Helm and etcd sit at 81–87% production use; Prometheus reaches 77%. OpenTelemetry is the second-highest-velocity CNCF project.

**Reading:** being able to automate, observe and hand over infrastructure matters more than knowing a single tool; GitOps/observability/platform practices are maturity signals. CNCF respondents are cloud-native community/end-user organisations, so the percentages are not a random sample of Brazilian employers.

### 2.3 DORA 2025 and 2026 ROI: platform quality and verification are the multipliers

[DORA's 2025 State of AI-Assisted Software Development report](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) (nearly 5,000 respondents, fielded June–July 2025) reports that **90% of organisations have adopted platform engineering**, and that a high-quality internal platform correlates with better outcomes from AI adoption. AI adoption is associated with higher throughput, but also with higher instability and rework; the report adds rework rate as a delivery metric.

The [DORA ROI report (2026)](https://dora.dev/ai/roi/report) frames AI returns as a J-curve: teams pay a learning cost, a **verification tax** (reviewing more generated code) and a pipeline-adaptation cost before value shows up. The organisations that benefit have strong foundations in version control, testing, CI/CD, platform quality and observability. DORA measures software delivery and organisational practices, not individual junior skill requirements; it is evidence that reliability and verification practices are valued, not a hiring checklist.

### 2.4 InfoQ Cloud and DevOps Trends 2026: platform engineering, observability and FinOps

The [InfoQ Cloud and DevOps Trends Report 2026](https://infoq.com/articles/cloud-devops-trends-2026) (expert practitioner report, not a survey) places AI infrastructure, AI gateways, platform engineering and Model Context Protocol in the early-majority/mainstream discussion, and highlights FinOps for AI/tokenomics, resilience, observability, security and data sovereignty. The report's platform-engineering panel describes platform work as a stabilised discipline that is now being asked to provide AI-ready paths rather than only provision cloud resources.

**Reading:** "platform engineering" in job titles may still be mostly mid/senior in Brazil, but the underlying practices — paved paths, self-service, observability, cost awareness, security — increasingly shape what infrastructure teams value.

---

## 3. Brazil: salaries are heterogeneous; job requirements are more consistent

### 3.1 Salary signals (weak evidence, not a benchmark)

- **Robert Half Guia Salarial 2027** ([role page](https://roberthalf.com/br/pt/vagas-detalhes/analista-de-devops), consulted 2026-12) lists **Analista de DevOps** at **R$ 14,850–24,800/month** (25th–75th percentile, national average). That is a role-level figure, not a junior-entry salary.
- **Michael Page Guia Salarial 2027** ([PDF mirror](https://fenati.org.br/wp-content/uploads/2026/10/mp-br-salary-guide-tecnologia-pt-br.pdf)) publishes senior DevOps/cloud bands (e.g., DevOps sênior R$ 15,000–24,000/month across medium/large companies), not junior entry.
- **Shark IT Guia 2026/2027** ([secondary compilation](https://sharkit.com.br/guia-salarios-ti-2026-2027), citing Robert Half/Glassdoor/Indeed/its own base) gives junior bands around **R$ 5–8k** for DevOps/SRE and cloud specialists and **R$ 3.5–6k** for infrastructure analysts.
- A **CAGED-based summary** ([Jobs Search](https://jobs.bridglabs.com/calculadora-salario/infraestrutura-e-devops)) reports a median of about **R$ 3.5k** (IQR R$ 2.4–5.1k) for junior infrastructure/DevOps formal admissions. CAGED excludes PJ/informal work and uses broad CBO categories that do not map cleanly to "DevOps".

**Reading:** junior pay signals cluster roughly in the **R$ 3.5k–8k/month** range, varying by contract, company size and source; guide figures for "Analista de DevOps" at R$ 14k+ should not be presented as junior salary. Salary is not used to choose the next project.

### 3.2 Convenience sample of 18 junior/internship postings

All rows were inspected on 2026-12-29/30. "Closed" means the page was no longer accepting applications at access time, or the indexed page had been replaced; closed postings are retained only as evidence of stated requirements, not as open vacancies.

| # | Source / role | Level, model, status | Requirements or differentials observed (keywords) |
|---|---|---|---|
| 1 | [Sylision — Analista DevOps Júnior](https://sylision.com/vagas/analista-devops-junior-239) — link unavailable (HTTP 410, re-checked 2026-12-30) | Júnior, remote, posted 2026-09-26; direct page now closed | GitHub Actions, Dockerfile build/size, Linux CLI (processes, permissions, logs), Git (branch/merge/PR); explicitly accepts "projeto próprio público que use Docker e algum serviço de CI" in place of completed degree; Terraform/IaC and cloud certification listed as desirable |
| 2 | [Vetta — Analista DevOps](https://vetta.gupy.io/jobs/13061617) | Júnior, remote, open at access | Linux, Git, CI/CD, cloud (preferably AWS), Docker; GitLab/GitHub Actions, Terraform/IaC, basic Kubernetes, observability (Zabbix/Grafana), scripting Python/Shell/PowerShell as differentials |
| 3 | [Lighthouse — Analista DevOps Júnior](https://remotar.com.br/job/176778/lighthouse/analista-devops-junior) | Júnior, remote (Brazil), PJ; read 2026-12-16 | Azure services and networking, YAML pipelines (Azure DevOps/GitHub Actions), Docker/Compose, Kubernetes/AKS basics, Terraform/Bicep, Linux, Bash/PowerShell, Git |
| 4 | [FitS — Engenheiro DevOps Jr](https://vagando.com.br/vagas/engenheiro-de-devops-jr-fits-1980a2a4-e97c-4c0c-afa2-277232052fc0) | Júnior, Fortaleza/CE, presencial, PJ; posted 2026-10-14 | Linux, Git, Docker, CI/CD, cloud (AWS and/or GCP), Bash/Python; Kubernetes, Terraform/Ansible, GitHub/GitLab/Azure pipelines, observability desirable |
| 5 | [AZAP — DevOps Júnior](https://recrutamentoazapfy.vagas.solides.com.br/vaga/731834) — link unavailable (HTTP 404, re-checked 2026-12-30) | Júnior, hybrid; closed at access | CI/CD (GitHub Actions/GitLab/Jenkins), cloud AWS/Azure, Linux, Git, Docker (academic experience accepted), IaC Terraform/Ansible/CloudFormation, monitoring/observability as differentials |
| 6 | [Fade-UFPE — DevOps Júnior (Edital 083/2026)](https://fade.org.br/devops-junior-cadastro-reserva-edital-083-2026-fade-ufpe) | Júnior, reserve pool; applications closed 2026-08-11 | Terraform/CloudFormation/Ansible, Docker/Compose, Kubernetes notions, CI/CD (GitHub Actions/GitLab CI), Linux + Bash/Python, Git |
| 7 | [EY — Junior AWS Cloud Engineer, Cloud Migration](https://careers.ey.com/ey/job/S%C3%A3o-Paulo-JK-Junior-AWS-Cloud-Engineer-Cloud-Migration-SP-04543-011/1461860533) | Júnior, São Paulo/other locations in Brazil; opened 2026-11-30 | AWS EC2/VPC/S3/IAM, networking/security groups, identity, Terraform/CloudFormation exposure, scripting, AWS certification desirable |
| 8 | [Globo — Analista de Infraestrutura Cloud Junior](https://globo.gupy.io/jobs/9573763) | Júnior, women-only vacancy; open at access | Linux administration (packages, users, processes, logs, system tools), networking, Docker, cloud notions, Git/Ansible desirable |
| 9 | [Movti — Analista de Infraestrutura Júnior](https://movti.com.br/vaga/analista-de-infraestrutura-junior) — link unavailable (HTTP 404, re-checked 2026-12-30) | Júnior, CLT; open at access | Linux and Windows Server troubleshooting, Docker and basic Kubernetes, monitoring/backups, IaC/observability notions, GCP/AWS |
| 10 | [Minsait — Analista de Infraestrutura Jr (Linux)](https://minsait.gupy.io/jobs/10881579) — link unavailable (HTTP 404, re-checked 2026-12-30) | Júnior, open at access | Linux (Ubuntu/Rocky) on-prem and AWS, Zabbix/Grafana, Apache/Nginx, SSL/TLS, ITSM |
| 11 | [Vivo — Analista SRE Junior](https://vivodigital.gupy.io/job/eyJqb2JJZCI6MTMwNzc2OTIsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0=?jobBoardSource=gupy_portal) | Júnior, São Paulo/Curitiba remote; open at access | Kubernetes/OpenShift basics, Linux, SRE concepts, Zabbix/ELK/Datadog, logs/metrics/traces, Python/Shell, Git |
| 12 | [Calriz — SRE Júnior](https://remotar.com.br/job/140240/calriz/sre-junior) | Júnior, remote; updated 2026-10-18 | Linux/Unix, networking, Python/Bash/Shell, Git, Docker/Kubernetes/IaC notions, observability, GCP certification desirable, personal/academic cloud or CI projects valued |
| 13 | [Korp — Estágio DevOps](https://korp.gupy.io/jobs/11477731) | Estágio, open at access | Kubernetes, Docker/containers, OCI, Jenkins, Ansible, Grafana/observability, Linux, CI/CD |
| 14 | [Algar — Estágio em Automações e Infraestrutura](https://algar.gupy.io/jobs/11528476) | Estágio, Uberlândia/MG or remote-friendly; open at access | Linux CLI, containers (Docker/Podman), REST APIs, Git, observability (logs/metrics), CI/CD |
| 15 | [Telcomanager — Estágio DevOps](https://vagas.com.br/vagas/v2628721/estagio-devops-kubernetes-ansible) | Estágio; open at access | Linux, Docker, Ansible/Terraform familiarity, AWS/Kubernetes differentials, English reading |
| 16 | [Norus — Estágio em Infraestrutura e Redes](https://jobleads.com/br/job/estagio-em-infraestrutura-e-redes--florianopolis--e4c180677b14ebb4333cef3ea38de7ff9) | Estágio, Florianópolis presencial; bolsa R$ 2,500 | Linux/Windows, VMs/containers, Proxmox/Docker, Grafana/Zabbix/Prometheus, AWS notions, DNS/DHCP/VLAN |
| 17 | [C&A — Analista Linux Júnior](https://cea.gupy.io/jobs/12816655?jobBoardSource=gupy_public_page) | Júnior, Barueri/SP hybrid; open at access | RHEL, users/permissions/filesystem/processes/systemd/journalctl, networking, Bash, Ansible/Git/Prometheus/Grafana/Docker/K8s/OpenShift/AWS/IaC/Python as differentials |
| 18 | [EAATA Brasil — Analista de Infraestrutura & IA Júnior](https://jobs.portalerp.com/br/vagas/eaata-brasil/analista-de-infraestrutura-ia-junior-eaata-brasil/7165) | Júnior, São Paulo, PJ; published 2026-11-30 | Linux terminal/services/logs/SSH, Docker logs/restart/compose, networking, Bash/Python scripts, security mindset, AI CLI agents; asks candidates to diagnose with evidence and say "não sei" when unsure |

Patterns in this sample:

- **Linux, Git, Docker, CI/CD, one cloud and scripting** appear in almost every posting; they are the entry-level foundation.
- **Terraform/Ansible/IaC, Kubernetes and observability** appear frequently as required, "desirable" or differential items, especially in infrastructure/SRE roles rather than pure internships.
- Several postings explicitly accept **personal or academic projects** as evidence; one accepts a **public project using Docker and CI** as an alternative to a completed degree. Recovery, documentation and incident-handling language (logs, monitoring, troubleshooting, ITSM) also recurs.
- Most roles are concentrated in São Paulo or remote; contracts mix CLT and PJ; internships can pay around R$ 2.5k. No posting mentions "data science" or "Pix"; this sample is about infrastructure/cloud/DevOps roles as scoped.

---

## 4. Gap analysis against this repository **[repo]**

| Signal in postings / reports | What the repository already proves | Gap or opportunity |
|---|---|---|
| Linux, Git, scripting | Python/Bash tooling, Make-free task runner, Git/GitHub Actions workflows | Operations procedures are implicit; make Linux/service troubleshooting and runbook use visible |
| Docker/containers | PostgreSQL 18 in Compose and CI service containers; backup drill uses `postgres:18` container | No application containerisation/Kubernetes; containers are used rather than operated as a platform |
| CI/CD and testing | Three-job CI, 167 Python tests, dbt tests on synthetic fixture, offline JSON contract check, scheduled refreshes | Good baseline; CI does not yet publish operational metrics or run failure/recovery experiments |
| Cloud | Static site on GitHub Pages; no cloud account assumed | No AWS/Azure/GCP infrastructure, deployment or IAM evidence |
| Infrastructure as Code | None | No Terraform/OpenTofu/Ansible code |
| Observability | JSON telemetry artifacts, GitHub step summaries, Focus freshness SLO check, runbook | No metrics/traces/dashboard, no measured detection/recovery times, no alerting loop beyond workflow exit status |
| Recovery evidence | Live `pg_dump`/checksum/`pg_restore`/row-count drill on every PR | Only one failure class; no systematic detection/recovery measurements across the other verification loops |
| Honest evidence culture | Every study states limitations; pre-specified ADRs; negative results kept | A direct differentiator; market postings value evidence and troubleshooting, not only tool names |

---

## 5. Implications for the next cycle and the next project

**Recommendation:** build **Project 07 — Pipeline Reliability & Reproducibility** as an applied, descriptive, pre-specified study of *this* Applied Data Science pipeline, not as a generic DevOps demo. The object of study is scientific/applied (how reproducible and recoverable the pipeline is under controlled conditions); Terraform, observability and failure injection are the method and instrumentation. The study is specified in `docs/decisions/0016-pipeline-reliability-study.md` before any measurements.

It makes sense with the repository name because:

- it measures the reproducibility of the portfolio's own core claim ("reproducible studies on real data");
- it reuses the three verification loops already documented in `docs/architecture.md` (synthetic dbt CI fixture, backup/restore drill + offline contract check, scheduled refresh freshness SLO);
- it publishes data, code, uncertainty and limitations like the other studies, instead of adding an unrelated infrastructure tutorial.

**Pix (Project 07 candidate in ADR `0015`) remains queued** as the next descriptive data study if the portfolio focus returns to Brazilian public data. It is not cancelled, but it does not address the gap between the current repository and the target roles identified here.

**Three stack/artifact adjustments to carry into the cycle:**

1. **Visible Infrastructure as Code:** a small Terraform/AWS module (artifact store + least-privilege IAM + log group) tested in CI with `mock_provider` and validation tests; no real cloud apply unless a sandbox account is explicitly provided, and the mock limitation documented.
2. **Observability and SLO evidence:** instrument the study pipeline with structured metrics and an ephemeral local Prometheus/Grafana stack (or equivalent demonstrated in CI), keeping the focus freshness SLO and adding measured detection/recovery telemetry.
3. **Failure-injection and recovery drills:** a harness covering the three existing verification loops (backup integrity, synthetic fixture schema/contract, freshness SLO breach) with pre-specified metrics and raw results committed as small reproducible artifacts (no Olist/CVM raw data, no credentials).

---

## 6. Sources

**Primary surveys and reports**

- Stack Overflow, *2026 Developer Survey* — technology/cloud data: https://survey.stackoverflow.co/2026/technology/data/cloud-plat ; overview: https://survey.stackoverflow.co/2026
- CNCF / Linux Foundation Research, *Annual Cloud Native Survey 2025* (published 2026-01-20): https://cncf.io/announcements/2026/01/20/kubernetes-established-as-the-de-facto-operating-system-for-ai-as-production-use-hits-82-in-2025-cncf-annual-cloud-native-survey ; report PDF: https://cncf.io/wp-content/uploads/2026/01/CNCF_Annual_Survey_Report_final.pdf
- Google Cloud DORA, *State of AI-Assisted Software Development* (2025): https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
- Google Cloud DORA, *ROI of AI-assisted Software Development* (2026): https://dora.dev/ai/roi/report
- InfoQ, *Cloud and DevOps Trends Report 2026*: https://infoq.com/articles/cloud-devops-trends-2026

**Standards and methodology references**

- ACM SIGSOFT Empirical Standards: https://acmsigsoft.github.io/EmpiricalStandards ; report: https://arxiv.org/abs/2010.03525
- Registered reports in software engineering (Ernst & Baldassarre, 2023): https://pubmed.ncbi.nlm.nih.gov/36937703
- HashiCorp Terraform testing and mocking documentation: https://developer.hashicorp.com/terraform/language/tests/mocking

**Brazilian salary and market sources**

- Robert Half Brasil, Guia Salarial 2027 (Analista de DevOps page): https://roberthalf.com/br/pt/vagas-detalhes/analista-de-devops
- Michael Page, Guia Salarial 2027 — Tecnologia (PDF mirror): https://fenati.org.br/wp-content/uploads/2026/10/mp-br-salary-guide-tecnologia-pt-br.pdf
- Shark IT, Guia de Salários de TI 2026/2027: https://sharkit.com.br/guia-salarios-ti-2026-2027
- Jobs Search, salary summary based on Novo CAGED for infrastructure and DevOps: https://jobs.bridglabs.com/calculadora-salario/infraestrutura-e-devops

**Job postings (convenience sample; URLs and status as in table above)**

- Vetta: https://vetta.gupy.io/jobs/13061617
- Lighthouse: https://remotar.com.br/job/176778/lighthouse/analista-devops-junior
- FitS: https://vagando.com.br/vagas/engenheiro-de-devops-jr-fits-1980a2a4-e97c-4c0c-afa2-277232052fc0
- Fade-UFPE: https://fade.org.br/devops-junior-cadastro-reserva-edital-083-2026-fade-ufpe
- EY: https://careers.ey.com/ey/job/S%C3%A3o-Paulo-JK-Junior-AWS-Cloud-Engineer-Cloud-Migration-SP-04543-011/1461860533
- Globo: https://globo.gupy.io/jobs/9573763
- Movti: https://movti.com.br/vaga/analista-de-infraestrutura-junior — unavailable (HTTP 404, re-checked 2026-12-30)
- Minsait: https://minsait.gupy.io/jobs/10881579 — unavailable (HTTP 404, re-checked 2026-12-30)
- Vivo: https://vivodigital.gupy.io/job/eyJqb2JJZCI6MTMwNzc2OTIsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0=?jobBoardSource=gupy_portal
- Calriz: https://remotar.com.br/job/140240/calriz/sre-junior
- Korp: https://korp.gupy.io/jobs/11477731
- Algar: https://algar.gupy.io/jobs/11528476
- Telcomanager: https://vagas.com.br/vagas/v2628721/estagio-devops-kubernetes-ansible
- Norus: https://jobleads.com/br/job/estagio-em-infraestrutura-e-redes--florianopolis--e4c180677b14ebb4333cef3ea38de7ff9
- C&A: https://cea.gupy.io/jobs/12816655?jobBoardSource=gupy_public_page
- EAATA: https://jobs.portalerp.com/br/vagas/eaata-brasil/analista-de-infraestrutura-ia-junior-eaata-brasil/7165
