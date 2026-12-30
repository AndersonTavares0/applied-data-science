// GitHub Pages has no server-side rewrites. Emit the built shell at every
// public route so direct links return 200 with route-specific metadata, and
// keep 404.html for unknown paths (BrowserRouter renders the in-app not-found).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const dist = resolve(import.meta.dirname, '..', 'dist')
const index = resolve(dist, 'index.html')
const fallback = resolve(dist, '404.html')
const site = 'https://AndersonTavares0.github.io/applied-data-science'

const routes = [
  {
    path: '',
    title: 'Applied Data Science — Reproducible Studies in Data Science',
    description:
      'Applied Data Science: eight reproducible studies across three collections — Olist e-commerce operations on 99,441 orders, tested claims on Brazilian public data, and reliability & ML systems (CI pipeline reproducibility and edge SLM viability). Bilingual EN/PT case studies with limitations and decision records stated.',
    lang: 'en',
  },
  {
    path: 'pt',
    title: 'Applied Data Science — Estudos Reproduzíveis em Ciência de Dados',
    description:
      'Applied Data Science: oito estudos reproduzíveis em três coleções — operações de e-commerce da Olist em 99.441 pedidos, afirmações testadas em dados públicos brasileiros e confiabilidade e sistemas de ML (reprodutibilidade em CI e viabilidade de SLMs na borda). Estudos bilíngues EN/PT com limitações e registros de decisão declarados.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/olist',
    title: 'E-commerce Operations & Customer Experience — Applied Data Science',
    description:
      'The first Applied Data Science collection: 99,441 Olist orders and four connected studies in measurement, prediction, complaint text and a test of the first answer, each with its limitations stated.',
    lang: 'en',
  },
  {
    path: 'pt/collections/olist',
    title: 'Operações de E-commerce e Experiência do Cliente — Applied Data Science',
    description:
      'A primeira coleção do Applied Data Science: 99.441 pedidos da Olist e quatro estudos conectados de medição, previsão, texto de reclamações e um teste da primeira resposta, cada um com suas limitações declaradas.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/tested-claims',
    title: 'Tested claims — Applied Data Science',
    description:
      'Two plausible claims about Brazilian public data, each tested against rules, groups and tests written down before any result. Both ended in no evidence of a difference, and are published as such.',
    lang: 'en',
  },
  {
    path: 'pt/collections/tested-claims',
    title: 'Afirmações testadas — Applied Data Science',
    description:
      'Duas afirmações plausíveis sobre dados públicos brasileiros, cada uma testada com regras, grupos e testes escritos antes de qualquer resultado. Ambas terminaram sem evidência de diferença e são publicadas assim.',
    lang: 'pt-BR',
  },
  {
    path: 'collections/reliability',
    title: 'Reliability & ML Systems — Applied Data Science',
    description:
      'Two pre-specified engineering studies: verification-pipeline rebuilds on synthetic fixture (10/10 rebuilds, 15/15 fault drills) and an edge SLM viability, TCO, multi-agent and chatbot decision study on 4 GB VRAM.',
    lang: 'en',
  },
  {
    path: 'pt/collections/reliability',
    title: 'Confiabilidade e Sistemas de ML — Applied Data Science',
    description:
      'Dois estudos de engenharia pré-especificados: reconstruções do pipeline de verificação em amostra sintética (10/10 reconstruções, 15/15 drills de falha) e estudo de decisão de viabilidade, TCO, multi-agente e chatbot para SLMs em 4 GB de VRAM.',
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
      'A topic model of Portuguese complaint text. Late and on-time customers complain about different things: the parcel and the product. Selection and topic stability are stated first.',
    lang: 'en',
  },
  {
    path: 'pt/projects/voice-of-customer',
    title: 'Modelagem de Tópicos de Reclamações e Análise Comparativa — Anderson Tavares',
    description:
      'Um modelo de tópicos sobre reclamações em português. Clientes com atraso e no prazo reclamam de coisas diferentes: o pacote e o produto. Seleção e estabilidade vêm antes.',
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
      'Anderson Tavares works on junior infrastructure, cloud, DevOps and reproducible data pipelines. How the eight reproducible studies across three collections — Olist e-commerce operations, Brazilian public data, and reliability & ML systems — were built, with explicit limits.',
    lang: 'en',
  },
  {
    path: 'pt/about',
    title: 'Sobre Anderson Tavares — Applied Data Science',
    description:
      'Anderson Tavares atua em infraestrutura júnior, nuvem, DevOps e pipelines de dados reproduzíveis. Como os oito estudos reproduzíveis em três coleções — operações da Olist, dados públicos brasileiros e confiabilidade e sistemas de ML — foram construídos, com limites explícitos.',
    lang: 'pt-BR',
  },
]

if (!existsSync(index)) {
  console.error('spa-fallback: dist/index.html is missing; run vite build first')
  process.exit(1)
}

const shell = readFileSync(index, 'utf8')

function withMetadata(html, route) {
  const url = `${site}/${route.path}${route.path ? '/' : ''}`
  const isPt = route.lang === 'pt-BR'
  const locale = isPt ? 'pt_BR' : 'en_US'
  const alternateLocale = isPt ? 'en_US' : 'pt_BR'
  return html
    .replace(/<html lang="[^"]*"/, `<html lang="${route.lang}"`)
    .replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${route.description}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${route.title}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${route.description}$2`)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta\s+property="og:locale"\s+content=")[^"]*(")/, `$1${locale}$2`)
    .replace(/(<meta\s+property="og:locale:alternate"\s+content=")[^"]*(")/, `$1${alternateLocale}$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${route.title}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${route.description}$2`)
}

copyFileSync(index, fallback)
for (const route of routes) {
  const destination =
    route.path === '' ? index : resolve(dist, route.path, 'index.html')
  mkdirSync(dirname(destination), { recursive: true })
  writeFileSync(destination, withMetadata(shell, route))
}
console.log(`spa-fallback: wrote dist/404.html and ${routes.length} route shells`)
