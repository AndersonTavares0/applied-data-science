import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search } from 'lucide-react'
import { projectOrder } from '../../content'
import { useLang } from '../../lib/useLang'
import { useTheme } from '../../lib/theme'

export interface PaletteActions {
  compact: boolean
  setCompact: (value: boolean) => void
  collapsed: boolean
  setCollapsed: (value: boolean) => void
}

interface Entry {
  id: string
  group: 'pages' | 'actions'
  label: string
  run: () => void
}

/** Ctrl/⌘ K: jump to any page or flip a preference without leaving the keyboard. */
export function CommandPalette({
  open,
  onClose,
  actions,
}: {
  open: boolean
  onClose: () => void
  actions: PaletteActions
}) {
  const { t, path, project, switchTo } = useLang()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  const entries = useMemo<Entry[]>(() => {
    const go = (to: string) => () => navigate(to)
    return [
      { id: 'home', group: 'pages', label: t.nav.home, run: go(path('/')) },
      { id: 'collection', group: 'pages', label: t.nav.collection, run: go(path('/collections/olist')) },
      { id: 'collection-tested', group: 'pages', label: t.nav.collectionTested, run: go(path('/collections/tested-claims')) },
      { id: 'collection-reliability', group: 'pages', label: t.nav.collectionReliability, run: go(path('/collections/reliability')) },
      ...projectOrder.map((slug) => ({
        id: slug,
        group: 'pages' as const,
        label: t.projects[slug].title,
        run: go(project(slug)),
      })),
      { id: 'about', group: 'pages', label: t.nav.about, run: go(path('/about')) },
      {
        id: 'theme',
        group: 'actions',
        label: theme === 'dark' ? t.nav.themeLight : t.nav.themeDark,
        run: toggle,
      },
      { id: 'lang', group: 'actions', label: t.nav.switchLanguage, run: go(switchTo) },
      {
        id: 'density',
        group: 'actions',
        label: actions.compact ? t.nav.comfortable : t.nav.compact,
        run: () => actions.setCompact(!actions.compact),
      },
      {
        id: 'sidebar',
        group: 'actions',
        label: actions.collapsed ? t.nav.expand : t.nav.collapse,
        run: () => actions.setCollapsed(!actions.collapsed),
      },
    ]
  }, [t, path, project, switchTo, navigate, theme, toggle, actions])

  const shown = entries.filter((entry) => entry.label.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (open) {
      setQuery('')
      setIndex(0)
      input.current?.focus()
    }
  }, [open])

  if (!open) return null

  const choose = (entry: Entry | undefined) => {
    if (!entry) return
    onClose()
    entry.run()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
    else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIndex((value) => Math.min(value + 1, shown.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIndex((value) => Math.max(value - 1, 0))
    } else if (event.key === 'Enter') choose(shown[index])
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[15vh]"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.search}
        onKeyDown={onKeyDown}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-rule bg-surface shadow-xl"
      >
        <div className="flex items-center gap-3 border-b border-rule px-4">
          <Search className="h-4 w-4 text-muted" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setIndex(0)
            }}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.search}
            className="h-12 w-full bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-muted"
          />
        </div>
        <ul role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {shown.length === 0 ? <li className="px-3 py-6 text-center text-sm text-muted">{t.nav.searchEmpty}</li> : null}
          {shown.map((entry, i) => (
            <li key={entry.id} role="option" aria-selected={i === index}>
              <button
                type="button"
                onClick={() => choose(entry)}
                onMouseMove={() => setIndex(i)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                  i === index ? 'bg-surface-2 text-ink' : 'text-ink-soft'
                }`}
              >
                <span>{entry.label}</span>
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  {entry.group === 'pages' ? t.nav.groupPages : t.nav.groupActions}
                  {i === index ? <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
