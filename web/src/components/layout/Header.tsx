import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { projectOrder } from '../../content'
import type { Lang } from '../../content/types'
import { useLang } from '../../lib/useLang'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const { t } = useLang()
  const label = theme === 'dark' ? t.nav.themeLight : t.nav.themeDark
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  )
}

function LanguageSwitch({ lang }: { lang: Lang }) {
  const { switchTo, t } = useLang()
  return (
    <Link
      to={switchTo}
      hrefLang={lang === 'en' ? 'pt-BR' : 'en'}
      aria-label={t.nav.switchLanguage}
      className="inline-flex h-9 items-center rounded-md border border-rule px-2.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
    >
      {lang === 'en' ? 'PT' : 'EN'}
    </Link>
  )
}

const itemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-[0.95rem] no-underline transition-colors',
    isActive ? 'bg-surface-2 text-ink' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
  )

/** The navigation list, shared by the desktop sidebar and the mobile sheet. */
function NavList() {
  const { t, path, project } = useLang()
  return (
    <nav aria-label={t.nav.menu} className="flex flex-col gap-1">
      <NavLink to={path('/')} end className={itemClass}>
        {({ isActive }) => (
          <>
            <span className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')} />
            {t.nav.home}
          </>
        )}
      </NavLink>
      <NavLink to={path('/collections/olist')} className={itemClass}>
        {({ isActive }) => (
          <>
            <span className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')} />
            {t.nav.collection}
          </>
        )}
      </NavLink>
      <p className="mt-5 px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
        {t.nav.projects}
      </p>
      {projectOrder.map((slug) => {
        const item = t.projects[slug]
        return (
          <NavLink key={slug} to={project(slug)} className={itemClass}>
            {({ isActive }) => (
              <>
                <span className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')} />
                <span className="font-mono text-[11px] text-muted">{item.kicker.split('·')[0].trim().split(' ').pop()}</span>
                <span className="leading-snug">{item.shortTitle}</span>
              </>
            )}
          </NavLink>
        )
      })}
      <NavLink to={path('/about')} className={(state) => cn(itemClass(state), 'mt-5')}>
        {({ isActive }) => (
          <>
            <span className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')} />
            {t.nav.about}
          </>
        )}
      </NavLink>
    </nav>
  )
}

/** Desktop: a fixed-height column that scrolls on its own. */
export function Sidebar() {
  const { lang, path, t } = useLang()
  return (
    <aside className="hidden border-r border-rule bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:px-3 lg:py-5">
      <Link to={path('/')} className="mb-6 block px-3 no-underline">
        <span className="block font-sans text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
          Applied Data Science
        </span>
        <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Anderson Tavares
        </span>
      </Link>
      <NavList />
      <div className="mt-auto flex flex-col gap-3 px-1 pt-6">
        <p className="flex items-start gap-2 px-2 text-xs leading-snug text-muted">
          <span className="anim-pulse mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />
          {t.nav.sourceNote}
        </p>
        <div className="flex items-center gap-1.5 px-2">
          <LanguageSwitch lang={lang} />
          <ThemeToggle />
        </div>
      </div>
    </aside>
  )
}

/**
 * Mobile: a plain top bar and a full-screen sheet. The sheet is a sibling of the
 * bar, not a child: a `backdrop-filter` on an ancestor makes `position: fixed`
 * resolve against that ancestor, which collapsed the old menu to a 61px strip.
 */
export function MobileBar() {
  const { lang, t, path } = useLang()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-rule bg-paper px-4">
        <Link to={path('/')} className="font-sans text-base font-semibold tracking-[-0.01em] text-ink no-underline">
          Applied Data Science
        </Link>
        <div className="flex items-center gap-1.5">
          <LanguageSwitch lang={lang} />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>
      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-14 z-30 overflow-y-auto bg-paper px-4 pb-10 pt-5"
        >
          <NavList />
        </div>
      ) : null}
    </div>
  )
}
