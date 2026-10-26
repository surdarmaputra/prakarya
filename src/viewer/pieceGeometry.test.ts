import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import type { FitPiece, Stock } from '~/fit/types'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import type { Box } from '~/ideas/types'
import { cutBox, pieceBoxes } from './pieceGeometry'

const EPSILON = 1e-6

const stock: Stock = { minSheet: [300, 200], maxSheet: [800, 600], thickness: 5 }
const pieces = (overrides: Partial<Stock> = {}): FitPiece[] =>
  fit(mejaBuku, defaultParams(mejaBuku), { ...stock, ...overrides }).pieces

const volume = (box: Box): number => box.size[0] * box.size[1] * box.size[2]
const spans = (box: Box, axis: number): [number, number] => [
  box.at[axis] - box.size[axis] / 2,
  box.at[axis] + box.size[axis] / 2,
]
const overlaps = (a: Box, b: Box): boolean =>
  [0, 1, 2].every((axis) => {
    const [aLo, aHi] = spans(a, axis)
    const [bLo, bHi] = spans(b, axis)
    return Math.min(aHi, bHi) - Math.max(aLo, bLo) > EPSILON
  })

describe('pieceBoxes', () => {
  it('gives a piece without slots exactly one body box of its size', () => {
    const back = pieces().find((piece) => piece.id === 'back')
    if (!back) throw new Error('meja-buku has no back piece')
    expect(back.features.every((feature) => feature.kind === 'tab')).toBe(true)

    expect(pieceBoxes(back).body).toEqual([{ at: [0, 0, 0], size: back.size }])
  })

  it('keeps every body box inside the body and clear of every slot', () => {
    for (const piece of pieces()) {
      const { body } = pieceBoxes(piece)
      const slots = piece.features.filter((feature) => feature.kind === 'slot')

      for (const box of body) {
        for (const axis of [0, 1, 2]) {
          const [lo, hi] = spans(box, axis)
          expect(lo).toBeGreaterThanOrEqual(-piece.size[axis] / 2 - EPSILON)
          expect(hi).toBeLessThanOrEqual(piece.size[axis] / 2 + EPSILON)
        }
        for (const slot of slots) expect(overlaps(box, slot)).toBe(false)
      }
    }
  })

  it('never overlaps two body boxes', () => {
    for (const piece of pieces()) {
      const { body } = pieceBoxes(piece)
      for (let i = 0; i < body.length; i++) {
        for (let j = i + 1; j < body.length; j++) expect(overlaps(body[i], body[j])).toBe(false)
      }
    }
  })

  it('fills the body minus its slots', () => {
    for (const piece of pieces()) {
      const { body } = pieceBoxes(piece)
      const slots = piece.features.filter((feature) => feature.kind === 'slot')
      const expected = volume({ at: [0, 0, 0], size: piece.size }) - slots.reduce((sum, slot) => sum + volume(slot), 0)

      expect(body.reduce((sum, box) => sum + volume(box), 0)).toBeCloseTo(expected, 6)
    }
  })

  it('keeps the tab boxes of the piece', () => {
    for (const piece of pieces()) {
      expect(pieceBoxes(piece).tabs).toEqual(piece.features.filter((feature) => feature.kind === 'tab'))
    }
  })
})

describe('cutBox', () => {
  it('bounds the body and the tabs of a default side', () => {
    const side = pieces().find((piece) => piece.id === 'side')
    if (!side) throw new Error('meja-buku has no side piece')

    expect(cutBox(side)).toEqual({ at: [0, 5, 0], size: [10, 300, 300] })
  })
})
