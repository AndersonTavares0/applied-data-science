import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'

export function AboutPage() {
  const { lang, t, path } = useLang()
  const about = t.about
  useSeo(about.metaTitle, about.metaDescription, lang)

  return (
    <div className="mx-auto max-w-site px-4 pb-8 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to={path('/')}
        className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {t.common.backHome}
      </Link>

      <div className="mt-4 grid gap-10 border-b border-rule pb-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <h1 className="font-display text-[2.7rem] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[3.4rem]">
            {about.title}
          </h1>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent bg-surface px-3 py-1 text-xs font-semibold text-accent">
            {about.lookingFor}
          </p>
        </div>
        <div className="prose-editorial">
          {about.intro.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">{about.toolsHeading}</h2>
          <dl className="mt-5 divide-y divide-rule border-y border-rule">
            {about.tools.map((tool) => (
              <div key={tool.area} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="font-mono text-xs uppercase leading-relaxed tracking-[0.08em] text-muted">
                  {tool.area}
                </dt>
                <dd className="text-sm leading-relaxed text-ink-soft">{tool.items}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">{about.methodHeading}</h2>
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-soft">
            {about.methodBody}
          </p>
          <Link
            to={path('/method')}
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
          >
            {about.methodCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section className="mt-14 rounded-xl border border-rule bg-surface p-6 shadow-plate sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">{about.contactHeading}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{about.contactNote}</p>
            <p className="mt-5 text-xs leading-relaxed text-muted">{about.note}</p>
          </div>
          <ul className="divide-y divide-rule border-y border-rule">
            {about.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="flex min-h-11 flex-col items-start justify-between gap-1 px-1 py-3 no-underline transition-colors hover:text-brand sm:flex-row sm:items-center sm:gap-4"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    {link.label}
                  </span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {link.value}
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-rule pt-5">
          <Button asChild variant="primary" size="lg">
            <a href="mailto:anderson.g.tavares@gmail.com">
              <Mail className="h-4 w-4" aria-hidden="true" />
              {lang === 'pt' ? 'Enviar e-mail' : 'Send an email'}
            </a>
          </Button>
          <Badge variant="muted">{t.footer.licence}</Badge>
          <Link
            to={path('/archive')}
            className="inline-flex min-h-11 items-center text-xs font-semibold text-brand no-underline hover:underline"
          >
            {t.nav.archive}
          </Link>
        </div>
      </section>
    </div>
  )
}
