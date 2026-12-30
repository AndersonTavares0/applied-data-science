import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search } from 'lucide-react'
import { projectOrder } from '../../content'
import { useLang } from '../../lib/useLang'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'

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
  /** More text the search reads; the part that matched is shown under the label. */
  text?: string[]
  run: () => void
}

/** Lower case without accents, so "metodo" finds "Método". */
const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Entries containing every typed word, label matches first. */
function search(entries: Entry[], query: string): { entry: Entry; match?: string }[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return entries.map((entry) => ({ entry }))
  const inLabel: { entry: Entry }[] = []
  const inText: { entry: Entry; match?: string }[] = []
  for (const entry of entries) {
    const label = fold(entry.label)
    if (words.every((word) => label.includes(word))) {
      inLabel.push({ entry })
      continue
    }
    const text = entry.text ?? []
    const all = [label, ...text.map(fold)].join(' ')
    if (words.every((word) => all.includes(word))) {
      const missing = words.filter((word) => !label.includes(word))
      inText.push({ entry, match: text.find((part) => missing.some((word) => fold(part).includes(word))) })
    }
  }
  return [...inLabel, ...inText]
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
  const dialog = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)
  const base = useId().replace(/:/g, '')

  const entries = useMemo<Entry[]>(() => {
    const go = (to: string) => () => navigate(to)
    return [
      { id: 'home', group: 'pages', label: t.nav.home, run: go(path('/')) },
      { id: 'collection', group: 'pages', label: t.nav.collection, run: go(path('/collections/olist')) },
      { id: 'collection-reliability', group: 'pages', label: t.nav.collectionReliability, run: go(path('/collections/reliability')) },
      { id: 'archive', group: 'pages', label: t.nav.archive, text: [t.archive.title, t.archive.lead], run: go(path('/archive')) },
      { id: 'method', group: 'pages', label: t.nav.method, run: go(path('/method')) },
      ...projectOrder.map((slug) => {
        const study = t.home.projects.find((item) => item.slug === slug)
        return {
          id: slug,
          group: 'pages' as const,
          label: t.projects[slug].title,
          text: study && [study.question, study.headline, study.tags.join(' · '), study.method],
          run: go(project(slug)),
        }
      }),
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

  const shown = search(entries, query)
  const activeEntry = shown[index]?.entry
  const activeOptionId = activeEntry ? `${base}-option-${activeEntry.id}` : undefined

  useEffect(() => {
    if (!open) return
    restoreFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setQuery('')
    setIndex(0)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    input.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      const target = restoreFocus.current
      restoreFocus.current = null
      if (target && document.contains(target)) target.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open || !activeOptionId) return
    const active = document.getElementById(activeOptionId)
    active?.scrollIntoView({ block: 'nearest' })
  }, [activeOptionId, open])

  if (!open) return null

  const choose = (entry: Entry | undefined) => {
    if (!entry) return
    onClose()
    entry.run()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'Tab') {
      const root = dialog.current
      if (!root) return
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement
      if (event.shiftKey) {
        if (current === first || !root.contains(current)) {
          event.preventDefault()
          last.focus()
        }
      } else if (current === last || !root.contains(current)) {
        event.preventDefault()
        first.focus()
      }
      return
    }
    if (shown.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIndex((value) => Math.min(value + 1, shown.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIndex((value) => Math.max(value - 1, 0))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setIndex(shown.length - 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(activeEntry)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] sm:pt-[15vh]"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.search}
        onKeyDown={onKeyDown}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-rule bg-surface shadow-xl"
      >
        <div className="flex items-center gap-3 border-b border-rule px-4 focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setIndex(0)
            }}
            placeholder={t.nav.searchPlaceholder}
            role="combobox"
            aria-label={t.nav.search}
            aria-expanded="true"
            aria-controls={`${base}-listbox`}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full bg-transparent text-[0.95rem] text-ink focus-visible:outline-none placeholder:text-muted"
          />
        </div>
        <ul
          id={`${base}-listbox`}
          role="listbox"
          aria-label={t.nav.search}
          className="max-h-[50vh] overflow-y-auto overscroll-contain p-2"
        >
          {shown.length === 0 ? (
            <li role="presentation" className="px-3 py-6 text-center text-sm text-muted">
              {t.nav.searchEmpty}
            </li>
          ) : null}
          {shown.map(({ entry, match }, i) => (
            <li
              key={entry.id}
              id={`${base}-option-${entry.id}`}
              role="option"
              aria-selected={i === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(entry)}
              onMouseMove={() => setIndex(i)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm',
                i === index ? 'bg-surface-2 text-ink' : 'text-ink-soft',
              )}
            >
              <span className="min-w-0">
                {entry.label}
                {match ? (
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{match}</span>
                ) : null}
              </span>
              <span className="flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">
                {entry.group === 'pages' ? t.nav.groupPages : t.nav.groupActions}
                {i === index ? <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
