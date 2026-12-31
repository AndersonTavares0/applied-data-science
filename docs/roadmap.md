# Roadmap — Reformulação do portfólio Applied Data Science

**Status:** plano vivo · iniciado em 2026-12-30  
**Objetivo:** transformar o portfólio em uma vitrine de engenharia de dados/ML e
confiabilidade, organizada em **2 casos âncora + arquivo metodológico**, com
números rastreáveis, limites explícitos, apresentação editorial forte e CI que
verifique garantias reais em vez de apenas ficar verde.

## Princípios que governam todas as ondas

1. **Decisão primeiro, evidência e método como prova.** Tese, consequência e
   limite vêm antes do detalhe estatístico.
2. **Nada de número sem artefato.** Todo valor publicado deve sair de JSON, SQL,
   relatório ou script comprometido; se não houver origem, corrigir ou remover.
3. **Separar evidência de cenário.** `measured`, `partial`, `ready` e `scenario`
   permanecem distintos; hardware não disponível vira limitação declarada, não
   dado inventado.
4. **PRs temáticos e CI significado.** Sem commit direto em `main`; cada onda
   entra por PR com checks verdes que exercitam caminhos reais.
5. **Evoluir a identidade editorial, não substituí-la.** Operational Evidence
   Atlas documentado em `DESIGN.md`; toda edição de UI passa pelo `impeccable`.

## O que fazer, como e com o quê

