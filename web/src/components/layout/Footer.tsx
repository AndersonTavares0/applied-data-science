import { Link } from 'react-router-dom'
import { Code2, Link2, Mail } from 'lucide-react'
import { useLang } from '../../lib/useLang'

const link = 'inline-flex min-h-11 items-center gap-1.5 text-ink-soft no-underline hover:text-brand hover:underline'

/** One slim bar: identity and links on one line, licence and stack below. */
export function Footer() {
  const { t, path } = useLang()

  return (
    <footer className="mt-16 border-t border-rule bg-surface">
      <div className="mx-auto flex max-w-site flex-col gap-2 px-4 py-5 text-sm sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-ink">
            <span className="font-semibold">Anderson Tavares</span>
            <span className="text-muted"> · {t.footer.line}</span>
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <li>
              <Link to={path('/archive')} className={link}>
                {t.nav.archive}
              </Link>
            </li>
            <li>
              <Link to={path('/method')} className={link}>
                {t.nav.method}
              </Link>
            </li>
            <li>
              <Link to={path('/about')} className={link}>
                {t.nav.about}
              </Link>
            </li>
            <li>
              <a href="https://github.com/AndersonTavares0/applied-data-science" className={link}>
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                GitHub
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/andersonlimatavares" className={link}>
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                LinkedIn
              </a>
            </li>
            <li>
              <a href="mailto:anderson.g.tavares@gmail.com" className={link}>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </a>
            </li>
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          {t.footer.licence} · {t.nav.builtWith} · {t.footer.note}
        </p>
      </div>
    </footer>
  )
}
