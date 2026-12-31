import { Link } from 'react-router-dom'
import type { Slug } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeen } from '../lib/useSeen'
import { useSeo } from '../lib/useSeo'
import { names } from '../story/names'
import type { Both } from '../story/types'

const COMMANDS = `git clone https://github.com/AndersonTavares0/applied-data-science
cd applied-data-science
cp .env.example .env
uv run python tasks.py setup
uv run python tasks.py load
uv run python tasks.py dbt-build --olist
uv run python tasks.py test`

const skills: { name: Both; tools: Both; projects: Slug[] }[] = [
  { name: { pt: 'Engenharia de dados', en: 'Data engineering' }, tools: { pt: 'PostgreSQL, dbt, SQL, modelagem, testes', en: 'PostgreSQL, dbt, SQL, modelling, tests' }, projects: ['retail-analytics', 'focus-vs-naive', 'cvm-leverage'] },
  { name: { pt: 'Machine learning', en: 'Machine learning' }, tools: { pt: 'scikit-learn, validação no tempo, agrupamento de textos', en: 'scikit-learn, validation over time, text grouping' }, projects: ['late-delivery', 'voice-of-customer'] },
  { name: { pt: 'Estatística', en: 'Statistics' }, tools: { pt: 'bootstrap, permutação, testes definidos antes', en: 'bootstrap, permutation, tests defined beforehand' }, projects: ['route-or-period', 'focus-vs-naive', 'cvm-leverage'] },
  { name: { pt: 'Infraestrutura e CI', en: 'Infrastructure and CI' }, tools: { pt: 'GitHub Actions, Docker, Terraform (validado com simulação)', en: 'GitHub Actions, Docker, Terraform (validated with mocks)' }, projects: ['pipeline-reliability'] },
  { name: { pt: 'IA aplicada', en: 'Applied AI' }, tools: { pt: 'modelos locais, custo e risco', en: 'local models, cost and risk' }, projects: ['slm-viability'] },
]

const path: { name: Both; text: Both }[] = [
  { name: { pt: 'Arquivo bruto', en: 'Raw file' }, text: { pt: 'Entra no banco como texto, sem conversão. Assim uma célula vazia não vira zero sem ninguém ver.', en: 'Enters the database as text, unconverted, so an empty cell never turns into zero unseen.' } },
  { name: { pt: 'Limpeza', en: 'Cleaning' }, text: { pt: 'Datas e números são convertidos em um lugar só, com regra para o que está vazio.', en: 'Dates and numbers are converted in one place, with a rule for what is empty.' } },
  { name: { pt: 'Tabelas testadas', en: 'Tested tables' }, text: { pt: 'Cada tabela tem descrição e testes de chave. Se um teste falha, a construção para.', en: 'Every table has a description and key tests. If one fails, the build stops.' } },
  { name: { pt: 'Resultado', en: 'Result' }, text: { pt: 'Um programa em Python lê as tabelas e grava um arquivo com os números, guardado no repositório.', en: 'A Python program reads the tables and writes a file with the numbers, kept in the repository.' } },
  { name: { pt: 'Site', en: 'Site' }, text: { pt: 'As figuras leem esse arquivo. Os números principais do texto são comparados com ele por testes.', en: 'The figures read that file. Tests compare the main numbers in the text with it.' } },
]

