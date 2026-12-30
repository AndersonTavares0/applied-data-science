import { useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { content, getLang } from '../../content'
import { useLang } from '../../lib/useLang'
import { usePref } from '../../lib/usePref'
import { CommandPalette } from './CommandPalette'
import { Footer } from './Footer'
import { MobileBar, Sidebar } from './Header'

export function Layout() {
  const { pathname, hash } = useLocation()
  const { lang, t } = useLang()
  const [collapsed, setCollapsed] = usePref('ads:sidebar-collapsed')
  const [compact, setCompact] = usePref('ads:compact')
  const arrivedAt = useRef<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const actions = useMemo(
    () => ({ compact, setCompact, collapsed, setCollapsed }),
    [compact, setCompact, collapsed, setCollapsed],
  )

  useEffect(() => {
    document.documentElement.dataset.density = compact ? 'compact' : 'comfortable'
  }, [compact])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.documentElement.lang = content[lang].htmlLang
  }, [lang])

  useEffect(() => {
    const arrived = arrivedAt.current !== pathname
    arrivedAt.current = pathname
    if (hash) {
      // Arriving on a page with a hash (/projects -> /#projects): the router changes the
      // URL without moving the page. Links within a page are left to the browser.
      if (arrived) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  // Keep getLang referenced: the language is also derived from the path here so
  // a direct link to /pt/about gets the right document language on first paint.
  void getLang(pathname)

  return (
    <div
      className={`min-h-screen lg:grid ${
        collapsed ? 'lg:grid-cols-[4.25rem_minmax(0,1fr)]' : 'lg:grid-cols-[16rem_minmax(0,1fr)]'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
      >
        {t.nav.skip}
      </a>
      <Sidebar
        collapsed={collapsed}
        onCollapse={setCollapsed}
        compact={compact}
        onCompact={setCompact}
        onSearch={() => setPaletteOpen(true)}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={actions} />
      <div className="flex min-w-0 flex-col">
        <MobileBar onSearch={() => setPaletteOpen(true)} />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  )
}
