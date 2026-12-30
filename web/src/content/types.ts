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
export type CaseSlug = 'olist' | 'reliability'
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

export interface CaseBlock {
  id: string
  heading: string
  body: string[]
  studySlug: Slug
  linkLabel: string
  takeaway?: string
  caveat?: string
}

export interface CaseContent {
  metaTitle: string
  metaDescription: string
  title: string
  lead: string
  takeawayLabel: string
  takeaway: string
  caveatLabel: string
  caveat: string
  primaryCta: string
  blocks: CaseBlock[]
  methodHeading: string
  methodSummary: string
  limitsSummary: string
  methodLinkLabel: string
}

export interface HomeFigureCopy {
  subtitle: string
  withinSellerLabel: string
  inEpisodeLabel: string
  outsideLabel: string
  overallLabel: string
  episodeTag: string
  legendRjEpisode: string
  legendRjOther: string
  legendSp: string
  ciLabel: string
  sellersLabel: string
  nRjLabel: string
  nSpLabel: string
  limitLabel: string
  limitBody: string
  sourceLabel: string
  dataLinkLabel: string
  adrLinkLabel: string
  cta: string
  tableSummary: string
  tableQuarter: string
  tableRj: string
  tableSp: string
  tableNRj: string
  tableNSp: string
  ariaIntro: string
}

export interface HomeDossier {
  label: string
  title: string
  thesis: string
  points: string[]
  cta: string
}

export interface HomeContent {
  metaTitle: string
  metaDescription: string
  title: string
  lead: string
  byline: { name: string; role: string; linkLabel: string }
  primaryCta: string
  secondaryCta: string
  figure: HomeFigureCopy
  dossiers: {
    heading: string
    intro: string
    olist: HomeDossier
    reliability: HomeDossier
  }
  archiveStrip: { heading: string; body: string; cta: string }
  engineering: {
    heading: string
    body: string
    steps: string[]
    methodCta: string
    docs: string
    repo: string
  }
  studies: {
    heading: string
    intro: string
    search: string
    all: string
    filterOlist: string
    filterArchive: string
    filterReliability: string
    empty: string
    clear: string
    countLabel: string
    legendSummary: string
    columns: { question: string; evidence: string; verdict: string }
    pixNote: string
  }
  evidenceLegend: Record<EvidenceStatus, string>
  closing: { heading: string; body: string; cta: string }
  projectsHeading: string
  projectsIntro: string
  projects: ProjectSummary[]
}

export interface AboutContent {
  metaTitle: string
  metaDescription: string
  title: string
  intro: string[]
  lookingFor: string
  toolsHeading: string
  tools: { area: string; items: string }[]
  methodHeading: string
  methodBody: string
  methodCta: string
  contactHeading: string
  contactNote: string
  links: { label: string; value: string; href: string }[]
  note: string
}

export interface ArchiveStudy {
  slug: Slug
  number: string
  title: string
  question: string
  estimand: string
  baseline: string
  decisionRule: string
  effectiveN: string
  sensitivity: string
  attrition: string
  wouldChange: string
  cta: string
}

export interface ArchiveContent {
  metaTitle: string
  metaDescription: string
  title: string
  lead: string
  badgeLabel: string
  fields: {
    estimand: string
    baseline: string
    decisionRule: string
    effectiveN: string
    sensitivity: string
    attrition: string
    wouldChange: string
  }
  studies: ArchiveStudy[]
  lessonsHeading: string
  lessonsIntro: string
  lessons: { title: string; body: string }[]
  provenanceHeading: string
  provenanceNote: string
  studyLinkLabel: string
}

export interface MethodContent {
  metaTitle: string
  metaDescription: string
  title: string
  lead: string
  pipelineHeading: string
  pipelineIntro: string
  pipelineSteps: { step: string; body: string }[]
  evidenceHeading: string
  evidenceIntro: string
  evidenceItems: { title: string; body: string }[]
  limitsHeading: string
  limitsIntro: string
  limits: string[]
  commandsHeading: string
  commandsIntro: string
  commands: { label: string; code: string[] }[]
  commandsNote: string
  provenanceHeading: string
  provenanceIntro: string
  provenanceItems: { title: string; body: string }[]
  adrHeading: string
  adrIntro: string
  pixHeading: string
  pixBody: string[]
}

export interface NavContent {
  skip: string
  home: string
  projects: string
  collection: string
  collectionTested: string
  collectionReliability: string
  archive: string
  method: string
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
  cases: Record<CaseSlug, CaseContent>
  archive: ArchiveContent
  method: MethodContent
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