const corrections: { title: Both; text: Both; project: Slug }[] = [
  {
    title: { pt: 'Regra do dia inteiro (ADR 0003)', en: 'Whole-day lateness rule (ADR 0003)' },
    text: {
      pt: 'A comparação por hora marcava como atrasados 1.292 pedidos entregues no dia prometido. Trocar para data de calendário corrigiu a taxa de atraso de 8,11% para 6,77%.',
      en: 'A timestamp comparison marked 1,292 orders delivered on the promised day as late. Switching to calendar dates corrected the late rate from 8.11% to 6.77%.',
    },
    project: 'retail-analytics',
  },
  {
    title: { pt: 'Modelo com vazamento retirado (ADR 0007)', en: 'Leaky model withdrawn (ADR 0007)' },
    text: {
      pt: 'Colunas conhecidas só após a compra inflavam o primeiro modelo. Retirei essas colunas e reconstruí o treino só com variáveis do checkout e divisão temporal.',
      en: 'Post-checkout columns inflated the first model. I dropped those columns and rebuilt the model with checkout-only features and temporal splits.',
    },
    project: 'late-delivery',
  },
  {
    title: { pt: 'Rota ou período (ADR 0009)', en: 'Route vs period (ADR 0009)' },
    text: {
      pt: 'O Projeto 01 somava todos os meses e apontava a rota SP -> RJ como problema fixo. O Projeto 04 mostrou que o salto se concentrou em dois trimestres.',
      en: 'Project 01 pooled all months and made SP -> RJ look like a permanent route flaw. Project 04 showed the gap concentrated in two quarters.',
    },
    project: 'route-or-period',
  },
  {
    title: { pt: 'Recontagem de pedidos (PR #117)', en: 'Multi-seller recount (PR #117)' },
    text: {
      pt: 'Recontei os pedidos entregues direto nas tabelas brutas e corrigi os números no texto publicado para 1.278 pedidos com vários vendedores e 509 com vários estados.',
      en: 'Recounted delivered orders from the raw tables and corrected the published prose counts to 1,278 multi-seller and 509 multi-state delivered orders.',
    },
    project: 'retail-analytics',
  },
]

const limits: Record<'pt' | 'en', string[]> = {
  pt: [
    'Os dados mostram o que aconteceu junto, não o que causou o quê. Nenhum projeto daqui foi um experimento.',
    'Os recortes são únicos: a Olist termina em outubro de 2018, o estudo do pipeline usa um repositório e o de IA, uma placa.',
    'Várias amostras são pequenas. Por isso as margens de erro aparecem junto do resultado.',
    'Escrever a regra antes do resultado foi um registro interno, no próprio Git. Não é um registro externo.',
    'Preços e tarifas do projeto de IA têm data. Simulação de custo não é conta paga.',
    'O Terraform nunca foi aplicado na AWS, e os testes de segurança dos modelos de IA não rodaram.',
  ],
  en: [
    'The data show what happened together, not what caused what. None of these projects was an experiment.',
    'Each uses a single slice: Olist ends in October 2018, the pipeline study uses one repository and the AI one, one card.',
    'Several samples are small. That is why margins of error appear next to the results.',
    'Writing the rule before the result was an internal record, in Git itself. It is not an external registration.',
    'Prices in the AI project are dated. A simulated cost is not a paid bill.',
    'Terraform was never applied to AWS, and the safety tests of the AI models have not run.',
  ],
}

