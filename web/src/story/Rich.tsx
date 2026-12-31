import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import type { Slug } from '../content/types'
import { useLang } from '../lib/useLang'

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([a-z-]+\))/

/** Keeps “São Paulo–Rio” and “Clopper-Pearson” on one line: no break after a dash between letters. */
export const joined = (text: string) => text.replace(/(\p{L})([–-])(\p{L})/gu, '$1\u2060$2\u2060$3')

/** Copy with the three marks it needs: **strong**, `code` and [text](project-slug). */
export function Rich({ children }: { children: string }) {
  const { project } = useLang()
  return children.split(TOKEN).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([a-z-]+)\)$/)
    if (link) {
      return (
        <Link key={i} to={project(link[2] as Slug)} className="s-lk">
          {joined(link[1])}
        </Link>
      )
    }
    if (part.startsWith('**')) return <strong key={i} className="s-b">{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={i} className="font-mono text-[0.88em]">{part.slice(1, -1)}</code>
    return <Fragment key={i}>{joined(part)}</Fragment>
  })
}
