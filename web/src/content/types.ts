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
  slug: Slug
  number: string
  kind: string
  title: string
  question: string
  headline: string
  headlineNote: string
  method: string
  tags: string[]
  cta: string
  /** Not yet scored: the home dashboard shows 'Awaiting data' instead of 'Published'. */
  placeholder?: boolean
}

export interface ProjectContent {
  metaTitle: string
  metaDescription: string
  kicker: string
  shortTitle: string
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

export interface CollectionContent {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  title: string
  subtitle: string
  lead: string
  stats: Metric[]
  scope: { heading: string; paragraphs: string[] }
  studiesHeading: string
  studiesIntro: string
  method: { heading: string; intro: string; steps: string[]; note: string }
  limitations: { heading: string; intro: string; items: string[] }
  /** Badge next to the studies heading, e.g. '01–03'. */
  studiesRange: string
  cta: { primary: string; secondary: string }
}

export interface DashboardContent {
  heading: string
  lead: string
  kpis: {
    studies: { label: string; note: string }
    orders: { label: string; note: string }
    lane: { label: string; note: string; window: string }
    recall: { label: string; note: string }
  }
  chart: { title: string; subtitle: string; question: string; source: string }
  pipeline: { title: string; body: string; steps: string[] }
  engineering: { title: string; body: string; steps: string[]; docs: string; repo: string }
  limitation: { label: string; body: string }
  studies: {
    title: string
    all: string
    search: string
    empty: string
    awaiting: string
    columns: { study: string; method: string; result: string; status: string }
  }
}

export interface HomeContent {
  metaTitle: string
  metaDescription: string
  dashboard: DashboardContent
  eyebrow: string
  subtitle: string
  title: string
  lead: string
  thesis: string
  primaryCta: string
  secondaryCta: string
  collectionCard: {
    eyebrow: string
    title: string
    subtitle: string
    body: string
    cta: string
  }
  heroPlate: {
    label: string
    lateLabel: string
    lateValue: string
    onTimeLabel: string
    onTimeValue: string
    footnote: string
  }
  projectsHeading: string
  projectsIntro: string
  projects: ProjectSummary[]
  work: {
    heading: string
    intro: string
    items: { icon: string; title: string; body: string }[]
  }
  credibility: { value: string; label: string }[]
  closing: { heading: string; body: string; cta: string }
}

export interface AboutContent {
  metaTitle: string
  metaDescription: string
  title: string
  intro: string[]
  lookingFor: string
  toolsHeading: string
  tools: { area: string; items: string }[]
  principlesHeading: string
  principles: { title: string; body: string }[]
  contactHeading: string
  contactNote: string
  links: { label: string; value: string; href: string }[]
  note: string
}

export interface NavContent {
  skip: string
  home: string
  projects: string
  collection: string
  collectionTested: string
  collectionReliability: string
  about: string
  allProjects: string
  menu: string
  close: string
  language: string
  switchLanguage: string
  themeLight: string
  themeDark: string
  search: string
  searchPlaceholder: string
  searchEmpty: string
  collapse: string
  expand: string
  compact: string
  comfortable: string
  groupPages: string
  groupActions: string
  onThisPage: string
  backToProjects: string
  projectNav: string
  nextProject: string
  previousProject: string
  source: string
  sourceNote: string
  dataLicence: string
  builtWith: string
  contact: string
  notFoundTitle: string
  notFoundBody: string
  notFoundCta: string
}

export interface SiteContent {
  lang: Lang
  htmlLang: string
  nav: NavContent
  collections: Record<CollectionSlug, CollectionContent>
  home: HomeContent
  projects: Record<Slug, ProjectContent>
  about: AboutContent
  footer: {
    line: string
    source: string
    licence: string
    note: string
  }
  common: {
    figure: string
    sourceLabel: string
    definition: string
    readCase: string
    published: string
    methodLabel: string
    limitationLabel: string
    openSource: string
    backHome: string
  }
}
