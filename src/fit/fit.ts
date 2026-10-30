import type { Feature, Idea, ParamValues, Part, Vec3 } from '~/ideas/types'
import type { Fit, FitPiece, FitStatus, Sheet, Splice, Stock } from './types'

const SHRINK_STEP_MM = 10
/** The overlap of a Splice: two pieces of a split Part share this much. */
export const SPLICE_OVERLAP_MM = 50
const MAX_PIECES = 20

/** True when the two largest dims fit the sheet in either orientation. */
export function fitsSheet(size: Vec3, sheet: Sheet): boolean {
  const [first, second] = [...size].sort((a, b) => b - a)
  return first <= Math.max(...sheet) && second <= Math.min(...sheet)
}

/** Bounding box of a Part's body and its features (tabs widen it), Part-local mm. */
export function cutBox(part: Part): { lo: Vec3; hi: Vec3 } {
  const lo: Vec3 = [-part.size[0] / 2, -part.size[1] / 2, -part.size[2] / 2]
  const hi: Vec3 = [part.size[0] / 2, part.size[1] / 2, part.size[2] / 2]
  for (const feature of part.features) {
    for (const axis of [0, 1, 2]) {
      lo[axis] = Math.min(lo[axis], feature.at[axis] - feature.size[axis] / 2)
      hi[axis] = Math.max(hi[axis], feature.at[axis] + feature.size[axis] / 2)
    }
  }
  return { lo, hi }
}

/** What the Visitor cuts out: the Part's body plus every tab. */
export function cutSize(part: Part): Vec3 {
  const { lo, hi } = cutBox(part)
  return [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]]
}

function resolveParams(idea: Idea, params: ParamValues): ParamValues {
  return Object.fromEntries(
    idea.params.map((param) => {
      const value = Number.isFinite(params[param.key]) ? Math.round(params[param.key]) : param.default
      return [param.key, Math.min(param.max, Math.max(param.min, value))]
    }),
  )
}

/** Indices of the dims of a non-fitting Part that exceed the sheet, longest first. */
function oversizeAxes(size: Vec3, sheet: Sheet): number[] {
  const order = [0, 1, 2].sort((a, b) => size[b] - size[a] || a - b)
  const axes: number[] = []
  if (size[order[0]] > Math.max(...sheet)) axes.push(order[0])
  if (size[order[1]] > Math.min(...sheet)) axes.push(order[1])
  return axes
}

/** Params whose 10 mm decrease shrinks an oversize dim of some non-fitting Part. */
function offendingKeys(idea: Idea, params: ParamValues, stock: Stock, parts: Part[]): string[] {
  const offenders: string[] = []
  for (const param of idea.params) {
    const lowered = Math.max(param.min, params[param.key] - SHRINK_STEP_MM)
    if (lowered === params[param.key]) continue
    const next = idea.parts({ ...params, [param.key]: lowered }, stock.thickness)
    const shrinks = parts.some((part, index) => {
      const cut = cutSize(part)
      if (fitsSheet(cut, stock.maxSheet)) return false
      const after = next[index]
      if (!after) return false
      const afterCut = cutSize(after)
      return oversizeAxes(cut, stock.maxSheet).some((axis) => afterCut[axis] < cut[axis])
    })
    if (shrinks) offenders.push(param.key)
  }
  return offenders
}

function shrinkToFit(idea: Idea, params: ParamValues, stock: Stock): ParamValues {
  let current = params
  for (;;) {
    const parts = idea.parts(current, stock.thickness)
    const offenders = offendingKeys(idea, current, stock, parts)
    if (offenders.length === 0) return current
    // Highest current value wins; ties keep the first in `params` order.
    const key = offenders.reduce((best, candidate) => (current[candidate] > current[best] ? candidate : best))
    const min = idea.params.find((param) => param.key === key)!.min
    current = { ...current, [key]: Math.max(min, current[key] - SHRINK_STEP_MM) }
  }
}

/** Near-equal integer piece lengths summing to length + overlap × (n − 1). */
function pieceLengths(length: number, n: number): number[] {
  const total = length + SPLICE_OVERLAP_MM * (n - 1)
  const base = Math.floor(total / n)
  const extra = total - base * n
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0))
}

function withAxis(size: Vec3, axis: number, value: number): Vec3 {
  const copy: Vec3 = [...size]
  copy[axis] = value
  return copy
}

