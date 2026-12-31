import data from './snippets.json'

export type SnippetId = keyof typeof data

export interface Snippet {
  title: { pt: string; en: string }
  path: string
  start: number
  end: number
  code: string
}

export const snippets: Record<SnippetId, Snippet> = data
