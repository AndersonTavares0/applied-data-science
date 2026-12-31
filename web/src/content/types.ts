export type Lang = 'en' | 'pt'

export type Slug =
  | 'retail-analytics'
  | 'late-delivery'
  | 'voice-of-customer'
  | 'route-or-period'
  | 'focus-vs-naive'
  | 'cvm-leverage'
  | 'pipeline-reliability'
  | 'slm-viability'

export type CollectionSlug = 'olist' | 'tested-claims' | 'reliability'
export type EvidenceStatus =
  | 'descriptive'
  | 'predictive'
  | 'post-hoc'
  | 'pre-specified-null'
  | 'pre-specified-descriptive'
  | 'decision-study'

export type SectionId =
  | 'question'
  | 'why'
  | 'data'
  | 'method'
  | 'findings'
  | 'implications'
  | 'limitations'
  | 'reproduction'

export interface ChartCopy {
  title: string
  subtitle: string
  note: string
  description: string
}

export interface Metric {
  value: string
  label: string
  note: string
}

export interface ProjectSummary {
  question: string
  headline: string
  headlineNote: string
}

export interface ProjectContent {
  title: string
  deck: string
  heroStats: Metric[]
  sectionLabels: Record<SectionId, string>
  tocTitle: string
  question: string[]
  why: string[]
  data: string[]
  method: { intro: string[]; steps: string[] }
  findings: { intro: string[]; bullets: string[]; outro: string[] }
  implications: { intro: string[]; items: { title: string; body: string }[] }
  limitations: string[]
  reproduction: { intro: string; commands: string[]; note: string }
  charts: Record<string, ChartCopy>
}

/** Copy of the technical reports. */
export interface SiteContent {
  nav: { projectNav: string; nextProject: string; previousProject: string; sourceNote: string }
  summaries: Record<Slug, ProjectSummary>
  projects: Record<Slug, ProjectContent>
  footer: { licence: string }
  common: { limitationLabel: string; openSource: string; sourceLabel: string }
}
