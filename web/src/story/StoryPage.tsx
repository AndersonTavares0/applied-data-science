import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { EvidenceBadge, studyProvenance } from '../components/ui/EvidenceBadge'
import { storyOrder } from '../content'
import type { Slug } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeen } from '../lib/useSeen'
import { useSeo } from '../lib/useSeo'
import { NotFoundPage } from '../pages/NotFoundPage'
import { Panel, useFig } from './figures/kit'
import { names } from './names'
import { Rich, joined } from './Rich'
import { getCachedSnippets, loadSnippets, type SnippetId, type SnippetMap } from './snippets'
import type { Step, Story, StoryModule } from './types'

const REPO = 'https://github.com/AndersonTavares0/applied-data-science/blob/main'

const loaders: Record<Slug, () => Promise<StoryModule>> = {
  'retail-analytics': () => import('./projects/retail-analytics'),
  'late-delivery': () => import('./projects/late-delivery'),
  'voice-of-customer': () => import('./projects/voice-of-customer'),
  'route-or-period': () => import('./projects/route-or-period'),
  'focus-vs-naive': () => import('./projects/focus-vs-naive'),
  'cvm-leverage': () => import('./projects/cvm-leverage'),
  'pipeline-reliability': () => import('./projects/pipeline-reliability'),
  'slm-viability': () => import('./projects/slm-viability'),
}

const views = Object.fromEntries(
  Object.entries(loaders).map(([slug, load]) => [
    slug,
    lazy(async () => {
      const module = await load()
      return { default: () => <StoryView slug={slug as Slug} module={module} /> }
    }),
  ]),
) as unknown as Record<Slug, ComponentType>

const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length

/** Minutes at 200 words a minute, from the text actually shown in each reading. */
function minutes(story: Story): { short: number; full: number } {
  const step = (s: Step) => [s.question, ...s.text, s.found]
  const short = words([story.answer, ...story.steps.flatMap(step), story.conclusion, ...story.would, ...story.limits])
  const extra = words([
    ...story.context,
    ...story.steps.flatMap((s) => [...s.how, ...s.notes.flatMap((note) => [note.title, note.text])]),
    story.change,
    ...story.path.map((row) => row.why),
  ])
  return { short: Math.ceil(short / 200), full: Math.ceil((short + extra) / 200) }
}

