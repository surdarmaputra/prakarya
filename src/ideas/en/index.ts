import type { IdeaText } from '../localize'
import { kotakDokumenEn } from './kotak-dokumen'
import { kotakPerkakasEn } from './kotak-perkakas'
import { kotakSnackEn } from './kotak-snack'
import { lemariPakaianEn } from './lemari-pakaian'
import { mejaBukuEn } from './meja-buku'
import { rakBukuEn } from './rak-buku'

/** English Idea text by slug, one entry per Idea in `catalog`. */
export const ENGLISH: Record<string, IdeaText> = {
  'meja-buku': mejaBukuEn,
  'rak-buku': rakBukuEn,
  'kotak-dokumen': kotakDokumenEn,
  'kotak-snack': kotakSnackEn,
  'kotak-perkakas': kotakPerkakasEn,
  'lemari-pakaian': lemariPakaianEn,
}
