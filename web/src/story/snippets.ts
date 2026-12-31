import type data from './snippets.json'

export type SnippetId = keyof typeof data

export interface Snippet {
  title: { pt: string; en: string }
  path: string
  start: number
  end: number
  code: string
}

export type SnippetMap = Record<SnippetId, Snippet>

let cached: SnippetMap | null = null
let pending: Promise<SnippetMap> | null = null

export function getCachedSnippets(): SnippetMap | null {
  return cached
}

export function loadSnippets(): Promise<SnippetMap> {
  if (cached) return Promise.resolve(cached)
  if (!pending) {
    pending = import('./snippets.json').then((mod) => {
      cached = mod.default as SnippetMap
      return cached
    })
  }
  return pending
}
