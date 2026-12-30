import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import {
  EvidenceBadge,
  dataArtifactUrl,
  studyProvenance,
} from '../components/ui/EvidenceBadge'

export function ArchivePage() {
  const { lang, t, path, project } = useLang()
  const archive = t.archive
  useSeo(archive.metaTitle, archive.metaDescription, lang)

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
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3rem]">
            {archive.title}
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-2.5 py-0.5 font-mono text-xs font-medium text-ink">
            <span aria-hidden="true" style={{ color: 'var(--chart-null)' }}>
              ○
            </span>
            {archive.badgeLabel}
          </span>
        </div>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{archive.lead}</p>
      </header>

      <div className="mt-8 space-y-8">
        {archive.studies.map((study) => {
          const provenance = studyProvenance[study.slug]
          const adr = provenance.decisions[0]
          const jsonName = provenance.dataFile.split('/').pop() ?? provenance.dataFile
          const fields = [
            { label: archive.fields.estimand, value: study.estimand },
            { label: archive.fields.baseline, value: study.baseline },
            { label: archive.fields.decisionRule, value: study.decisionRule },
            { label: archive.fields.effectiveN, value: study.effectiveN },
            { label: archive.fields.sensitivity, value: study.sensitivity },
            { label: archive.fields.attrition, value: study.attrition },
            { label: archive.fields.wouldChange, value: study.wouldChange },
          ]
          return (
            <article
              key={study.slug}
              className="rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
                <div className="max-w-[68ch]">
                  <p className="font-mono text-xs font-semibold text-brand tabular-nums">
                    {study.number}
                  </p>
                  <h2 className="mt-1.5 font-display text-[1.55rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.8rem]">
                    {study.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{study.question}</p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <EvidenceBadge slug={study.slug} lang={lang} />
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-soft">
                    <span aria-hidden="true" style={{ color: 'var(--chart-null)' }}>
                      ○
                    </span>
                    {archive.badgeLabel}
                  </span>
                </div>
              </div>

              <dl className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2">
                {fields.map((field) => (
                  <div key={field.label}>
                    <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                      {field.label}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-ink-soft">{field.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4">
                <Link
                  to={project(study.slug)}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
                >
                  {study.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {adr ? (
                  <a
                    href={adr.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-mono text-xs text-muted no-underline hover:text-brand hover:underline"
                  >
                    {adr.label}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : null}
                <a
                  href={dataArtifactUrl(study.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-mono text-xs text-muted no-underline hover:text-brand hover:underline"
                >
                  {jsonName}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          )
        })}
      </div>

      <section aria-labelledby="archive-lessons-heading" className="mt-10 border-t border-rule pt-8">
        <div className="max-w-[70ch]">
          <h2
            id="archive-lessons-heading"
            className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.9rem]"
          >
            {archive.lessonsHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{archive.lessonsIntro}</p>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
          {archive.lessons.map((lesson) => (
            <div key={lesson.title} className="border-t border-rule pt-4">
              <h3 className="text-base font-semibold text-ink">{lesson.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{lesson.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-rule pt-6">
        <h2 className="font-display text-xl font-semibold text-ink">{archive.provenanceHeading}</h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
          {archive.provenanceNote}
        </p>
      </section>
    </div>
  )
}
