import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { storyOrder } from '../content'
import type { Lang, Slug } from '../content/types'
import { evidence } from '../data/evidence'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import type { Both } from '../story/types'
import { LineageGraph } from './LineageGraph'

const REPO = 'https://github.com/AndersonTavares0/applied-data-science'
const DOCS = 'https://AndersonTavares0.github.io/applied-data-science/dbt-docs/'

const lines: Record<Slug, { question: Both; answer: Both }> = {
  'route-or-period': {
    question: { pt: 'Por que as entregas para o Rio atrasam tanto?', en: 'Why are deliveries to Rio late so often?' },
    answer: { pt: 'Foram dois trimestres ruins. A causa, os dados não mostram.', en: 'Two bad quarters. The cause, the data do not show.' },
  },
  'pipeline-reliability': {
    question: { pt: 'O pipeline funciona em outra máquina?', en: 'Does the pipeline work on another machine?' },
    answer: { pt: 'Nos testes, sim: dez resultados iguais e 15 falhas percebidas.', en: 'In my tests, yes: ten equal results and 15 faults noticed.' },
  },
  'retail-analytics': {
    question: { pt: 'Onde a entrega falha?', en: 'Where does delivery fail?' },
    answer: { pt: 'Saindo de São Paulo, de 4% no Paraná a 24% em Alagoas.', en: 'From São Paulo, 4% late to Paraná and 24% to Alagoas.' },
  },
  'late-delivery': {
    question: { pt: 'Dá para prever qual pedido vai atrasar?', en: 'Can we predict which order will be late?' },
    answer: { pt: 'Em parte: acha 28% dos atrasos revisando 10% dos pedidos.', en: 'Partly: finds 28% of them by reviewing 10% of orders.' },
  },
  'slm-viability': {
    question: { pt: 'Vale mais a pena ter uma GPU ou pagar uma API de IA?', en: 'Own a GPU or pay for an AI API?' },
    answer: { pt: 'No caso simulado, a API: $3,30 ao mês contra $83,57.', en: 'In the modelled case, the API: $3.30 a month against $83.57.' },
  },
  'voice-of-customer': {
    question: { pt: 'Do que reclama quem recebe atrasado?', en: 'What do customers with late orders complain about?' },
    answer: { pt: 'Do prazo. Quem recebe em dia reclama do produto.', en: 'The deadline. On-time ones complain about the product.' },
  },
  'focus-vs-naive': {
    question: { pt: 'O mercado acerta a inflação mais que um palpite?', en: 'Does the market beat a guess on inflation?' },
    answer: { pt: 'Errou menos em 24 anos, mas pode ser acaso.', en: 'It missed by less in 24 years, but may be luck.' },
  },
  'cvm-leverage': {
    question: { pt: 'Empresa mais endividada sofreu mais com os juros?', en: 'Did more indebted companies suffer more?' },
    answer: { pt: 'Sem evidência, em 235 empresas da bolsa.', en: 'No evidence, in 235 listed companies.' },
  },
}

const sum = (values: Record<string, number>) => Object.values(values).reduce((a, b) => a + b, 0)

function upkeep(lang: Lang) {
  const tables = sum(evidence.dbt.models)
  const tests = evidence.dbt.generic_tests + evidence.dbt.singular_tests
  const pt = lang === 'pt'
  return [
    {
      title: pt ? 'A cada mudança' : 'On every change',
      text: pt
        ? `O GitHub refaz as ${tables} tabelas do dbt com dados sintéticos e roda ${tests} testes. São ${evidence.ci.jobs.length} verificações; se uma falha, a mudança não entra.`
        : `GitHub rebuilds the ${tables} dbt tables with synthetic data and runs ${tests} tests. There are ${evidence.ci.jobs.length} checks; if one fails, the change does not get in.`,
      href: `${REPO}/blob/main/.github/workflows/ci.yml`,
      link: pt ? 'Ver o CI' : 'See the CI',
    },
    {
      title: pt ? 'Toda segunda-feira' : 'Every Monday',
      text: pt
        ? 'Os dados do Banco Central e da CVM são baixados e testados de novo, para avisar se a fonte mudar.'
        : 'Data from the central bank and from CVM, the securities regulator, are downloaded and tested again, to warn if the source changes.',
      href: `${REPO}/blob/main/.github/workflows/refresh-focus.yml`,
      link: pt ? 'Ver a carga' : 'See the refresh',
    },
    {
      title: pt ? 'Quando algo quebra' : 'When something breaks',
      text: pt
        ? `${evidence.alerts.length} alertas, cada um com um teste que o faz disparar, e um guia com o que fazer em cada falha. É uma demonstração, não monitoramento contínuo.`
        : `${evidence.alerts.length} alerts, each with a test that makes it fire, and a guide with what to do for each failure. It is a demonstration, not continuous monitoring.`,
      href: `${REPO}/blob/main/docs/runbooks/refresh-failure.md`,
      link: pt ? 'Ver o guia' : 'See the guide',
    },
    {
      title: pt ? 'Na nuvem' : 'In the cloud',
      text: pt
        ? 'Armazenamento, permissões mínimas e logs da AWS escritos em Terraform e testados com simulação. Nunca apliquei em uma conta real.'
        : 'AWS storage, minimal permissions and logs written in Terraform and tested with mocks. I never applied them to a real account.',
      href: `${REPO}/tree/main/projects/07-pipeline-reliability/infra/terraform`,
      link: pt ? 'Ver o Terraform' : 'See the Terraform',
    },
  ]
}

