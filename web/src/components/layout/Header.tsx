import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Activity,
  Archive,
  BarChart3,
  BookOpen,
  Boxes,
  CalendarClock,
  Cpu,
  Home,
  Menu,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Rows3,
  Scale,
  Search,
  Server,
  ShieldCheck,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { collectionConfig } from '../../content'
import type { CollectionSlug, Lang, Slug } from '../../content/types'
import { useLang } from '../../lib/useLang'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const { t } = useLang()
  const label = theme === 'dark' ? t.nav.themeLight : t.nav.themeDark
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="h-11 w-11"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  )
}

function LanguageSwitch({ lang }: { lang: Lang }) {
  const { switchTo, t } = useLang()
  const target = lang === 'en' ? 'PT' : 'EN'
  return (
    <Link
      to={switchTo}
      hrefLang={lang === 'en' ? 'pt-BR' : 'en'}
      aria-label={`${target}, ${t.nav.switchLanguage}`}
      className="inline-flex h-11 items-center rounded-md border border-rule px-3 font-mono text-xs font-medium tracking-[0.08em] text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
    >
      {target}
    </Link>
  )
}

const projectIcons: Record<Slug, LucideIcon> = {
  'retail-analytics': BarChart3,
  'late-delivery': Activity,
  'voice-of-customer': MessageSquareText,
  'route-or-period': CalendarClock,
  'focus-vs-naive': TrendingUp,
  'cvm-leverage': Scale,
  'pipeline-reliability': ShieldCheck,
  'slm-viability': Cpu,
}

const groupLabels: Record<CollectionSlug, Record<Lang, string>> = {
  olist: { en: 'Olist studies · 01–04', pt: 'Estudos Olist · 01–04' },
  'tested-claims': {
    en: 'Methodological archive · 05–06',
    pt: 'Arquivo metodológico · 05–06',
  },
  reliability: {
    en: 'Reliability & ML · 07, 09',
    pt: 'Confiabilidade & ML · 07, 09',
  },
}

const studyGroups: CollectionSlug[] = ['olist', 'tested-claims', 'reliability']

const itemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-[0.95rem] no-underline transition-colors',
    isActive ? 'bg-surface-2 text-ink' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
  )

/** The navigation list, shared by the desktop sidebar and the mobile sheet. */
function NavList({ collapsed = false }: { collapsed?: boolean }) {
  const { lang, t, path, project } = useLang()

  const entry = (
    to: string,
    label: string,
    Icon: LucideIcon,
    opts: { end?: boolean; extra?: string; tag?: string } = {},
  ) => (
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
            <Icon
              className={cn('h-[18px] w-[18px]', isActive && 'text-brand')}
              aria-hidden="true"
            />
          ) : (
            <>
              <span
                className={cn('h-4 w-[3px] rounded-full', isActive ? 'bg-brand' : 'bg-transparent')}
              />
              {opts.tag ? (
                <span className="font-mono text-xs text-muted">{opts.tag}</span>
              ) : null}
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
      {entry(path('/collections/reliability'), t.nav.collectionReliability, Server)}
      {entry(path('/archive'), t.nav.archive, Archive)}
      {entry(path('/method'), t.nav.method, BookOpen)}
      {studyGroups.map((group) => (
        <div key={group} className="flex flex-col gap-1">
          {collapsed ? (
            <hr className="my-2 border-rule" />
          ) : (
            <p className="mt-5 px-3 pb-1 font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {groupLabels[group][lang]}
            </p>
          )}
          {collectionConfig[group].studies.map((slug) => {
            const item = t.projects[slug]
            return entry(project(slug), item.shortTitle, projectIcons[slug], {
              tag: item.kicker.split('·')[0].trim().split(' ').pop(),
            })
          })}
        </div>
      ))}
      {collapsed ? <hr className="my-2 border-rule" /> : null}
      {entry(path('/about'), t.nav.about, User, { extra: collapsed ? undefined : 'mt-5' })}
    </nav>
  )
}

const iconButton =
  'inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule text-ink-soft transition-colors hover:border-brand hover:text-brand'

