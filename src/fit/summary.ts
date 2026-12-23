import type { Locale } from '../i18n/locale'
import { ideaMessages } from '../i18n/messages/idea'
import type { Fit } from './types'

/** UI-ready Fit state: the status in the requested locale and Splices across every copy of a split Part. */
export function fitSummary(f: Fit, locale: Locale): { statusLabel: string; spliceCount: number } {
  const qtyByPart = new Map(f.pieces.map((piece) => [piece.partId, piece.qty]))
  const spliceCount = f.splices.reduce((count, splice) => count + (qtyByPart.get(splice.partId) ?? 1), 0)
  return { statusLabel: ideaMessages[locale].fitStatus[f.status], spliceCount }
}
