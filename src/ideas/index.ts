import { kotakDokumen } from './kotak-dokumen'
import { mejaBuku } from './meja-buku'
import { rakBuku } from './rak-buku'
import { kotakPerkakas } from './kotak-perkakas'
import { kotakSnack } from './kotak-snack'
import { lemariPakaian } from './lemari-pakaian'
import type { Idea, ParamValues } from './types'

/** Every Idea file, published or draft. */
export const catalog: Idea[] = [mejaBuku, rakBuku, kotakDokumen, kotakSnack, kotakPerkakas, lemariPakaian]

/** The slugs the owner has approved for publishing. */
export const PUBLISHED: ReadonlySet<string> = new Set([
  'meja-buku',
  'rak-buku',
  'kotak-dokumen',
  'kotak-snack',
  'kotak-perkakas',
  'lemari-pakaian',
])

/** The home list, prerender pages, OG images and sitemap. */
export const ideas: Idea[] = catalog.filter((idea) => PUBLISHED.has(idea.slug))

export function getIdea(slug: string): Idea | undefined {
  // The dev server also serves drafts; vite.config.ts imports this module in Node, so read the flag here.
  return (import.meta.env.DEV ? catalog : ideas).find((idea) => idea.slug === slug)
}

export function defaultParams(idea: Idea): ParamValues {
  return Object.fromEntries(idea.params.map((param) => [param.key, param.default]))
}