/** Desktop: a fixed-height column whose links scroll on their own; folds to an icon rail. */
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
        'hidden border-r border-rule bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:py-5',
        collapsed ? 'lg:items-center lg:px-2' : 'lg:px-3',
      )}
    >
      <Link
        to={path('/')}
        className={cn('mb-5 block min-h-11 shrink-0 no-underline', collapsed ? 'text-center' : 'px-3')}
        aria-label={collapsed ? 'ADS, Applied Data Science' : undefined}
      >
        {collapsed ? (
          <span className="font-mono text-sm font-semibold text-ink">ADS</span>
        ) : (
          <>
            <span className="block font-sans text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
              Applied Data Science
            </span>
            <span className="mt-0.5 block font-mono text-xs uppercase tracking-[0.12em] text-muted">
              Anderson Tavares
            </span>
          </>
        )}
      </Link>
      <button
        type="button"
        onClick={onSearch}
        aria-label={collapsed ? t.nav.search : undefined}
        title={t.nav.search}
        className={cn(
          'mb-4 flex h-11 shrink-0 items-center rounded-lg border border-rule text-sm text-muted transition-colors hover:border-brand hover:text-ink',
          collapsed ? 'w-11 justify-center' : 'w-full gap-2 px-3',
        )}
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        {collapsed ? null : (
          <>
            <span className="flex-1 text-left">{t.nav.search}</span>
            <kbd className="rounded border border-rule px-1.5 font-mono text-xs">Ctrl K</kbd>
          </>
        )}
      </button>
      {/* Only the links scroll, so language and theme stay in view on short screens. */}
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
        <NavList collapsed={collapsed} />
      </div>
      <div className={cn('flex shrink-0 flex-col gap-3 border-t border-rule pt-4', collapsed ? 'items-center' : 'px-1')}>
        {collapsed ? null : (
          <p className="flex items-start gap-2 px-2 text-xs leading-snug text-muted">
            <span
              className="anim-pulse mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-brand"
              aria-hidden="true"
            />
            {t.nav.sourceNote}
          </p>
        )}
        <div
          className={cn(
            'flex gap-1.5',
            collapsed ? 'flex-col items-center' : 'flex-wrap items-center px-2',
          )}
        >
          <LanguageSwitch lang={lang} />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => onCompact(!compact)}
            aria-pressed={compact}
            aria-label={densityLabel}
            title={densityLabel}
            className={cn(iconButton, compact && 'border-brand text-brand')}
          >
            <Rows3 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onCollapse(!collapsed)}
            aria-label={collapseLabel}
            title={collapseLabel}
            className={iconButton}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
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
export function MobileBar({ onSearch }: { onSearch: () => void }) {
  const { lang, t, path } = useLang()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        toggleRef.current?.focus()
      }
      return
    }
    wasOpenRef.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const background = [
      document.getElementById('main'),
      document.querySelector('footer'),
      document.querySelector('aside'),
      document.querySelector('header'),
    ].filter((element): element is HTMLElement => element instanceof HTMLElement)
    const previousInert = background.map((element) => element.hasAttribute('inert'))
    for (const element of background) element.setAttribute('inert', '')

    const focusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => !element.hasAttribute('hidden'))

    focusable()[0]?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!dialogRef.current?.contains(active)) {
        event.preventDefault()
        first.focus()
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      background.forEach((element, index) => {
        if (!previousInert[index]) element.removeAttribute('inert')
      })
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-rule bg-paper px-4">
        <Link
          to={path('/')}
          className="inline-flex min-h-11 items-center font-sans text-base font-semibold tracking-[-0.01em] text-ink no-underline"
        >
          Applied Data Science
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitch lang={lang} />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={onSearch}
            aria-label={t.nav.search}
            title={t.nav.search}
            className="h-11 w-11"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            ref={toggleRef}
            variant="ghost"
            size="icon"
            className="h-11 w-11"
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
          ref={dialogRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
          className="fixed inset-x-0 bottom-0 top-14 z-50 overflow-y-auto bg-paper px-4 pb-10 pt-4"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {t.nav.menu}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.nav.close}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule text-ink-soft transition-colors hover:border-brand hover:text-brand"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <NavList />
        </div>
      ) : null}
    </div>
  )
}
