// GitHub Pages has no server-side rewrites. Emit the built shell at every
// public route so direct links return 200 with route-specific metadata, and
// keep 404.html for unknown paths (BrowserRouter renders the in-app not-found).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const site = 'https://AndersonTavares0.github.io/applied-data-science'

export const routes = [
  {
    path: '',
    title: 'Applied Data Science — Data/ML Engineering and Reliability',
    description:
      'Applied Data Science is the portfolio of Anderson Tavares: reproducible data/ML engineering and reliability work organised as two anchor cases — Olist e-commerce operations on 99,441 orders and a reliability and ML case spanning CI verification and edge SLM decisions — plus a methodological archive. Bilingual EN/PT, with committed code, evidence artifacts and explicit limits.',
    lang: 'en',
  },
  {
    path: 'pt',
    title: 'Applied Data Science — Engenharia de Dados/ML e Confiabilidade',
    description:
      'Applied Data Science é o portfólio de Anderson Tavares: trabalho reproduzível em engenharia de dados/ML e confiabilidade organizado em dois casos âncora — operações de e-commerce da Olist em 99.441 pedidos e um caso de confiabilidade e ML com verificação em CI e decisões de SLMs na borda — mais um arquivo metodológico. Bilíngue EN/PT, com código, artefatos de evidência e limites explícitos.',
    lang: 'pt-BR',
  },
  {
    path: 'archive',
    title: 'Methodological Archive — Two Pre-specified Null Tests — Applied Data Science',
    description:
      'The methodological archive of Applied Data Science: pre-specified tests on Brazilian public data — the Focus survey against naive benchmarks (2002–2025) and leverage versus interest-coverage change in CVM filings of 235 non-financial listed companies. Rules precede results; both report no evidence of a difference, with intervals and limitations stated.',
    lang: 'en',
  },
  {
    path: 'pt/archive',
    title: 'Arquivo Metodológico — Dois Testes Nulos Pré-especificados — Applied Data Science',
    description:
      'O arquivo metodológico do Applied Data Science: testes pré-especificados com dados públicos brasileiros — a pesquisa Focus contra referências ingênuas (2002–2025) e a alavancagem contra a variação da cobertura de juros em demonstrações da CVM de 235 empresas listadas não financeiras. As regras antecedem os resultados; ambos relatam ausência de evidência de diferença, com intervalos e limitações declarados.',
    lang: 'pt-BR',
  },
  {
    path: 'method',
    title: 'Method — Evidence Tiers, Pipelines and Reproduction — Applied Data Science',
    description:
      'How Applied Data Science builds and verifies its claims: committed JSON artifacts, dbt and Python pipelines, explicit evidence tiers (measured, partial, ready, scenario), pre-specification recorded in ADRs, reproducible commands, limitations carried beside every headline, and the paused status of study 08.',
    lang: 'en',
  },
  {
    path: 'pt/method',
    title: 'Método — Níveis de Evidência, Pipelines e Reprodução — Applied Data Science',
    description:
      'Como o Applied Data Science constrói e verifica suas afirmações: artefatos JSON versionados, pipelines em dbt e Python, níveis de evidência explícitos (medido, parcial, pronto, cenário), pré-especificação registrada em ADRs, comandos reproduzíveis, limitações ao lado de cada manchete e o status pausado do estudo 08.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/olist',
    title: 'Olist Operations Case — Late Delivery, Complaints and Route or Period — Applied Data Science',
    description:
      'One connected operations case across studies 01–04: 99,441 Olist orders, late delivery concentrated on the São Paulo–Rio crossing in 2017 Q4–2018 Q1 (a window chosen after reading the series), a modest temporal-holdout prediction, complaint topics and a test of whether the gap is the route or the period. Limits stated.',
    lang: 'en',
  },
  {
    path: 'pt/collections/olist',
    title: 'Caso de Operações da Olist — Atraso, Reclamações e Rota ou Período — Applied Data Science',
    description:
      'Um caso conectado de operações em quatro estudos (01–04): 99.441 pedidos da Olist, atraso concentrado no cruzamento São Paulo–Rio em 2017 Q4–2018 Q1 (janela escolhida após ler a série), uma previsão modesta com amostra temporal, tópicos de reclamações e um teste sobre se a diferença é da rota ou do período. Limitações declaradas.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/reliability',
    title: 'Reliability and ML Case — Pipeline Assurance and Edge SLM Decisions — Applied Data Science',
    description:
      'One case across two independent modules, 07 and 09, with no combined KPI: a pre-specified CI verification study on a synthetic fixture (10/10 rebuilds, 15/15 fault drills) and an edge SLM viability and TCO decision study on 4 GB VRAM. Synthetic-fixture and hardware limits stated.',
    lang: 'en',
  },
  {
    path: 'pt/collections/reliability',
    title: 'Caso de Confiabilidade e ML — Garantia de Pipeline e Decisões de SLMs na Borda — Applied Data Science',
    description:
      'Um caso em dois módulos independentes, 07 e 09, sem KPI combinado: um estudo pré-especificado de verificação em CI sobre amostra sintética (10/10 reconstruções, 15/15 drills de falha) e um estudo de decisão de viabilidade e TCO de SLMs na borda em 4 GB de VRAM. Limitações de amostra sintética e hardware declaradas.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/tested-claims',
    title: 'Methodological Archive — Focus Survey and CVM Leverage — Applied Data Science',
    description:
      'Two plausible claims about Brazilian public data, each tested against rules, groups and tests written down before any result: the Focus survey versus naive benchmarks and leverage versus interest-coverage change in CVM filings. Both report no evidence of a difference, and are published as such.',
    lang: 'en',
  },
  {
    path: 'pt/collections/tested-claims',
    title: 'Arquivo Metodológico — Pesquisa Focus e Alavancagem na CVM — Applied Data Science',
    description:
      'Duas afirmações plausíveis sobre dados públicos brasileiros, cada uma testada com regras, grupos e testes escritos antes de qualquer resultado: a pesquisa Focus contra referências ingênuas e a alavancagem contra a variação da cobertura de juros em demonstrações da CVM. Ambas relatam ausência de evidência de diferença e são publicadas assim.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/retail-analytics',
    title: 'E-commerce Performance & Fulfillment Analytics — Anderson Tavares',
    description:
      'A dbt and PostgreSQL analysis of 99,441 Olist orders: mostly one-order customers in a 25-month window, a promise that is conservative almost everywhere, and lateness concentrated on one crossing.',
    lang: 'en',
  },
  {
    path: 'pt/projects/retail-analytics',
    title: 'Análise de Desempenho e Cumprimento de Pedidos em E-commerce — Anderson Tavares',
    description:
      'Uma análise em dbt e PostgreSQL de 99.441 pedidos da Olist: clientes majoritariamente de um pedido em uma janela de 25 meses, um prazo conservador em quase todo o país e atraso concentrado em um corredor.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/late-delivery',
    title: 'Late-Delivery Risk Prediction & Temporal Validation — Anderson Tavares',
    description:
      'A temporal-holdout model of late delivery using only checkout-time information. The honest result is a modest ranking signal, not a production queue.',
    lang: 'en',
  },
  {
    path: 'pt/projects/late-delivery',
    title: 'Previsão de Risco de Atraso e Validação Temporal — Anderson Tavares',
    description:
      'Um modelo de atraso com amostra temporal usando apenas informações do checkout. O resultado honesto é um sinal modesto de ordenação, não uma fila de produção.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/voice-of-customer',
    title: 'Customer Complaint Topic Modeling & Comparative Analysis — Anderson Tavares',
    description:
      'A topic model of Portuguese complaint text. Delivery themes are more common in late-order complaints, product themes in on-time ones. Selection and topic stability are stated first.',
    lang: 'en',
  },
  {
    path: 'pt/projects/voice-of-customer',
    title: 'Modelagem de Tópicos de Reclamações e Análise Comparativa — Anderson Tavares',
    description:
      'Um modelo de tópicos sobre reclamações em português. Temas de entrega aparecem mais nas reclamações de atrasados; temas de produto, nas de pedidos no prazo. Seleção e estabilidade vêm antes.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/route-or-period',
    title: 'Is Late Delivery the Route or the Period? — Anderson Tavares',
    description:
      'Among sellers observed in each split, the São Paulo–Rio gap is 21.36 points in a post hoc episode and 0.67 outside (95% interval −0.38 to 1.82). Other destinations also worsened; this describes an episode, not a clean route-versus-period test.',
    lang: 'en',
  },
  {
    path: 'pt/projects/route-or-period',
    title: 'O atraso é da rota ou do período? — Anderson Tavares',
    description:
      'Entre os vendedores observados em cada recorte, a diferença São Paulo–Rio é 21,36 pontos em um episódio definido a posteriori e 0,67 fora dele (intervalo de 95%: −0,38 a 1,82). Outros destinos também pioraram; é uma descrição do episódio, não um teste puro de rota contra período.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/focus-vs-naive',
    title: 'Does the Focus Survey Beat a Naive Rule? — Anderson Tavares',
    description:
      'A pre-specified scorecard of the Focus survey median compiled by the Banco Central do Brasil against two naive benchmarks, 2002 to 2025. Focus has the lower error, but no headline cell survives the Holm correction (7 distinct tests in 8 cells); one pre-specified sensitivity crosses at 0.049.',
    lang: 'en',
  },
  {
    path: 'pt/projects/focus-vs-naive',
    title: 'O Focus supera uma regra ingênua? — Anderson Tavares',
    description:
      'Um placar pré-especificado da mediana da pesquisa Focus, compilada pelo Banco Central do Brasil, contra duas referências ingênuas, de 2002 a 2025. O Focus erra menos, mas nenhuma célula do resultado principal resiste à correção de Holm (7 testes distintos em 8 células); uma sensibilidade pré-especificada cruza em 0,049.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/cvm-leverage',
    title: 'Did Leverage Predict a Fall in Interest Coverage? — Anderson Tavares',
    description:
      'A pre-specified test on CVM filings of 235 non-financial listed companies: the median coverage change points the other way at the highly leveraged ones, but the 95% interval includes zero and the data show no evidence of a difference.',
    lang: 'en',
  },
  {
    path: 'pt/projects/cvm-leverage',
    title: 'A alavancagem previu a queda da cobertura de juros? — Anderson Tavares',
    description:
      'Um teste pré-especificado com demonstrações da CVM de 235 empresas listadas não financeiras: a variação mediana da cobertura aponta para o outro lado nas muito alavancadas, mas o intervalo de 95% inclui zero e os dados não mostram evidência de diferença.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/pipeline-reliability',
    title: 'Pipeline Reliability & Reproducibility — Anderson Tavares',
    description:
      'Pre-specified CI case study on ubuntu-24.04 with caches disabled: 10/10 verification-pipeline rebuilds on the synthetic fixture (median 31.1 s, 1 SHA-256) and 15/15 controlled fault detections and recoveries across three synthetic-fixture scenarios.',
    lang: 'en',
  },
  {
    path: 'pt/projects/pipeline-reliability',
    title: 'Confiabilidade e Reprodutibilidade do Pipeline — Anderson Tavares',
    description:
      'Estudo de caso pré-especificado em CI no ubuntu-24.04 sem cache: 10/10 reconstruções do pipeline de verificação em amostra sintética (mediana 31,1 s, 1 SHA-256) e 15/15 detecções e recuperações em três cenários controlados de falha.',
    lang: 'pt-BR',
  },
  {
    path: 'projects/slm-viability',
    title: 'Edge SLM Viability & Risk Decision Study — Anderson Tavares',
    description:
      'Pre-specified engineering decision study on 4 GB edge SLMs vs budget cloud APIs: Pareto frontier, Monte Carlo TCO ($3.30 vs $83.57 at 21.75M tok/mo, P(Edge wins) = 0.0%), multi-agent failure compounding, and interactive architecture simulator.',
    lang: 'en',
  },
  {
    path: 'pt/projects/slm-viability',
    title: 'Estudo de Decisão: Viabilidade e Risco de SLMs na Borda — Anderson Tavares',
    description:
      'Estudo de decisão pré-especificado sobre SLMs locais em 4 GB vs APIs de nuvem econômicas: fronteira de Pareto, TCO Monte Carlo ($3,30 vs $83,57 em 21,75M tok/mês, P(Borda vence) = 0,0%), composição de falhas multi-agente e simulador interativo.',
    lang: 'pt-BR',
  },
  {
    path: 'about',
    title: 'About Anderson Tavares — Applied Data Science',
    description:
      'Anderson Tavares is a data science student focused on data/ML engineering and reliability. How the two anchor cases and methodological archive of the portfolio were built, with reproducible commands, committed artifacts and explicit limits.',
    lang: 'en',
  },
  {
    path: 'pt/about',
    title: 'Sobre Anderson Tavares — Applied Data Science',
    description:
      'Anderson Tavares é estudante de ciência de dados com foco em engenharia de dados/ML e confiabilidade. Como foram construídos os dois casos âncora e o arquivo metodológico do portfólio, com comandos reproduzíveis, artefatos versionados e limites explícitos.',
    lang: 'pt-BR',
  },
]

