import { useLang } from '../../lib/useLang'

export function Footer() {
  const { lang } = useLang()
  return (
    <footer className="s-page site-foot">
      <ul>
        <li><a href="mailto:anderson.g.tavares@gmail.com">anderson.g.tavares@gmail.com</a></li>
        <li><a href="https://www.linkedin.com/in/andersonlimatavares">LinkedIn</a></li>
        <li><a href="https://github.com/AndersonTavares0">GitHub</a></li>
      </ul>
      <p>
        {lang === 'pt'
          ? 'Código com licença MIT. Os dados seguem a licença de cada fonte, e os da Olist são de uso não comercial.'
          : 'Code under the MIT licence. Data follow the licence of each source, and the Olist data are for non-commercial use.'}
      </p>
    </footer>
  )
}
