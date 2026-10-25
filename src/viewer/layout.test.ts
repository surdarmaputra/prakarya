import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import type { FitPiece, Stock } from '~/fit/types'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import type { Placement } from '~/ideas/types'
import { toMeshes } from './layout'

const stock = (overrides: Partial<Stock> = {}): Stock => ({
  minSheet: [300, 200],
  maxSheet: [800, 600],
  thickness: 5,
  ...overrides,
})

const defaults = defaultParams(mejaBuku)

function piece(overrides: Partial<FitPiece>): FitPiece {
  return {
    id: 'p',
    partId: 'p',
    label: 'P',
    size: [10, 10, 10],
    qty: 1,
    step: 1,
    placements: [{ assembled: { pos: [0, 0, 0], rot: [0, 0, 0] }, exploded: { pos: [0, 0, 0], rot: [0, 0, 0] } }],
    offset: [0, 0, 0],
    index: 0,
    of: 1,
    needsLargeSheet: false,
    ...overrides,
  }
}

describe('toMeshes', () => {
  it('makes one mesh per placement of the default meja-buku fit', () => {
    const meshes = toMeshes(fit(mejaBuku, defaults, stock()).pieces)

    expect(meshes).toHaveLength(4)
    expect(meshes.map((mesh) => mesh.pieceId).sort()).toEqual(['back', 'side', 'side', 'top'])
    expect(new Set(meshes.map((mesh) => mesh.key)).size).toBe(4)
  })

  it('shifts a split piece by its offset from the Part centre', () => {
    const result = fit(mejaBuku, defaults, stock({ maxSheet: [300, 300] }))
    const split = result.pieces.find((fitPiece) => fitPiece.of > 1 && fitPiece.index > 0)
    expect(split).toBeDefined()

    const mesh = toMeshes(result.pieces).find((candidate) => candidate.pieceId === split!.id)!
    const placed = split!.placements[0].assembled.pos

    expect(split!.offset[0]).not.toBe(0)
    expect(mesh.pos[0]).toBeCloseTo(placed[0] + split!.offset[0])
    expect(mesh.pos[1]).toBe(placed[1])
    expect(mesh.pos[2]).toBe(placed[2])
  })

  it('rotates the offset into the placement frame', () => {
    const rotated: Placement = {
      assembled: { pos: [100, 0, 0], rot: [0, 0, Math.PI / 2] },
      exploded: { pos: [0, 0, 0], rot: [0, 0, 0] },
    }
    const meshes = toMeshes([piece({ id: 'turned', offset: [10, 0, 0], placements: [rotated] })])

    expect(meshes[0].pos[0]).toBeCloseTo(100)
    expect(meshes[0].pos[1]).toBeCloseTo(10)
  })
})
