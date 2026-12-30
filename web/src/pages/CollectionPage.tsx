import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { collectionConfig } from '../content'
import type { CaseSlug, Lang } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Button } from '../components/ui/button'
import {
  EvidenceBadge,
  dataArtifactUrl,
  studyProvenance,
} from '../components/ui/EvidenceBadge'

const complaintTakeaway: Record<Lang, string> = {
  en: 'On-time orders supply 70.3% of complaints; 68.9% of those are about the product.',
  pt: 'Pedidos no prazo respondem por 70,3% das reclamações; 68,9% delas são sobre produto.',
}

export function CollectionPage({ slug }: { slug: CaseSlug }) {
  const { lang, t, path, project } = useLang()
  const item = t.cases[slug]
  const config = collectionConfig[slug]
  useSeo(item.metaTitle, item.metaDescription, lang)

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to={path('/')}
        className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {t.common.backHome}
      </Link>

      <header className="mt-4 border-b border-rule pb-8">
        <h1 className="max-w-[22ch] font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3rem] lg:text-[3.3rem]">
          {item.title}
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-soft">{item.lead}</p>

        <div className="mt-7 grid gap-6 border-y border-rule py-5 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-ink">
              {item.takeawayLabel}
            </p>
            <p className="mt-2 max-w-prose text-[1.02rem] font-medium leading-relaxed text-ink">
              {item.takeaway}
            </p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-late">
              {item.caveatLabel}
            </p>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-soft">
              {item.caveat}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to={project(config.primary)}>
              {item.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to={path('/method')}>{t.nav.method}</Link>
          </Button>
        </div>
      </header>

      <div className="mt-2">
        {item.blocks.map((block) => {
          const provenance = studyProvenance[block.studySlug]
          const adr = provenance.decisions[0]
          const jsonName = provenance.dataFile.split('/').pop() ?? provenance.dataFile
          return (
            <article key={block.id} id={block.id} className="border-t border-rule py-8 first:border-t-0 first:pt-6">
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
                <div className="min-w-0">
                  <h2 className="max-w-[26ch] font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]">
                    {block.heading}
                  </h2>
                  <div className="prose-editorial mt-4">
                    {block.body.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>

                  {block.id === 'complaints' ? (
                    <p className="mt-4 max-w-prose border-y border-rule py-3 text-sm font-medium leading-relaxed text-ink">
                      {complaintTakeaway[lang]}
                    </p>
                  ) : null}

                  {block.takeaway ? (
                    <div className="mt-5 border-t border-rule pt-4">
                      <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                        {item.takeawayLabel}
                      </p>
                      <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-soft">
                        {block.takeaway}
                      </p>
                    </div>
                  ) : null}

                  {block.caveat ? (
                    <div className="mt-4 border-t border-rule pt-4">
                      <p className="font-mono text-xs uppercase tracking-[0.08em] text-late">
                        {item.caveatLabel}
                      </p>
                      <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-soft">
                        {block.caveat}
                      </p>
                    </div>
                  ) : null}
                </div>

                <aside className="lg:pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <EvidenceBadge slug={block.studySlug} lang={lang} />
                  </div>
                  <Link
                    to={project(block.studySlug)}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
                  >
                    {block.linkLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted">
                    {adr ? (
                      <a
                        href={adr.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-0.5 text-muted no-underline hover:text-brand hover:underline"
                      >
                        {adr.label}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                    <a
                      href={dataArtifactUrl(block.studySlug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-0.5 text-muted no-underline hover:text-brand hover:underline"
                    >
                      {jsonName}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </aside>
              </div>
            </article>
          )
        })}
      </div>

      <section
        aria-labelledby="case-method-heading"
        className="mt-6 border-t border-rule py-10"
      >
        <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:gap-14">
          <div>
            <h2
              id="case-method-heading"
              className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
            >
              {item.methodHeading}
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                {t.common.methodLabel}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.methodSummary}</p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-late">
                {t.common.limitationLabel}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.limitsSummary}</p>
            </div>
          </div>
        </div>
        <Link
          to={path('/method')}
          className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
        >
          {item.methodLinkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      <section className="pt-4">
        <div className="grid gap-6 rounded-xl border border-rule bg-surface p-6 shadow-plate sm:p-9 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div>
            <h2 className="max-w-[24ch] font-display text-[1.8rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.1rem]">
              {t.home.closing.heading}
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">
              {t.home.closing.body}
            </p>
          </div>
          <div className="lg:text-right">
            <Button asChild variant="outline" size="lg">
              <Link to={path('/about')}>
                {t.nav.about}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
