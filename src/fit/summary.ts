import type { Fit, FitStatus } from './types'

const STATUS_LABELS: Record<FitStatus, 'Pas' | 'Pas dengan sambungan' | 'Terlalu besar'> = {
  fits: 'Pas',
  'fits-with-joints': 'Pas dengan sambungan',
  'too-large': 'Terlalu besar',
}

/** UI-ready Fit state: the status in Bahasa Indonesia and Joints across every copy of a split Part. */
export function fitSummary(f: Fit): {
  statusLabel: 'Pas' | 'Pas dengan sambungan' | 'Terlalu besar'
  jointCount: number
} {
  const qtyByPart = new Map(f.pieces.map((piece) => [piece.partId, piece.qty]))
  const jointCount = f.joints.reduce((count, joint) => count + (qtyByPart.get(joint.partId) ?? 1), 0)
  return { statusLabel: STATUS_LABELS[f.status], jointCount }
}