/** Sheets glued face to face: the thickness axis is the smallest `size` (first on a tie). */
export function layerCount(part: Part, thickness: number): number {
  const axis = [0, 1, 2].sort((a, b) => part.size[a] - part.size[b] || a - b)[0]
  return Math.round(part.size[axis] / thickness)
}

/** The feature's box clipped to [lo, hi] on one axis, or null when the clip is empty. */
function clipFeature(feature: Feature, axis: number, lo: number, hi: number): Feature | null {
  const start = Math.max(feature.at[axis] - feature.size[axis] / 2, lo)
  const end = Math.min(feature.at[axis] + feature.size[axis] / 2, hi)
  if (end <= start) return null
  return { ...feature, at: withAxis(feature.at, axis, (start + end) / 2), size: withAxis(feature.size, axis, end - start) }
}

function splitPart(part: Part, maxSheet: Sheet, thickness: number): { pieces: FitPiece[]; splices: Splice[] } {
  const base = { partId: part.id, label: part.label, qty: part.qty, step: part.step, placements: part.placements }
  const layers = layerCount(part, thickness)
  const box = cutBox(part)
  const cut: Vec3 = [box.hi[0] - box.lo[0], box.hi[1] - box.lo[1], box.hi[2] - box.lo[2]]

  if (fitsSheet(cut, maxSheet)) {
    const piece: FitPiece = { ...base, id: part.id, size: part.size, cutSize: cut, features: part.features, layers, offset: [0, 0, 0], index: 0, of: 1, needsLargeSheet: false }
    return { pieces: [piece], splices: [] }
  }

  const axis = [0, 1, 2].sort((a, b) => cut[b] - cut[a] || a - b)[0]
  const length = cut[axis]

  let n = 2
  while (n < MAX_PIECES && !fitsSheet(withAxis(cut, axis, Math.ceil((length + SPLICE_OVERLAP_MM * (n - 1)) / n)), maxSheet)) {
    n++
  }

  const lengths = pieceLengths(length, n)
  const pieces: FitPiece[] = []
  let start = box.lo[axis]
  lengths.forEach((len, i) => {
    const end = start + len
    const bodyLo = Math.max(-part.size[axis] / 2, start)
    const bodyHi = Math.min(part.size[axis] / 2, end)
    const offset = withAxis([0, 0, 0], axis, (bodyLo + bodyHi) / 2)
    const features: Feature[] = []
    for (const feature of part.features) {
      const clipped = clipFeature(feature, axis, start, end)
      if (!clipped) continue
      features.push({ ...clipped, at: [clipped.at[0] - offset[0], clipped.at[1] - offset[1], clipped.at[2] - offset[2]] })
    }
    pieces.push({
      ...base,
      id: `${part.id}-${i + 1}`,
      size: withAxis(part.size, axis, Math.max(0, bodyHi - bodyLo)),
      cutSize: withAxis(cut, axis, len),
      features,
      layers,
      offset,
      index: i,
      of: n,
      needsLargeSheet: false,
    })
    start += len - SPLICE_OVERLAP_MM
  })

  const splices: Splice[] = pieces.slice(1).map((piece, i) => ({
    id: `${part.id}-s${i + 1}`,
    partId: part.id,
    a: pieces[i].id,
    b: piece.id,
    overlapMm: SPLICE_OVERLAP_MM,
  }))

  return { pieces, splices }
}

export function fit(idea: Idea, params: ParamValues, stock: Stock): Fit {
  const resolved = shrinkToFit(idea, resolveParams(idea, params), stock)

  const pieces: FitPiece[] = []
  const splices: Splice[] = []
  for (const part of idea.parts(resolved, stock.thickness)) {
    const split = splitPart(part, stock.maxSheet, stock.thickness)
    pieces.push(...split.pieces)
    splices.push(...split.splices)
  }

  const marked = pieces.map((piece) => ({ ...piece, needsLargeSheet: !fitsSheet(piece.cutSize, stock.minSheet) }))

  let status: FitStatus = splices.length > 0 ? 'fits-with-splices' : 'fits'
  if (marked.some((piece) => !fitsSheet(piece.cutSize, stock.maxSheet))) status = 'too-large'

  return { params: resolved, pieces: marked, splices, status }
}
