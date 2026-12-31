import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLang } from '../../lib/useLang'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  const { pathname, hash } = useLocation()
  const { lang } = useLang()
  const arrivedAt = useRef<string | null>(null)

  useEffect(() => {
    const arrived = arrivedAt.current !== pathname
    arrivedAt.current = pathname
    if (hash) {
      // The router changes the URL without moving the page; links within a page are left to the browser.
      if (arrived) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:font-semibold focus:text-paper"
      >
        {lang === 'pt' ? 'Pular para o conteúdo' : 'Skip to content'}
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
