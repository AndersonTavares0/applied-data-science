import { Link } from 'react-router-dom'
import { useLang } from '../lib/useLang'
import { useNotFoundSeo } from '../lib/useSeo'

export function NotFoundPage() {
  const { lang, path } = useLang()
  const pt = lang === 'pt'
  const title = pt ? 'Esta página não existe' : 'This page does not exist'
  const text = pt ? 'O endereço pode ter mudado. Os oito projetos estão na página inicial.' : 'The address may have changed. The eight projects are on the home page.'
  useNotFoundSeo(`${title} | Anderson Tavares`, text, lang)
  return (
    <div className="s-page" style={{ paddingTop: 48 }}>
      <h1 className="s-h1">{title}</h1>
      <p className="s-answer">{text}</p>
      <Link to={path('/')} className="s-lk" style={{ minHeight: 44, marginTop: 8 }}>
        {pt ? 'Ver os projetos' : 'See the projects'}
      </Link>
    </div>
  )
}