| Onda | O que fazer | Como fazer | Com o quê (recursos/ferramentas) | Entregável / gate |
|---|---|---|---|---|
| **0. Fundação** | Consolidar auditorias, decisões, produto, design system e roadmap. | Fechar achados das auditorias; registrar verdade de produto e sistema visual; transformar achados em backlog priorizado. | `question`/T3 interativo; skill `impeccable` (`context`, `init`, `document`, `doctor`); `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`; subagentes de auditoria; `docs/decisions/`. | `PRODUCT.md` + `DESIGN.md` + design.json válidos; `doctor` reconhece base; roadmap aprovado. |
| **1. Verdade e protocolo** | Corrigir contradições publicadas e falhas de protocolo em Olist 01–04, 05–06, 07, 08 e P09. | Agentes temáticos em arquivos disjuntos; testes de regressão; atualizar copy EN/PT, docs, ADRs e artefatos; qualificar histórico onde não há nova medição. Principais itens: MG 2,69%; promessa por lane; multi-vendedor vs multi-estado; categoria vazia/gap de frete; resumo P03; Champions 1.065; P05 headline/sensibilidade/comandos; P06 atrito por grupo/company-years/placebo; P07 invalidez, ambiente, escopo sintético; P08 fora da vitrine; P09 proveniência `system_metrics` vs trials empíricos, gates reais, incerteza binomial, TCO/simulador/gráficos. | Subagentes de implementação; `.venv/bin/pytest`, `ruff`, `export_data.py --check --offline`, `tasks.py slm-analyze --check`, `dbt parse`, `npm run typecheck && npm run build`; SQL/dbt/Python/TS; `web/src/data/*.json`; testes de copy/contrato. Sem PostgreSQL/Docker local: o que exigir regeneração real de `p01`/`p02` fica explicitamente pendente, sem edição manual enganosa. | PR temático 1; suíte Python/ruff/build verdes; regressões novas; nenhuma alegação P0 sem correção ou pendência declarada. |
| **2. P09 com rigor e expansão** | Fechar a expansão analítica do P09 usando apenas dados fixados e cenários rotulados. | Separar distribuição dos trials empíricos e `system_metrics`; usar os 21 sweeps para capacidade/offload/concorrência; ICs/bootstrap; rework/qualidade como cenário; descontos batch/cache; break-even multi-nó e sensibilidade da cascata; cenário tarifário datado **só após verificar fonte primária**; cenário de hardware alternativo marcado como não medido; atualizar relatório, `p09.json`, copy PT/EN e simulador. | `projects/09-slm-viability/` (Python); `researchData.json` + snapshots SHA; `../llm-research-bench` como fonte de proveniência; `analyze.py --check`; `export_data.py`; testes P09; skill `scientific-visualization` para figuras; revisão cética de cada cenário. | Relatório regenerado e versionado; `p09.json` com proveniência/benchmarks/limitações; simulador e TCO coerentes com os artefatos; ADR atualizada. |
| **3. Nova IA e narrativa** | Reorganizar o site em 2 casos âncora + arquivo + método. | **Antes de codar:** rodar `critique` + `audit` baseline com dois assessments independentes (A design review, B detector + browser) e salvar snapshots; `shape` por superfície; `concept-seed` code-led para escolher estruturas com o usuário. **Depois:** home com tese + 2 dossiês + faixa de arquivo + prova; Caso Olist em 4 capítulos; Caso Reliability com módulos 07/09 sem KPI combinado; `/archive` para 05–06; `/method` para pipeline/evidência/reprodução/limitações/status do 08; `/about` alinhado a estudante de dados focado em engenharia/ML e confiabilidade; preservar todas as rotas antigas como registros/âncoras; EN padrão + PT em paridade. | `impeccable` (`critique`, `audit`, `shape`, `new-work`, `concept-seed`, `live`/`generate` com Vite local), skills `frontend-design`, `web-design-guidelines`, `vercel-react-best-practices`; subagentes para conteúdo EN/PT e rotas; `web/src/content/*`, `spa-fallback.mjs`, `App.tsx`, `export_data.py`, testes de copy/contrato; `idea` → `decision` em ADR nova. | Páginas novas e casos reescritos; todas as URLs antigas funcionando; shells EN/PT novos; paridade numérica testada; baseline `critique`/`audit` registrado. |
| **4. Visual, acessibilidade, mobile e performance** | Corrigir o sistema visual e a experiência de leitura em todos os tamanhos. | Corrigir tokens Tailwind para canais RGB (fazer `bg-late/10`, `ring-brand/30` existirem); tirar `role="img"` de controles/listas; uma figura principal por caso; TOC mobile antes da figura; foco/trap em palette e menu mobile; alvos ≥44px; labels de gráfico ≥11–12px; tabelas responsivas/focáveis; sliders com `aria-valuetext` e `aria-live` só no veredito; lazy de JSON/bundles por slug; metadata única, canonical/`og:url`/404 `noindex`/hreflang/sitemap; remover conteúdo/componentes mortos. | `impeccable` (`craft-floor.md` antes de editar, `layout`, `typeset`, `clarify`, `adapt`, `optimize`, `harden`, `polish`, `live`/`generate`, `detect --json`, `first-viewport`, finish reviewer, `document` final); skills `web-design-guidelines`, `fix-layout-shift`, `animation-performance`, `scientific-visualization`; `vite`, browser/preview, `npm run typecheck && build`; testes de rotas/metadata/a11y. | Auditoria técnica alvo ≥16/20; crítica alvo ≥28/40 (banda Good) e zero P0/P1; capturas desktop/mobile revisadas; `DESIGN.md` atualizado com o sistema resultante. |
| **5. CI/CD com garantias reais** | Fechar os buracos em que CI verde não prova correção. | **P0:** job de integração com PostgreSQL/fixture representativa rodando pipeline + `web-export --check` incluindo `p01`/`p05`; `dbt build` de todos os modelos no PR (incluindo 05/06/08/09, unit tests/singulares); `publish` só após CI do mesmo commit, restrito a `main`, permissões mínimas, `persist-credentials: false`, actions pinadas por SHA, smoke de `dist` antes do deploy. **P1:** backup/restore comparar schema/checksum/colunas e não só contagem; refresh workflows chamarem scripts testados e falharem em vazio/resíduo; validar N esperado de trials P07 e recalcular resumo do CSV; job de reprodução de relatórios com `git diff --exit-code`; Playwright + axe + link checker + validação de shells/metadata; expandir guardas de copy/números (casefold, todos os arquivos públicos, schema dos JSONs); Dependabot npm/terraform; `npm audit`/`pip-audit`; fixture edge cases; SHA-256 de downloads; `doctor --strict`; relationships dbt; build web no estágio RQ1; CODEOWNERS/branch protection. | `.github/workflows/ci.yml`, `publish.yml`, `refresh-*.yml`, `study-reliability.yml`; Docker/Postgres em service container no CI; Node 22; `pytest`, `ruff`, `dbt`, `export_data.py`, `spa-fallback`; Playwright + `@axe-core/playwright`; link checker; `zod`/JSON schema; Dependabot; GitHub settings via `gh`; `tasks.py`. | CI com checks significativos e verdes; `publish` dependente do CI; PR que quebra número/rota/a11y falha de verdade; relatório de riscos e gates documentado. |
| **6. Fechamento, documentação e publicação** | Consolidar decisões, docs e fechar os PRs com CI verde. | Atualizar ADRs (0017–0021+), `docs/metrics.md`, READMEs, contagem de testes, `docs/roadmap.md` e releases; verificar que nenhum caveat foi removido; merge dos PRs temáticos em ordem; conferir deploy GitHub Pages e shells EN/PT; limpar arquivos temporários. | `gh` CLI, PRs temáticos, `git diff --check`, `.venv` completo, `npm`, actions; `impeccable doctor` e `critique` final; links de artefatos. | `main` atualizada por merge de PRs; site publicado coerente; todos os critérios de aceite abaixo atendidos. |