export const notFound = {
  title: 'Page not found — Applied Data Science',
  description:
    'This page does not exist. Return to Applied Data Science for the two anchor cases and the methodological archive.',
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function assertMatches(html, pattern, label, expected = 1) {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const matches = html.match(new RegExp(pattern.source, flags)) ?? []
  if (matches.length !== expected) {
    throw new Error(
      `spa-fallback: expected ${expected} match(es) for ${label}, found ${matches.length}`,
    )
  }
  return matches
}

function replaceCaptured(html, pattern, value, label) {
  assertMatches(html, pattern, label)
  return html.replace(pattern, (_match, prefix, suffix) => `${prefix}${escapeHtml(value)}${suffix}`)
}

function removeChecked(html, pattern, label, expected = 1) {
  assertMatches(html, pattern, label, expected)
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  return html.replace(new RegExp(pattern.source, flags), '')
}

export function routeUrl(path) {
  return path ? `${site}/${path}` : `${site}/`
}

export function languagePair(path) {
  if (path === 'pt') return { en: '', pt: 'pt' }
  if (path.startsWith('pt/')) return { en: path.slice(3), pt: path }
  return { en: path, pt: path ? `pt/${path}` : 'pt' }
}

export function withMetadata(html, route) {
  const pair = languagePair(route.path)
  const url = routeUrl(route.path)
  const enUrl = routeUrl(pair.en)
  const ptUrl = routeUrl(pair.pt)
  const isPt = route.lang === 'pt-BR'
  const locale = isPt ? 'pt_BR' : 'en_US'
  const alternateLocale = isPt ? 'en_US' : 'pt_BR'

  let out = html
  out = replaceCaptured(out, /(<html lang=")[^"]*(")/, route.lang, 'html lang')
  out = replaceCaptured(out, /(<title>)[^<]*(<\/title>)/, route.title, 'title')
  out = replaceCaptured(
    out,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    route.description,
    'meta description',
  )
  out = replaceCaptured(out, /(<meta\s+name="robots"\s+content=")[^"]*(")/, 'index, follow', 'robots')
  out = replaceCaptured(
    out,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    url,
    'canonical',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="en"\s+href=")[^"]*(")/,
    enUrl,
    'hreflang en',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="pt-BR"\s+href=")[^"]*(")/,
    ptUrl,
    'hreflang pt-BR',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="x-default"\s+href=")[^"]*(")/,
    enUrl,
    'hreflang x-default',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    route.title,
    'og:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    route.description,
    'og:description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    url,
    'og:url',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:locale"\s+content=")[^"]*(")/,
    locale,
    'og:locale',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:locale:alternate"\s+content=")[^"]*(")/,
    alternateLocale,
    'og:locale:alternate',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    route.title,
    'twitter:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    route.description,
    'twitter:description',
  )
  return out
}

export function withNotFoundMetadata(html) {
  let out = html
  out = replaceCaptured(out, /(<title>)[^<]*(<\/title>)/, notFound.title, '404 title')
  out = replaceCaptured(
    out,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 meta description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="robots"\s+content=")[^"]*(")/,
    'noindex, follow',
    '404 robots',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    notFound.title,
    '404 og:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 og:description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    notFound.title,
    '404 twitter:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 twitter:description',
  )
  out = removeChecked(
    out,
    /[ \t]*<link\s+rel="canonical"[^>]*>\r?\n?/,
    '404 canonical removal',
  )
  out = removeChecked(
    out,
    /[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\r?\n?/,
    '404 hreflang removal',
    3,
  )
  out = removeChecked(
    out,
    /[ \t]*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>\r?\n?/,
    '404 og:url removal',
  )
  return out
}

function build() {
  const dist = resolve(process.env.SPA_FALLBACK_DIST || resolve(import.meta.dirname, '..', 'dist'))
  const index = resolve(dist, 'index.html')
  const fallback = resolve(dist, '404.html')

  if (!existsSync(index)) {
    console.error('spa-fallback: dist/index.html is missing; run vite build first')
    process.exit(1)
  }

  const shell = readFileSync(index, 'utf8')
  writeFileSync(fallback, withNotFoundMetadata(shell))

  for (const route of routes) {
    const destination =
      route.path === '' ? index : resolve(dist, route.path, 'index.html')
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, withMetadata(shell, route))
  }
  console.log(`spa-fallback: wrote dist/404.html and ${routes.length} route shells`)
}

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  build()
}
