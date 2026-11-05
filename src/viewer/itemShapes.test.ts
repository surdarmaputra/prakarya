import { describe, expect, it } from 'vitest'
import type { ItemKind, Vec3 } from '~/ideas/types'
import type { ItemPiece } from './itemShapes'
import { UNIT_BOUNDS, itemPieces } from './itemShapes'
import { rotate } from './layout'

// The usage.md table's real-life sizes, in each kind's own frame.
const SIZES: Record<ItemKind, Vec3> = {
  book: [35, 240, 170],
  mug: [105, 95, 80],
  folder: [310, 230, 15],
  'snack-bag': [70, 100, 30],
  cookie: [50, 12, 50],
  screwdriver: [25, 180, 25],
  'tape-measure': [65, 35, 65],
  pliers: [160, 20, 50],
  shirt: [260, 50, 190],
}

const KINDS = Object.keys(SIZES) as ItemKind[]
const TOLERANCE_MM = 1

function quarter(size: Vec3): Vec3 {
  return size.map((value) => Math.max(1, Math.round(value / 4))) as Vec3
}

/** The 8 corners of a piece's box, turned by its rotation and moved to its position. */
function corners(piece: ItemPiece): Vec3[] {
  const bounds = UNIT_BOUNDS[piece.geometry]
  const [sx, sy, sz] = piece.size
  const [bx, by, bz] = bounds
  return [-1, 1].flatMap((ix) =>
    [-1, 1].flatMap((iy) =>
      [-1, 1].map((iz): Vec3 => {
        const corner = rotate([(ix * sx * bx) / 2, (iy * sy * by) / 2, (iz * sz * bz) / 2], piece.rot)
        return [corner[0] + piece.pos[0], corner[1] + piece.pos[1], corner[2] + piece.pos[2]]
      }),
    ),
  )
}

describe.each(KINDS)('%s', (kind) => {
  const sizes: [string, Vec3][] = [
    ['real size', SIZES[kind]],
    ['quarter size', quarter(SIZES[kind])],
  ]

  it.each(sizes)('fits %s and keeps a detail', (_, size) => {
    const pieces = itemPieces(kind, size)
    expect(pieces.length).toBeGreaterThan(1)

    for (const piece of pieces) {
      for (const value of [...piece.size, ...piece.pos, ...piece.rot]) expect(Number.isFinite(value)).toBe(true)
      for (const value of piece.size) expect(value).toBeGreaterThan(0)
      for (const corner of corners(piece)) {
        corner.forEach((value, axis) => {
          expect(Math.abs(value)).toBeLessThanOrEqual(size[axis] / 2 + TOLERANCE_MM)
        })
      }
    }

    expect(pieces.some((piece) => piece.material !== 'accent')).toBe(true)
  })
})
