import type { Fit, FitStatus } from './types'

const STATUS_LABELS: Record<FitStatus, 'Pas' | 'Pas dengan sambungan tumpang' | 'Terlalu besar'> = {
  fits: 'Pas',
  'fits-with-splices': 'Pas dengan sambungan tumpang',
  'too-large': 'Terlalu besar',
}

/** UI-ready Fit state: the status in Bahasa Indonesia and Splices across every copy of a split Part. */
export function fitSummary(f: Fit): {
  statusLabel: 'Pas' | 'Pas dengan sambungan tumpang' | 'Terlalu besar'
  spliceCount: number
} {
  const qtyByPart = new Map(f.pieces.map((piece) => [piece.partId, piece.qty]))
  const spliceCount = f.splices.reduce((count, splice) => count + (qtyByPart.get(splice.partId) ?? 1), 0)
  return { statusLabel: STATUS_LABELS[f.status], spliceCount }
}
