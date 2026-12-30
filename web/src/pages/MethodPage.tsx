import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { projectOrder } from '../content'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import {
  dataArtifactUrl,
  studyProvenance,
} from '../components/ui/EvidenceBadge'

export function MethodPage() {
  const { lang, t, path, project } = useLang()
  const method = t.method
  useSeo(method.metaTitle, method.metaDescription, lang)

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to={path('/')}
        className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {t.common.backHome}
      </Link>

      <header className="mt-4 max-w-[72ch] border-b border-rule pb-8">
        <h1 className="font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3rem]">
          {method.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{method.lead}</p>
      </header>

      <section aria-labelledby="method-pipeline-heading" className="mt-8">
        <h2
          id="method-pipeline-heading"
          className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
        >
          {method.pipelineHeading}
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
          {method.pipelineIntro}
        </p>
        <ol className="mt-5 divide-y divide-rule border-y border-rule">
          {method.pipelineSteps.map((item, index) => (
            <li
              key={item.step}
              className="grid gap-2 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs text-muted tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-sm font-semibold text-ink">{item.step}</span>
              </div>
              <p className="max-w-prose text-sm leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="method-evidence-heading" className="mt-10">
        <h2
          id="method-evidence-heading"
          className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
        >
          {method.evidenceHeading}
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
          {method.evidenceIntro}
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-8">
          {method.evidenceItems.map((item) => (
            <div key={item.title} className="border-t border-rule pt-4">
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-soft">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="method-limits-heading" className="mt-10 border-t border-rule pt-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:gap-14">
          <div>
            <h2
              id="method-limits-heading"
              className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
            >
              {method.limitsHeading}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {method.limitsIntro}
            </p>
          </div>
          <ul className="space-y-3">
            {method.limits.map((limit) => (
              <li
                key={limit}
                className="flex gap-3 text-sm leading-relaxed text-ink-soft"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" aria-hidden="true" />
                <span>{limit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="method-commands-heading" className="mt-10 border-t border-rule pt-8">
        <h2
          id="method-commands-heading"
          className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
        >
          {method.commandsHeading}
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
          {method.commandsIntro}
        </p>
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {method.commands.map((block) => (
            <div key={block.label} className="rounded-xl border border-rule bg-surface p-4">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                {block.label}
              </p>
              <pre
                className="mt-3 overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-[12px] leading-relaxed text-ink"
                tabIndex={0}
                role="region"
                aria-label={block.label}
              >
                <code>{block.code.join('\n')}</code>
              </pre>
            </div>
          ))}
        </div>
        <p className="mt-3 max-w-prose text-xs leading-relaxed text-muted">
          {method.commandsNote}
        </p>
      </section>

      <section
        aria-labelledby="method-provenance-heading"
        className="mt-10 border-t border-rule pt-8"
      >
        <h2
          id="method-provenance-heading"
          className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
        >
          {method.provenanceHeading}
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
          {method.provenanceIntro}
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-8">
          {method.provenanceItems.map((item) => (
            <div key={item.title} className="border-t border-rule pt-4">
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-soft">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-rule pt-6">
          <h3 className="font-display text-xl font-semibold text-ink">{method.adrHeading}</h3>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
            {method.adrIntro}
          </p>
          <ul className="mt-5 divide-y divide-rule border-y border-rule">
            {projectOrder.map((slug) => {
              const provenance = studyProvenance[slug]
              const summary = t.home.projects.find((item) => item.slug === slug)
              const jsonName = provenance.dataFile.split('/').pop() ?? provenance.dataFile
              return (
                <li
                  key={slug}
                  className="grid gap-2 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-6"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {summary ? `${summary.number} · ${summary.title}` : slug}
                    </p>
                    <Link
                      to={project(slug)}
                      className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-brand no-underline hover:underline"
                    >
                      {t.common.readCase}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
                    {provenance.decisions.map((decision) => (
                      <a
                        key={decision.id}
                        href={decision.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1 font-mono text-xs text-muted no-underline hover:text-brand hover:underline"
                      >
                        {decision.label}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                    <a
                      href={dataArtifactUrl(slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-mono text-xs text-muted no-underline hover:text-brand hover:underline"
                    >
                      {jsonName}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="method-pix-heading"
        className="mt-10 rounded-xl border border-rule bg-surface-2/70 p-5 sm:p-6"
      >
        <h2
          id="method-pix-heading"
          className="font-display text-xl font-semibold text-ink"
        >
          {method.pixHeading}
        </h2>
        {method.pixBody.map((paragraph) => (
          <p key={paragraph} className="mt-2 max-w-prose text-sm leading-relaxed text-ink-soft">
            {paragraph}
          </p>
        ))}
      </section>
    </div>
  )
}
