import type { ComponentType } from 'react'
import type { Lang } from '../content/types'
import type { SnippetId } from './snippets'

/** A string in both languages, kept side by side so neither can be forgotten. */
export type Both = Record<Lang, string>

export interface Note {
  title: string
  text: string
}

export interface Step {
  /** The question this step answers. */
  question: string
  text: string[]
  /** What was found. Questions and findings alone must tell the project. */
  found: string
  /** Detailed reading: the calculation, one action per line, with the real numbers. */
  how: string[]
  notes: Note[]
  code?: SnippetId
}

export interface Story {
  question: string
  answer: string
  data: string
  tools: string
  /** Detailed reading only: where the problem comes from. */
  context: string[]
  steps: Step[]
  conclusion: string
  would: string[]
  /** Detailed reading only: what evidence would change the conclusion. */
  change: string
  limits: string[]
  path: { table: string; size: string; why: string }[]
}

export interface FigTable {
  head: string[]
  rows: string[][]
}

export interface FigTools {
  lang: Lang
  /** Picks the Portuguese or the English text. */
  p: (pt: string, en: string) => string
  /** Formats a number in the page language. */
  n: (value: number, digits?: number) => string
  /** Same, always with a sign. */
  s: (value: number, digits?: number) => string
}

export interface FigDef {
  title: Both
  sub?: Both
  note?: Both
  Body: ComponentType
  /** Needs the full page width. */
  wide?: boolean
  /** The body lays out caption and footer itself, through `Split`. */
  split?: boolean
  table?: (tools: FigTools) => FigTable
  /** Repository path of the code behind the figure; omitted for invented examples. */
  code?: string
}

export interface StoryModule {
  story: Record<Lang, Story>
  figures: FigDef[]
  links: { label: Both; path: string }[]
  /** Committed JSON behind the figures. */
  dataFile: string
}
