import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Boxes,
  Home,
  FlaskConical,
  Menu,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Rows3,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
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

const projectIcons: LucideIcon[] = [BarChart3, Activity, MessageSquareText]

const itemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-[0.95rem] no-underline transition-colors',
    isActive ? 'bg-surface-2 text-ink' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
  )

/** The navigation list, shared by the desktop sidebar and the mobile sheet. */
function NavList({ collapsed = false }: { collapsed?: boolean }) {
  const { t, path, project } = useLang()

  const entry = (to: string, label: string, Icon: LucideIcon, opts: { end?: boolean; extra?: string; tag?: string } = {}) => (
    <NavLink
      key={to}
      to={to}
      end={opts.end}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={(state) => cn(itemClass(state), collapsed && 'justify-center px-0', opts.extra)}
    >
      {({ isActive }) => (
        <>
          {collapsed ? (
            <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-brand')} aria-hidden="true" />
          ) : (
            <>
              <span className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')} />
              {opts.tag ? <span className="font-mono text-[11px] text-muted">{opts.tag}</span> : null}
              <span className="leading-snug">{label}</span>
            </>
          )}
        </>
      )}
    </NavLink>
  )

  return (
    <nav aria-label={t.nav.menu} className="flex flex-col gap-1">
      {entry(path('/'), t.nav.home, Home, { end: true })}
      {entry(path('/collections/olist'), t.nav.collection, Boxes)}
      {entry(path('/collections/tested-claims'), t.nav.collectionTested, FlaskConical)}
      {collapsed ? (
        <hr className="my-2 border-rule" />
      ) : (
        <p className="mt-5 px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          {t.nav.projects}
        </p>
      )}
      {projectOrder.map((slug, i) => {
        const item = t.projects[slug]
        return entry(project(slug), item.shortTitle, projectIcons[i] ?? BarChart3, {
          tag: item.kicker.split('·')[0].trim().split(' ').pop(),
        })
      })}
      {collapsed ? <hr className="my-2 border-rule" /> : null}
      {entry(path('/about'), t.nav.about, User, { extra: collapsed ? undefined : 'mt-5' })}
    </nav>
  )
}

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-md border border-rule text-ink-soft transition-colors hover:border-brand hover:text-brand'

/** Desktop: a fixed-height column that scrolls on its own and folds to an icon rail. */
export function Sidebar({
  collapsed,
  onCollapse,
  compact,
  onCompact,
  onSearch,
}: {
  collapsed: boolean
  onCollapse: (value: boolean) => void
  compact: boolean
  onCompact: (value: boolean) => void
  onSearch: () => void
}) {
  const { lang, path, t } = useLang()
  const densityLabel = compact ? t.nav.comfortable : t.nav.compact
  const collapseLabel = collapsed ? t.nav.expand : t.nav.collapse
  return (
    <aside
      className={cn(
        'hidden border-r border-rule bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:py-5',
        collapsed ? 'lg:items-center lg:px-2' : 'lg:px-3',
      )}
    >
      <Link to={path('/')} className={cn('mb-5 block no-underline', collapsed ? 'text-center' : 'px-3')} aria-label="Applied Data Science">
        {collapsed ? (
          <span className="font-mono text-sm font-semibold text-ink">ADS</span>
        ) : (
          <>
            <span className="block font-sans text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
              Applied Data Science
            </span>
            <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Anderson Tavares
            </span>
          </>
        )}
      </Link>
      <button
        type="button"
        onClick={onSearch}
        aria-label={t.nav.search}
        title={t.nav.search}
        className={cn(
          'mb-4 flex h-9 items-center rounded-lg border border-rule text-sm text-muted transition-colors hover:border-brand hover:text-ink',
          collapsed ? 'w-9 justify-center' : 'w-full gap-2 px-3',
        )}
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        {collapsed ? null : (
          <>
            <span className="flex-1 text-left">{t.nav.search}</span>
            <kbd className="rounded border border-rule px-1.5 font-mono text-[10px]">Ctrl K</kbd>
          </>
        )}
      </button>
      <NavList collapsed={collapsed} />
      <div className={cn('mt-auto flex flex-col gap-3 pt-6', collapsed ? 'items-center' : 'px-1')}>
        {collapsed ? null : (
          <p className="flex items-start gap-2 px-2 text-xs leading-snug text-muted">
            <span className="anim-pulse mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />
            {t.nav.sourceNote}
          </p>
        )}
        <div className={cn('flex gap-1.5', collapsed ? 'flex-col items-center' : 'flex-wrap items-center px-2')}>
          <LanguageSwitch lang={lang} />
          <ThemeToggle />
          <button type="button" onClick={() => onCompact(!compact)} aria-pressed={compact} aria-label={densityLabel} title={densityLabel} className={cn(iconButton, compact && 'border-brand text-brand')}>
            <Rows3 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onCollapse(!collapsed)} aria-label={collapseLabel} title={collapseLabel} className={iconButton}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4" aria-hidden="true" /> : <PanelLeftClose className="h-4 w-4" aria-hidden="true" />}
          </button>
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
