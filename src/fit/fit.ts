import type { Idea, ParamValues, Part, Vec3 } from '~/ideas/types'
import type { Fit, FitPiece, FitStatus, Sheet, Splice, Stock } from './types'

const SHRINK_STEP_MM = 10
const OVERLAP_MM = 50
const MAX_PIECES = 20

/** True when the two largest dims fit the sheet in either orientation. */
export function fitsSheet(size: Vec3, sheet: Sheet): boolean {
  const [first, second] = [...size].sort((a, b) => b - a)
  return first <= Math.max(...sheet) && second <= Math.min(...sheet)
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
      if (fitsSheet(part.size, stock.maxSheet)) return false
      const after = next[index]?.size
      return !!after && oversizeAxes(part.size, stock.maxSheet).some((axis) => after[axis] < part.size[axis])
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
  const total = length + OVERLAP_MM * (n - 1)
  const base = Math.floor(total / n)
  const extra = total - base * n
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0))
}

function withAxis(size: Vec3, axis: number, value: number): Vec3 {
  const copy: Vec3 = [...size]
  copy[axis] = value
  return copy
}

function splitPart(part: Part, maxSheet: Sheet): { pieces: FitPiece[]; splices: Splice[] } {
  const base = { partId: part.id, label: part.label, qty: part.qty, step: part.step, placements: part.placements }

  if (fitsSheet(part.size, maxSheet)) {
    const piece: FitPiece = { ...base, id: part.id, size: part.size, offset: [0, 0, 0], index: 0, of: 1, needsLargeSheet: false }
    return { pieces: [piece], splices: [] }
  }

  const axis = [0, 1, 2].sort((a, b) => part.size[b] - part.size[a] || a - b)[0]
  const length = part.size[axis]

  let n = 2
  while (n < MAX_PIECES && !fitsSheet(withAxis(part.size, axis, Math.ceil((length + OVERLAP_MM * (n - 1)) / n)), maxSheet)) {
    n++
  }

  const lengths = pieceLengths(length, n)
  const pieces: FitPiece[] = []
  let start = -length / 2
  lengths.forEach((len, i) => {
    pieces.push({
      ...base,
      id: `${part.id}-${i + 1}`,
      size: withAxis(part.size, axis, len),
      offset: withAxis([0, 0, 0], axis, start + len / 2),
      index: i,
      of: n,
      needsLargeSheet: false,
    })
    start += len - OVERLAP_MM
  })

  const splices: Splice[] = pieces.slice(1).map((piece, i) => ({
    id: `${part.id}-s${i + 1}`,
    partId: part.id,
    a: pieces[i].id,
    b: piece.id,
    overlapMm: OVERLAP_MM,
  }))

  return { pieces, splices }
}

export function fit(idea: Idea, params: ParamValues, stock: Stock): Fit {
  const resolved = shrinkToFit(idea, resolveParams(idea, params), stock)

  const pieces: FitPiece[] = []
  const splices: Splice[] = []
  for (const part of idea.parts(resolved, stock.thickness)) {
    const split = splitPart(part, stock.maxSheet)
    pieces.push(...split.pieces)
    splices.push(...split.splices)
  }

  const marked = pieces.map((piece) => ({ ...piece, needsLargeSheet: !fitsSheet(piece.size, stock.minSheet) }))

  let status: FitStatus = splices.length > 0 ? 'fits-with-splices' : 'fits'
  if (marked.some((piece) => !fitsSheet(piece.size, stock.maxSheet))) status = 'too-large'

  return { params: resolved, pieces: marked, splices, status }
}