export function HomePage() {
  const { lang, project } = useLang()
  const pt = lang === 'pt'
  useSeo('home', lang)
  const [active, setActive] = useState<Slug>(storyOrder[0])
  const [paused, setPaused] = useState(false)
  // A pointer crossing the list on its way elsewhere should not light every project.
  const timer = useRef(0)
  const point = (slug: Slug) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setActive(slug), 120)
  }
  const row = (slug: Slug) => (
    <Link key={slug} to={project(slug)} className={`h-row${slug === active ? ' h-on' : ''}`} onMouseEnter={() => point(slug)} onFocus={() => point(slug)}>
      <i aria-hidden="true" />
      <span>
        <strong>{lines[slug].question[lang]}</strong>
        <span>{lines[slug].answer[lang]}</span>
      </span>
      <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M1 1l6 6-6 6" />
      </svg>
    </Link>
  )

  return (
    <div className="s-page h-home">
      <div className="h-top">
        <div>
          <h1 className="s-h1">{pt ? '8 projetos de dados, da tabela bruta ao resultado' : '8 data projects, from raw table to result'}</h1>
          <p>
            {pt
              ? 'Sou estudante de ciência de dados, com base em infraestrutura, cloud e DevOps. O código e os testes de todos os projetos estão abertos.'
              : 'I am a data science student with a background in infrastructure, cloud and DevOps. The code and tests of every project are open.'}
          </p>
        </div>
        <p className="h-about">
          {pt
            ? 'O desenho é o grafo real do meu dbt, a ferramenta que organiza as transformações: cada quadrado é uma tabela. Em vermelho, o caminho do dado até o projeto escolhido. '
            : 'The drawing is the real graph of my dbt, the tool that organises the transformations: each square is a table. In red, the path of the data to the chosen project. '}
          <a href={DOCS} className="s-lk" style={{ display: 'inline' }}>
            {pt ? 'Abrir no dbt docs' : 'Open in dbt docs'}
          </a>
        </p>
      </div>

      <div className="h-heads" aria-hidden="true">
        {(pt ? ['Tabelas brutas', 'Limpos e tipados', 'Fatos', 'Análises'] : ['Raw tables', 'Clean and typed', 'Facts', 'Analyses']).map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="h-stage">
        <LineageGraph active={active} paused={paused} />
        <div className="h-list">
          <h2>{pt ? 'Casos principais' : 'Main cases'}</h2>
          {storyOrder.slice(0, 2).map(row)}
          <h2>{pt ? 'Outros projetos' : 'Other projects'}</h2>
          {storyOrder.slice(2).map(row)}
        </div>
      </div>
      <button type="button" className="h-pause" onClick={() => setPaused(!paused)}>
        {paused ? (pt ? 'Retomar animação' : 'Resume animation') : pt ? 'Pausar animação' : 'Pause animation'}
      </button>

      <section className="h-upkeep">
        <h2 className="s-h2">{pt ? 'Como isso continua funcionando' : 'How this keeps working'}</h2>
        <div>
          {upkeep(lang).map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <a href={item.href} className="s-lk">{item.link}</a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