export function AboutPage() {
  const { lang, project } = useLang()
  const p = (pt: string, en: string) => (lang === 'pt' ? pt : en)
  const { ref, state } = useSeen<HTMLOListElement>()
  useSeo('about', lang)

  return (
    <div className="s-page">
      <div className="a-top">
        <div>
          <h1 className="s-h1">{p('Sobre', 'About')}</h1>
          <p className="a-lead">
            {p(
              'Estudo ciência de dados, com base em infraestrutura, cloud e DevOps. Trabalho com PostgreSQL, dbt, Python, Docker e GitHub Actions.',
              'I study data science, with a background in infrastructure, cloud and DevOps. I work with PostgreSQL, dbt, Python, Docker and GitHub Actions.',
            )}
          </p>
          <p>
            {p(
              'Os projetos usam dados públicos da Olist, do Banco Central, do IBGE e da CVM, além de medições minhas em uma placa de vídeo. O que os dados não respondem está escrito em cada página.',
              'The projects use public data from Olist, Brazil’s central bank, IBGE and CVM, plus my own measurements on a graphics card. What the data cannot answer is written on every page.',
            )}
          </p>
          <p>
            {p('Para falar comigo: ', 'To reach me: ')}
            <a href="mailto:anderson.g.tavares@gmail.com" className="s-lk">anderson.g.tavares@gmail.com</a>
          </p>
        </div>
        <div className="a-run">
          <div>
            <h2 className="s-h2">{p('Rodar no seu computador', 'Run it on your computer')}</h2>
            <p>
              {p(
                'Precisa de Docker, uv e Node 22. Estes comandos montam as tabelas da Olist e baixam cerca de 126 MB na primeira vez. O que fazer para os outros dados está no README.',
                'You need Docker, uv and Node 22. These commands build the Olist tables and download about 126 MB the first time. The README covers the other data.',
              )}
            </p>
          </div>
          <pre className="a-code" tabIndex={0} role="region" aria-label={p('Comandos para rodar o projeto', 'Commands to run the project')}>
            <code>{COMMANDS}</code>
          </pre>
        </div>
      </div>

      <section className="a-part">
        <h2 className="s-h2">{p('O que faço, e onde ver', 'What I do, and where to see it')}</h2>
        <ul className="a-skills">
          {skills.map((skill) => (
            <li key={skill.name.en}>
              <strong className="s-b">{skill.name[lang]}</strong>
              <span>{skill.tools[lang]}</span>
              <span>
                {skill.projects.map((slug) => (
                  <Link key={slug} to={project(slug)} className="s-lk">{names[slug][lang]}</Link>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="a-part">
        <h2 className="s-h2">{p('Como os números chegam até aqui', 'How the numbers get here')}</h2>
        <ol ref={ref} className={`a-steps s-trail${state}`}>
          {path.map((step) => (
            <li key={step.name.en}>
              <strong>{step.name[lang]}</strong>
              <span>{step.text[lang]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="h-upkeep a-part">
        <h2 className="s-h2">{p('Onde eu mesmo me corrigi', 'Where I caught my own mistakes')}</h2>
        <div>
          {corrections.map((item) => (
            <article key={item.title.en}>
              <h3>{item.title[lang]}</h3>
              <p>{item.text[lang]}</p>
              <Link to={project(item.project)} className="s-lk">{names[item.project][lang]}</Link>
            </article>
          ))}
        </div>
      </section>

      <div className="a-two a-part">
        <section>
          <h2 className="s-h2">{p('Limites que valem para tudo', 'Limits that apply to everything')}</h2>
          <ul>
            {limits[lang].map((limit) => <li key={limit}>{limit}</li>)}
          </ul>
        </section>
        <section>
          <h2 className="s-h2">{p('Dados e licenças', 'Data and licences')}</h2>
          <p>
            {p(
              'O código tem licença MIT. Os dados da Olist são CC BY-NC-SA 4.0, de uso não comercial, e não são redistribuídos aqui: o repositório traz só totais, e nenhum comentário de cliente é reproduzido.',
              'The code is under the MIT licence. Olist data are CC BY-NC-SA 4.0, for non-commercial use, and are not redistributed here: the repository holds only totals, and no customer comment is reproduced.',
            )}
          </p>
          <p>
            {p(
              'Os dados do Banco Central e da CVM são abertos (ODbL) e baixados quando preciso. As medições de IA vêm do meu repositório llm-research-bench, com licença MIT.',
              'Data from the central bank and CVM are open (ODbL) and downloaded when needed. The AI measurements come from my llm-research-bench repository, under the MIT licence.',
            )}
          </p>
        </section>
        <section>
          <h2 className="s-h2">{p('O projeto que está parado', 'The project on hold')}</h2>
          <p>
            {p(
              'O estudo 08 (Pix) está pronto no repositório, mas não publicado. O serviço do Banco Central que fornece os dados está instável, e não publico número que não consigo conferir.',
              'Study 08 (Pix) is ready in the repository but not published. The central bank service that provides the data is unstable, and I do not publish numbers I cannot check.',
            )}
          </p>
        </section>
      </div>
    </div>
  )
}
