import type { FitPiece } from '~/fit/types'
import type { Box, Feature, Vec3 } from '~/ideas/types'

/** Guards strip and interval edges that a rounded piece size can collapse. */
const EPSILON = 1e-6

type Interval = [number, number]

/** The bounding box of a piece's body and its tabs, piece-local: what the Visitor cuts. */
export function cutBox(piece: FitPiece): Box {
  const lo: Vec3 = [-piece.size[0] / 2, -piece.size[1] / 2, -piece.size[2] / 2]
  const hi: Vec3 = [piece.size[0] / 2, piece.size[1] / 2, piece.size[2] / 2]
  for (const feature of piece.features) {
    if (feature.kind !== 'tab') continue
    for (const axis of [0, 1, 2]) {
      lo[axis] = Math.min(lo[axis], feature.at[axis] - feature.size[axis] / 2)
      hi[axis] = Math.max(hi[axis], feature.at[axis] + feature.size[axis] / 2)
    }
  }
  return {
    at: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2],
    size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]],
  }
}

/**
 * `[lo, hi]` minus the overlapping parts of `removed`, clipped to the range and
 * merged, as the intervals still made of cardboard. Empty intervals are dropped.
 */
function subtract(lo: number, hi: number, removed: Interval[]): Interval[] {
  const pieces = removed
    .map(([start, end]): Interval => [Math.max(start, lo), Math.min(end, hi)])
    .filter(([start, end]) => end - start > EPSILON)
    .sort((a, b) => a[0] - b[0])
  const kept: Interval[] = []
  let cursor = lo
  for (const [start, end] of pieces) {
    if (start - cursor > EPSILON) kept.push([cursor, start])
    cursor = Math.max(cursor, end)
  }
  if (hi - cursor > EPSILON) kept.push([cursor, hi])
  return kept
}

function sameIntervals(a: Interval[], b: Interval[]): boolean {
  return (
    a.length === b.length &&
    a.every((interval, i) => Math.abs(interval[0] - b[i][0]) <= EPSILON && Math.abs(interval[1] - b[i][1]) <= EPSILON)
  )
}

/**
 * The piece's body as boxes that leave its slots empty, plus its tabs. Piece-local
 * mm, with the body centre at the origin. The thickness axis is the smallest size
 * (first on a tie); of the two in-plane axes, `u` is the lower index. The body is
 * cut into strips along `u` at every slot edge, each strip keeps the `v` ranges no
 * slot covers, and neighbouring strips with the same ranges merge into one box.
 */
export function pieceBoxes(piece: FitPiece): { body: Box[]; tabs: Feature[] } {
  const tabs = piece.features.filter((feature) => feature.kind === 'tab')
  const slots = piece.features.filter((feature) => feature.kind === 'slot')
  const thickness = [0, 1, 2].sort((a, b) => piece.size[a] - piece.size[b] || a - b)[0]
  const [u, v] = [0, 1, 2].filter((axis) => axis !== thickness)
  if (piece.size[u] <= EPSILON || piece.size[v] <= EPSILON || piece.size[thickness] <= EPSILON) return { body: [], tabs }

  const uLo = -piece.size[u] / 2
  const uHi = piece.size[u] / 2
  const vLo = -piece.size[v] / 2
  const vHi = piece.size[v] / 2

  // Strip edges: the body's ends plus every slot edge that lies inside the body.
  const edges = new Set<number>([uLo, uHi])
  for (const slot of slots) {
    for (const edge of [slot.at[u] - slot.size[u] / 2, slot.at[u] + slot.size[u] / 2]) {
      if (edge > uLo && edge < uHi) edges.add(edge)
    }
  }
  const cuts = [...edges].sort((a, b) => a - b)

  const strips: { u: Interval; v: Interval[] }[] = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const strip: Interval = [cuts[i], cuts[i + 1]]
    if (strip[1] - strip[0] <= EPSILON) continue
    const covering = slots.filter(
      (slot) => slot.at[u] - slot.size[u] / 2 < strip[1] - EPSILON && slot.at[u] + slot.size[u] / 2 > strip[0] + EPSILON,
    )
    const intervals = subtract(
      vLo,
      vHi,
      covering.map((slot): Interval => [slot.at[v] - slot.size[v] / 2, slot.at[v] + slot.size[v] / 2]),
    )
    const previous = strips[strips.length - 1]
    if (previous && sameIntervals(previous.v, intervals)) previous.u[1] = strip[1]
    else strips.push({ u: strip, v: intervals })
  }

  const body = strips.flatMap(({ u: [uStart, uEnd], v: intervals }) =>
    intervals.map(([vStart, vEnd]): Box => {
      const at: Vec3 = [0, 0, 0]
      at[u] = (uStart + uEnd) / 2
      at[v] = (vStart + vEnd) / 2
      const size: Vec3 = [0, 0, 0]
      size[u] = uEnd - uStart
      size[v] = vEnd - vStart
      size[thickness] = piece.size[thickness]
      return { at, size }
    }),
  )
  return { body, tabs }
}