## Inventário de recursos ("com o quê")

### Skills e agentes de design

- **`impeccable`**: `context`, `init`, `document`, `doctor` (base pronta); depois
  `critique`, `audit`, `shape`, `new-work`, `concept-seed`, `live`/`generate`,
  `polish`/`layout`/`typeset`/`clarify`/`adapt`/`optimize`/`harden`,
  `first-viewport`, `detect`, finish reviewer/documenter.
- **`frontend-design`**, **`web-design-guidelines`**,
  **`vercel-react-best-practices`**, **`fix-layout-shift`**,
  **`animation-performance`**, **`scientific-visualization`**.
- **Subagentes**: auditorias científicas/UX/CI/CD, implementação por arquivos
  disjuntos, Assessment A/B do `critique`, conteúdo EN/PT, QA e revisão final.
- **Interação**: `question`/T3 para decisões, `live`/`generate` com Vite local
  e Aceitar/Descartar; browser/preview para screenshots e evidência.

### Ferramentas locais e limitações

- **Disponíveis:** Python `.venv` (`pytest`, `ruff`), SQL/dbt (`dbt parse`),
  Node 22 (`npm run typecheck/build`), Vite, `git`, `gh`, leitura do repositório
  irmão `../llm-research-bench`.
- **Indisponíveis localmente:** Docker, `uv`, PostgreSQL real em `5433`, GPU
  para novas medições. Por isso: `dbt build` real só no CI; correções que
  dependem de regenerar `p01`/`p02` do banco real precisam de job de integração
  ou ficam marcadas como pendentes; nenhuma nova medição física será inventada.
- **Bloqueado no upstream:** BCB Olinda/Pix (08) — apenas nota de status;
  `refresh-pix.yml` não deve falhar/agendar como se estivesse ativo.
- **Externo:** tarifas preços só entram com fonte primária datada e verificada.

### Ambientes e verificação

- Cada onda roda em branch própria (`fix/portfolio-truth-rigor`,
  `feat/p09-rigor-expansion`, `feat/case-first-portfolio`,
  `feat/impeccable-visual-a11y`, `chore/ci-meaningful-gates`), com PR temático.
- Gate mínimo local por PR: `pytest -q`, `ruff check .`,
  `ruff format --check .`, `export_data.py --check --offline`,
  `tasks.py slm-analyze --check` quando P09 mudar, `dbt parse`, e
  `npm run typecheck && npm run build` em `web/`.
- Gate de CI: os checks acima + `dbt build` com fixture/serviço, integração
  p01/p05, Playwright/axe/link check, reprodução de relatórios e publish
  dependente do CI.
- Acessibilidade/visual: `impeccable detect --json`, `first-viewport` desktop e
  mobile, `critique`/`audit` antes e depois, capturas revisadas em 390px e
  desktop; axe/Playwright no CI.

## Critérios de aceite finais

1. **Verdade:** todos os P0/P1 conhecidos fechados; todo número publicado tem
   origem rastreável; P0 sem correção tem pendência explícita (ex.: DB/GPU).
2. **Produto:** casa mostra tese + 2 casos âncora + arquivo + prova; Olist é um
   caso coeso de 4 capítulos; Reliability tem 2 módulos sem KPI combinado;
   05–06 estão no arquivo; 08 fora da vitrine com status.
3. **Rotas e i18n:** todas as URLs antigas funcionam; `/archive` e `/method` têm
   shells EN/PT; paridade EN/PT testada; metadados/SEO corretos no HTML estático.
4. **Design e acessibilidade:** identidade Operational Evidence Atlas preservada
   e documentada; nenhum controle dentro de `role="img"`; foco, teclado, alvos,
   contraste e tabelas alternativas verificados; mobile sem texto ilegível ou
   overflow essencial.
5. **Performance:** lazy de dados/bundles por caso; build sem warnings críticos;
   sem layout shift evidente nos gráficos.
6. **CI/CD:** `publish` só depois de CI verde no mesmo commit; `dbt build` e
   export real exercitados; testes de copy/artefato/rota/a11y falham quando o
   número ou a rota quebra; Dependabot/actions pinadas e auditoria de
   dependências.
7. **Documentação:** ADRs e `docs/metrics.md` atualizados para toda mudança de
   definição/escopo; READMEs e contagem de testes corretos; limitações mantidas.

## Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Correções de P01/P02 dependerem de PostgreSQL/dados ausentes localmente | Implementar SQL/scripts/testes e rodar em job de integração no CI; não editar JSON manualmente; declarar pendência. |
| Diff grande misturando correção, redesign e CI | PRs temáticos por onda; commits claros; validação e screenshots por fase. |
| Agentes concorrentes editarem o mesmo arquivo | Arquivos disjuntos por agente; integração e teste na árvore principal antes do PR. |
| Excesso de claim ou perda de caveat no redesign | Testes de copy/claims + revisão de `docs/metrics.md`/ADRs + `critique`/`audit` com snapshot. |
| Sites estáticos com rotas novas quebrando em deep link | Atualizar `spa-fallback.mjs`, gerar shells EN/PT, testar rota direta/404/canonical no CI. |
| `impeccable doctor` pendente (compactação do DESIGN.md e hook) | Decidir explicitamente: `design-compact --write` e `impeccable update` ou `hooks off`; não silenciar sem escolha. |

## Status de execução — 2026-12-30

- **Onda 1 concluída:** PR #101 (verdade/protocolo de Olist 01–04, 05–06, 07, 08 e P09), 4/4 checks verdes.
- **Onda 0 concluída:** PR #102 (PRODUCT.md, DESIGN.md, design.json, roadmap e baseline critique 29/40).
- **Ondas 3–4 concluídas:** PR #103 (home/casos/arquivo/método, narrativa e copy EN/PT, acessibilidade, tokens RGB, gráficos com fallback, SEO/shells/sitemap).
- **Onda 2 concluída:** a separação entre trials e `system_metrics`, os intervalos, os cenários de TCO e a estimativa multi-nó entraram nos PRs #100 e #101 e estão na [ADR 0018](decisions/0018-p09-critical-review-corrections.md).
- **Onda 5, primeira entrega:** PR #104 (publish após CI no mesmo SHA, actions pinadas, `verify_dist.mjs`, npm audit, Dependabot, `slm-dbt-ci`, validação de trials/backup/fixture, guardas de copy).
- **Validação em dados reais:** a revisão Olist fixada foi carregada localmente em PostgreSQL 18 via Podman. O build de Olist passou com 21 modelos e 99 testes. P01 foi regenerado com `uncategorized` e P02 foi retreinado com o contrato cíclico e de valores ausentes. P03 foi reajustado com normalização de acentos e revisão dos rótulos nos modelos de quatro e seis tópicos ([ADR 0019](decisions/0019-relabel-refit-complaint-topics.md)).
- **Integração no CI:** o `dbt-ci` carrega fixtures sintéticas de P01, P05, P06 e P08 pelos loaders de cada projeto e roda os 35 modelos com todos os seus testes (211 de dados e 5 unitários); os 7 modelos de P09 rodam no `slm-dbt-ci`. O `ci-exports` executa as exportações que dependem do banco (`p01`, `p05` e as entradas de análise de P05, P06 e P08) e compara a estrutura de `p01`, `p05` e do scorecard do Focus com os arquivos versionados. Os valores publicados não são conferidos no CI, porque exigem os dados reais. A checagem de acessibilidade com Playwright/axe roda no job do site em todas as rotas, nos temas claro e escuro.
- **Estrutura do portfólio registrada:** a [ADR 0020](decisions/0020-two-anchor-cases-and-an-archive.md) fixa dois casos âncora mais arquivo, como pedia a Onda 3. O README e os textos EN/PT do site usam agora os nomes Caso 1, Caso 2 e Arquivo.
- **Onda 5, auditorias:** o CI audita as dependências Python (`audit-python`), refaz os relatórios de P07 e P09 a partir da evidência versionada (`ci-reports`) e confere que os links para o repositório apontam para arquivos existentes. Os links externos são conferidos toda semana, fora dos PRs. Os relatórios de P01 a P06 dependem de dados que não são redistribuídos e não são refeitos no CI.
- **Limites e bloqueios:** P07 segue como medição histórica; P09 segue com medições fixadas, sem novo benchmark físico de chatbot. A coleta do P08 para dezembro de 2020 voltou a receber HTTP 500 do endpoint nacional do BCB, e a publicação segue pausada.
- **Pendências opcionais de manutenção Impeccable:** decidir `design-compact --write` e instalar/desligar o hook (`impeccable update` ou `hooks off`).

### O que falta

- **Onda 6:** fazer o merge dos PRs em ordem, conferir o site publicado em EN e PT e repetir a `critique` final. A linha de base é 29/40 e o alvo desta reformulação é zero P0/P1.
- **Estudo 08:** segue pausado até o endpoint do BCB responder e os dados passarem nas verificações da [ADR 0015](decisions/0015-pix-descriptive-design.md).
- **Estudo 03:** a amostra e o guia estão prontos ([AUDIT.md](../projects/03-voice-of-customer/AUDIT.md)); faltam as duas leituras humanas dos novos rótulos.
- **Tailwind 4:** adiado, porque exige migrar o tema e o PostCSS. A versão 3 não tem falhas conhecidas.
