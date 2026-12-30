import type { CollectionSlug, EvidenceStatus, Lang, Slug } from '../../content/types'

export type { EvidenceStatus }

export interface StudyProvenance {
  status: EvidenceStatus
  collection: CollectionSlug
  dataFile: string
  decisions: { id: string; label: string; path: string }[]
}

const REPO_BLOB = 'https://github.com/AndersonTavares0/applied-data-science/blob/main'

export const studyProvenance: Record<Slug, StudyProvenance> = {
  'retail-analytics': {
    status: 'descriptive',
    collection: 'olist',
    dataFile: 'web/src/data/p01.json',
    decisions: [
      { id: '0006', label: 'ADR 0006', path: `${REPO_BLOB}/docs/decisions/0006-a-lane-is-a-pair-of-states.md` },
      { id: '0013', label: 'ADR 0013', path: `${REPO_BLOB}/docs/decisions/0013-observational-copy-and-scenario-assumptions.md` },
    ],
  },
  'late-delivery': {
    status: 'predictive',
    collection: 'olist',
    dataFile: 'web/src/data/p02.json',
    decisions: [
      { id: '0007', label: 'ADR 0007', path: `${REPO_BLOB}/docs/decisions/0007-temporal-holdout-and-feature-allow-list.md` },
    ],
  },
  'voice-of-customer': {
    status: 'descriptive',
    collection: 'olist',
    dataFile: 'web/src/data/p03.json',
    decisions: [
      { id: '0008', label: 'ADR 0008', path: `${REPO_BLOB}/docs/decisions/0008-review-corpus-and-topic-model.md` },
      { id: '0019', label: 'ADR 0019', path: `${REPO_BLOB}/docs/decisions/0019-relabel-refit-complaint-topics.md` },
    ],
  },
  'route-or-period': {
    status: 'post-hoc',
    collection: 'olist',
    dataFile: 'web/src/data/p04.json',
    decisions: [
      { id: '0009', label: 'ADR 0009', path: `${REPO_BLOB}/docs/decisions/0009-a-route-effect-must-survive-seller-and-period.md` },
    ],
  },
  'focus-vs-naive': {
    status: 'pre-specified-null',
    collection: 'tested-claims',
    dataFile: 'web/src/data/p05.json',
    decisions: [
      { id: '0010', label: 'ADR 0010', path: `${REPO_BLOB}/docs/decisions/0010-focus-scorecard-design.md` },
    ],
  },
  'cvm-leverage': {
    status: 'pre-specified-null',
    collection: 'tested-claims',
    dataFile: 'web/src/data/p06.json',
    decisions: [
      { id: '0011', label: 'ADR 0011', path: `${REPO_BLOB}/docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md` },
      { id: '0014', label: 'ADR 0014', path: `${REPO_BLOB}/docs/decisions/0014-cvm-attrition-groups.md` },
    ],
  },
  'pipeline-reliability': {
    status: 'pre-specified-descriptive',
    collection: 'reliability',
    dataFile: 'web/src/data/p07.json',
    decisions: [
      { id: '0016', label: 'ADR 0016', path: `${REPO_BLOB}/docs/decisions/0016-pipeline-reliability-study.md` },
    ],
  },
  'slm-viability': {
    status: 'decision-study',
    collection: 'reliability',
    dataFile: 'web/src/data/p09.json',
    decisions: [
      { id: '0017', label: 'ADR 0017', path: `${REPO_BLOB}/docs/decisions/0017-slm-viability-study.md` },
      { id: '0018', label: 'ADR 0018', path: `${REPO_BLOB}/docs/decisions/0018-p09-critical-review-corrections.md` },
    ],
  },
}

export const evidenceStatusMeta: Record<
  EvidenceStatus,
  { shape: string; colorVar: string; label: Record<Lang, string> }
> = {
  descriptive: {
    shape: '●',
    colorVar: 'var(--chart-on-time)',
    label: { en: 'Descriptive', pt: 'Descritivo' },
  },
  predictive: {
    shape: '◆',
    colorVar: 'var(--brand)',
    label: { en: 'Predictive · No-go', pt: 'Preditivo · No-go' },
  },
  'post-hoc': {
    shape: '▲',
    colorVar: 'var(--accent)',
    label: { en: 'Exploratory · Post hoc', pt: 'Exploratório · Post hoc' },
  },
  'pre-specified-null': {
    shape: '○',
    colorVar: 'var(--chart-null)',
    label: { en: 'Pre-specified · Null', pt: 'Pré-especificado · Nulo' },
  },
  'pre-specified-descriptive': {
    shape: '■',
    colorVar: 'var(--brand)',
    label: { en: 'Pre-specified · Descriptive', pt: 'Pré-especificado · Descritivo' },
  },
  'decision-study': {
    shape: '◈',
    colorVar: 'var(--brand)',
    label: { en: 'Pre-specified · Decision study', pt: 'Pré-especificado · Estudo de decisão' },
  },
}

export function EvidenceBadge({ slug, lang }: { slug: Slug; lang: Lang }) {
  const { status } = studyProvenance[slug]
  const meta = evidenceStatusMeta[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-2.5 py-0.5 font-mono text-xs font-medium tracking-[0.02em] text-ink"
    >
      <span aria-hidden="true" style={{ color: meta.colorVar }}>
        {meta.shape}
      </span>
      <span>{meta.label[lang]}</span>
    </span>
  )
}

export function dataArtifactUrl(slug: Slug): string {
  return `${REPO_BLOB}/${studyProvenance[slug].dataFile}`
}
