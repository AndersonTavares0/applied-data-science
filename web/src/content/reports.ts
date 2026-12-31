import { en } from './en'
import { pt } from './pt'
import type { Lang, SiteContent } from './types'

/** The long copy of the technical reports. Import it only from pages that are loaded on demand. */
export const reports: Record<Lang, SiteContent> = { en, pt }