const KEY_LINES: Partial<Record<SnippetId, RegExp>> = {
  lateRule: /delivered_to_customer_at::date/,
  quarter: /date_trunc\('quarter'/,
  sellerBootstrap: /rng\.integers\(/,
  periodSplit: /^inside =/,
  oneRowPerOrder: /group by order_id/,
  lateTest: /is_late is (true|false|null)/,
  latestReview: /row_number\(\) over|where rn = 1/,
  promise: /filter \(where days_late >=/,
  allowList: /isdisjoint\(FORBIDDEN_FEATURES\)|TARGET not in FEATURES/,
  temporalSplit: /^(train_end|is_train) =/,
  capacity: /argsort\(-score|selected = truth/,
  stateRule: /^rates =/,
  normalizeText: /_fold_accents\(/,
  topicModel: /LatentDirichletAllocation\(|fit_transform\(matrix\)/,
  fourTopics: /n_topics=4|check_topic_anchors\(/,
  proportions: /^(diff|se) =/,
  lookahead: /end >= u\.origin_date/,
  rmse: /"rmse":/,
  holm: /running = max\(/,
  coverage: /interest_coverage$/,
  balance: /abs\(total_assets/,
  panel: /panel\["change"\]/,
  permutation: /rng\.permutation\(|^p = /,
  fingerprint: /hashlib\.sha256\(\)|serialised_rows = sorted\(/,
  stages: /"dbt_ci"|"backup_verify"/,
  badScore: /review_score/,
  interval: /^lower =/,
  monthlyCost: /^total_monthly =/,
  breakeven: /fixed_monthly_usd \/ net_savings_per_1m/,
}

function Code({ id }: { id: SnippetId }) {
  const { lang, p } = useFig()
  const [map, setMap] = useState<SnippetMap | null>(getCachedSnippets)
  useEffect(() => {
    if (map) return
    let active = true
    loadSnippets().then((loaded) => {
      if (active) setMap(loaded)
    })
    return () => {
      active = false
    }
  }, [map])
  if (!map) {
    return (
      <figure className="s-code" aria-busy="true">
        <figcaption>
          <span className="s-soft">{p('Carregando código…', 'Loading code…')}</span>
        </figcaption>
      </figure>
    )
  }
  const { title, path, start, end, code } = map[id]
  const keyLine = KEY_LINES[id]
  const lines = code.split('\n')
  return (
    <figure className="s-code">
      <figcaption>
        <strong className="s-b">{title[lang]}</strong>
        <a href={`${REPO}/${path}#L${start}-L${end}`} className="s-lk">
          {p('Ver no GitHub', 'View on GitHub')}
        </a>
      </figcaption>
      <pre tabIndex={0} role="region" aria-label={title[lang]}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className={keyLine?.test(line) ? 's-code-line s-code-hi' : 's-code-line'}>
              {line || ' '}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}

function StepView({ step, module, index, open, onToggle }: { step: Step; module: StoryModule; index: number; open: boolean; onToggle: () => void }) {
  const { p } = useFig()
  const figure = module.figures[index]
  const label = open ? p('Fechar o detalhe', 'Close the detail') : p('Detalhar este passo', 'Explain this step in detail')
  const more = (
    <button type="button" className="s-more" onClick={onToggle} aria-expanded={open} aria-label={`${label}: ${step.question}`}>
      {label}
    </button>
  )
  const found = (
    <p className="s-found">
      <Rich>{step.found}</Rich>
    </p>
  )
  const paragraph = (text: string) => (
    <p key={text}>
      <Rich>{text}</Rich>
    </p>
  )
  const panel = <Panel def={figure} dataFile={module.dataFile} detailed={open} />
  const how = open ? (
    <div className="s-how">
      <h3>{p('Como fiz, passo a passo', 'How I did it, step by step')}</h3>
      <ol>
        {step.how.map((item) => (
          <li key={item}>
            <Rich>{item}</Rich>
          </li>
        ))}
      </ol>
    </div>
  ) : null
  const notes = open ? (
    <div className="s-notes">
      {step.notes.map((note) => (
        <div key={note.title}>
          <h3>{note.title}</h3>
          <p>
            <Rich>{note.text}</Rich>
          </p>
        </div>
      ))}
    </div>
  ) : null

  return (
    <li className="s-step">
      <span className="s-knot" aria-hidden="true" />
      {figure.wide ? (
        <>
          <div className="s-wide">
            <h2 className="s-h2">{step.question}</h2>
            <div className="s-text">{step.text.slice(0, -1).map(paragraph)}</div>
            <div className="s-text">
              {step.text.slice(-1).map(paragraph)}
            </div>
            <div className="s-text">
              {found}
              {more}
            </div>
          </div>
          {panel}
        </>
      ) : (
        // With the detail open, the figure also carries its table: the calculation sits beside it.
        <div className={open ? 's-side s-open' : 's-side'}>
          <div className="s-text">
            <h2 className="s-h2">{step.question}</h2>
            {step.text.map(paragraph)}
            <div className="s-takeaway">
              {found}
              {more}
            </div>
          </div>
          {how}
          <div className="s-evidence">
            {panel}
            {notes}
          </div>
        </div>
      )}
      {open && (figure.wide || step.code) ? (
        <div className={figure.wide ? 's-detail s-detail-wide' : 's-detail'}>
          {figure.wide ? how : null}
          {figure.wide ? notes : null}
          {step.code ? <Code id={step.code} /> : null}
        </div>
      ) : null}
    </li>
  )
}

function DataPath({ rows }: { rows: Story['path'] }) {
  const { p } = useFig()
  const { ref, state } = useSeen<HTMLOListElement>()
  return (
    <section className="s-path">
      <h2 className="s-h2">{p('O caminho do dado', 'The path of the data')}</h2>
      <ol ref={ref} className={`s-trail${state}`}>
        {rows.map((row) => (
          <li key={row.table}>
            <code>{row.table}</code>
            <strong>{row.size}</strong>
            <span>{row.why}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function StoryView({ slug, module }: { slug: Slug; module: StoryModule }) {
  const { lang, path, project } = useLang()
  const { p } = useFig()
  const story = module.story[lang]
  useSeo(slug, lang)

  const [params, setParams] = useSearchParams()
  const detailed = params.get('view') === 'detailed'
  // Steps the reader opened or closed one by one; choosing a reading clears them.
  const [own, setOwn] = useState<Record<number, boolean>>({})
  const choose = (full: boolean) => {
    setOwn({})
    setParams(full ? { view: 'detailed' } : {}, { replace: true, preventScrollReset: true })
  }
  const time = minutes(story)
  const provenance = studyProvenance[slug]
  const at = storyOrder.indexOf(slug)
  const previous = storyOrder[(at + storyOrder.length - 1) % storyOrder.length]
  const next = storyOrder[(at + 1) % storyOrder.length]

  return (
    <div className="s-page">
      <p className="s-crumb">
        <Link to={path('/')}>← {p('Projetos', 'Projects')}</Link>
        <span aria-hidden="true">/</span>
        <span>{names[slug][lang]}</span>
      </p>
      <header className="s-top">
        <div>
          <h1 className="s-h1">{story.question}</h1>
          <p className="s-answer">
            <Rich>{story.answer}</Rich>
          </p>
        </div>
        <dl className="s-card">
          <div>
            <dt>{p('Evidência', 'Evidence')}</dt>
            <dd className="s-evidence-meta">
              <EvidenceBadge slug={slug} lang={lang} />
              {provenance.decisions.length > 0 ? (
                <span className="s-links">
                  {provenance.decisions.map((adr) => (
                    <a key={adr.id} href={adr.path} className="s-lk">
                      {adr.label}
                    </a>
                  ))}
                </span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt>{p('Dados', 'Data')}</dt>
            <dd>{story.data}</dd>
          </div>
          <div>
            <dt>{p('Ferramentas', 'Tools')}</dt>
            <dd>{story.tools}</dd>
          </div>
          <div>
            <dt>{p('Código', 'Code')}</dt>
            <dd className="s-links">
              {module.links.map((link) => (
                <a key={link.path} href={`${REPO}/${link.path}`} className="s-lk">
                  {link.label[lang]}
                </a>
              ))}
            </dd>
          </div>
        </dl>
      </header>

      <div className="s-mode">
        <div role="group" aria-label={p('Tamanho da explicação', 'Length of the explanation')} className="s-choice">
          <button type="button" aria-pressed={!detailed} onClick={() => choose(false)}>
            {p('Resumida', 'Summary')}, {time.short} min
          </button>
          <button type="button" aria-pressed={detailed} onClick={() => choose(true)}>
            {p('Detalhada', 'Detailed')}, {time.full} min
          </button>
        </div>
        <p>
          {p(
            `O raciocínio é o mesmo, em ${story.steps.length} passos. A detalhada acrescenta como fiz cada um, o código e os números.`,
            `Same reasoning, in ${story.steps.length} steps. The detailed one adds how I did each step, the code and the numbers.`,
          )}
        </p>
      </div>

      {detailed ? (
        <section className="s-context">
          <h2 className="s-h2">{p('De onde vem o problema', 'Where the problem comes from')}</h2>
          {story.context.map((text) => (
            <p key={text}>
              <Rich>{text}</Rich>
            </p>
          ))}
        </section>
      ) : null}

      <ol className="s-steps">
        {story.steps.map((step, i) => {
          const open = own[i] ?? detailed
          return (
            <StepView
              key={step.question}
              step={step}
              module={module}
              index={i}
              open={open}
              onToggle={() => setOwn((current) => ({ ...current, [i]: !open }))}
            />
          )
        })}
      </ol>

      <section className="s-end">
        <div>
          <h2>{p('Conclusão', 'Conclusion')}</h2>
          <p className="s-said">{joined(story.conclusion)}</p>
        </div>
        <div>
          <h3>{p('O que eu faria', 'What I would do')}</h3>
          {story.would.map((text) => (
            <p key={text}>
              <Rich>{text}</Rich>
            </p>
          ))}
          {detailed ? (
            <>
              <h3>{p('O que me faria mudar de ideia', 'What would change my mind')}</h3>
              <p>{story.change}</p>
            </>
          ) : null}
        </div>
        <div>
          <h3>{p('O que estes dados não dizem', 'What these data do not say')}</h3>
          <ul>
            {story.limits.map((text) => (
              <li key={text}>
                <Rich>{text}</Rich>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {detailed ? <DataPath rows={story.path} /> : null}

      <p className="s-report">
        {p('Quer conferir tudo? ', 'Want to check everything? ')}
        <Link to={`${path(`/projects/${slug}/report`)}${detailed ? '?view=detailed' : ''}`} className="s-lk" style={{ display: 'inline' }}>
          {p('Relatório técnico completo', 'Full technical report')}
        </Link>
        {p(
          ', com todos os resultados, o método e os comandos para refazer.',
          ', with every result, the method and the commands to reproduce it.',
        )}
      </p>
      <nav aria-label={p('Outros projetos', 'Other projects')} className="s-next">
        <Link to={project(previous)}>← {names[previous][lang]}</Link>
        <Link to={project(next)}>{names[next][lang]} →</Link>
      </nav>
    </div>
  )
}

export function StoryPage() {
  const { slug } = useParams<{ slug: string }>()
  if (!slug || !storyOrder.includes(slug as Slug)) return <NotFoundPage />
  const View = views[slug as Slug]
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-screen" />}>
      <View key={slug} />
    </Suspense>
  )
}
