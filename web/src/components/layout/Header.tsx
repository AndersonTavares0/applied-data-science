import { Moon, Sun } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../lib/theme'
import { useLang } from '../../lib/useLang'

const REPO = 'https://github.com/AndersonTavares0/applied-data-science'

export function Header() {
  const { lang, path, switchTo } = useLang()
  const { theme, toggle } = useTheme()
  const { pathname, search } = useLocation()
  const pt = lang === 'pt'
  // With or without the final slash, /pt and /pt/ are the same page.
  const here = pathname.replace(/\/+$/, '') || '/'
  const current = (target: string) => (here === (path(target).replace(/\/+$/, '') || '/') ? 'page' : undefined)
  const themeLabel = pt ? `Mudar para o tema ${theme === 'dark' ? 'claro' : 'escuro'}` : `Switch to the ${theme === 'dark' ? 'light' : 'dark'} theme`

  return (
    <header className="s-page site-head">
      <Link to={path('/')} className="site-name">
        Anderson Tavares
      </Link>
      <nav aria-label={pt ? 'Principal' : 'Main'}>
        <Link to={path('/')} aria-current={current('/')}>
          {pt ? 'Projetos' : 'Projects'}
        </Link>
        <Link to={path('/about')} aria-current={current('/about')}>
          {pt ? 'Sobre' : 'About'}
        </Link>
        <a href={REPO}>GitHub</a>
        <Link to={`${switchTo}${search}`} lang={pt ? 'en' : 'pt-BR'} hrefLang={pt ? 'en' : 'pt-BR'}>
          {pt ? 'English' : 'Português'}
        </Link>
        <button type="button" onClick={toggle} aria-label={themeLabel} title={themeLabel}>
          {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
      </nav>
    </header>
  )
}
