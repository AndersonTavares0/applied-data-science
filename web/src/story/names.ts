import type { Slug } from '../content/types'
import type { Both } from './types'

/** Short names, outside the lazy chunks because menus and neighbours need them. */
export const names: Record<Slug, Both> = {
  'route-or-period': { pt: 'Atraso São Paulo–Rio', en: 'São Paulo–Rio delays' },
  'pipeline-reliability': { pt: 'Pipeline do zero', en: 'Pipeline from scratch' },
  'retail-analytics': { pt: 'Entregas por estado', en: 'Deliveries by state' },
  'late-delivery': { pt: 'Previsão de atraso', en: 'Predicting delays' },
  'slm-viability': { pt: 'IA local ou nuvem', en: 'Local AI or cloud' },
  'voice-of-customer': { pt: 'Reclamações de clientes', en: 'Customer complaints' },
  'focus-vs-naive': { pt: 'Previsão de inflação', en: 'Inflation forecasts' },
  'cvm-leverage': { pt: 'Dívida das empresas', en: 'Company debt' },
}
