import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { cutSize, fit, fitsSheet } from './fit'
import type { Fit, Stock } from './types'

const stock = (overrides: Partial<Stock> = {}): Stock => ({
  minSheet: [300, 200],
  maxSheet: [800, 600],
  thickness: 5,
  ...overrides,
})

const defaults = defaultParams(mejaBuku)

function piecesOf(result: Fit, partId: string) {
  return result.pieces.filter((piece) => piece.partId === partId)
}

describe('fitsSheet', () => {
  it('fits a Part whose two largest dims fit the sheet', () => {
    expect(fitsSheet([600, 10, 300], [800, 600])).toBe(true)
  })

  it('accepts the rotated orientation', () => {
    expect(fitsSheet([10, 300, 700], [600, 800])).toBe(true)
  })

  it('rejects a Part whose second-largest dim exceeds the short side', () => {
    expect(fitsSheet([700, 650, 5], [800, 600])).toBe(false)
  })
})

describe('fit shrink', () => {
  it('returns Params that already fit unchanged', () => {
    const result = fit(mejaBuku, defaults, stock())
    expect(result.params).toEqual(defaults)
    expect(result.status).toBe('fits')
    expect(result.splices).toEqual([])
  })

  it('clamps Params to their min and max', () => {
    const result = fit(mejaBuku, { w: 5000, d: 10, h: 300 }, stock({ maxSheet: [2000, 2000] }))
    expect(result.params).toEqual({ w: 900, d: 250, h: 300 })
  })

  it('shrinks width until the top fits a [500, 400] sheet', () => {
    const result = fit(mejaBuku, defaults, stock({ maxSheet: [500, 400] }))
    expect(result.params.w).toBeLessThanOrEqual(500)
    expect(result.params.w).toBe(500)
    expect(result.params.d).toBe(300)
    expect(result.params.h).toBe(300)
    expect(result.status).not.toBe('too-large')
  })

  it('never shrinks a Param below its min', () => {
    const result = fit(mejaBuku, { w: 400, d: 400, h: 400 }, stock({ maxSheet: [300, 300] }))
    expect(result.params).toEqual({ w: 400, d: 300, h: 300 })
  })
})

describe('fit split', () => {
  const small = stock({ maxSheet: [300, 300] })

  it('gives every Part its cut size and layer count on the default sheet', () => {
    const result = fit(mejaBuku, defaults, stock())
    expect(piecesOf(result, 'side')[0]).toMatchObject({ cutSize: [10, 300, 300], layers: 2 })
    expect(piecesOf(result, 'back')[0]).toMatchObject({ cutSize: [560, 290, 5], layers: 1 })
    expect(piecesOf(result, 'top')[0]).toMatchObject({ cutSize: [600, 10, 300], layers: 2 })
  })

  it('shrinks width to its min, then splits the top, back and apron with one Splice each', () => {
    const result = fit(mejaBuku, defaults, small)
    expect(result.params.w).toBe(400)

    const top = piecesOf(result, 'top')
    expect(top.map((piece) => piece.size)).toEqual([
      [225, 15, 300],
      [225, 15, 300],
    ])
    expect(top.map((piece) => piece.cutSize)).toEqual([
      [225, 15, 300],
      [225, 15, 300],
    ])
    expect(top.map((piece) => piece.features.length)).toEqual([2, 2])
    expect(top.map((piece) => piece.features.every((feature) => feature.kind === 'slot'))).toEqual([true, true])
    expect(top.map((piece) => piece.id)).toEqual(['top-1', 'top-2'])
    expect(top.map((piece) => [piece.index, piece.of])).toEqual([
      [0, 2],
      [1, 2],
    ])

    const back = piecesOf(result, 'back')
    expect(back.map((piece) => piece.size[0])).toEqual([195, 195])
    expect(back.map((piece) => piece.cutSize[0])).toEqual([205, 205])
    expect(back.map((piece) => piece.offset[0])).toEqual([-72.5, 72.5])
    expect(back.map((piece) => piece.features.length)).toEqual([2, 2])
    expect(back.map((piece) => piece.features.every((feature) => feature.kind === 'tab'))).toEqual([true, true])

    const apron = piecesOf(result, 'apron')
    expect(apron.map((piece) => piece.size[0])).toEqual([195, 195])
    expect(apron.map((piece) => piece.cutSize[0])).toEqual([195, 195])

    expect(result.splices).toEqual([
      { id: 'back-s1', partId: 'back', a: 'back-1', b: 'back-2', overlapMm: 50 },
      { id: 'top-s1', partId: 'top', a: 'top-1', b: 'top-2', overlapMm: 50 },
      { id: 'apron-s1', partId: 'apron', a: 'apron-1', b: 'apron-2', overlapMm: 50 },
    ])
    expect(result.status).toBe('fits-with-splices')
  })

  it('keeps unsplit Parts as a single piece with Part metadata', () => {
    const result = fit(mejaBuku, defaults, small)
    const side = piecesOf(result, 'side')
    expect(side).toHaveLength(1)
    expect(side[0]).toMatchObject({ id: 'side', index: 0, of: 1, offset: [0, 0, 0], qty: 2, step: 1, label: 'Sisi' })
    expect(side[0].placements).toHaveLength(2)
  })

  it('keeps qty, step, label and placements on split pieces', () => {
    const result = fit(mejaBuku, defaults, small)
    for (const piece of piecesOf(result, 'top')) {
      expect(piece).toMatchObject({ qty: 1, step: 3, label: 'Atas' })
      expect(piece.placements).toHaveLength(1)
    }
  })

  it('places piece centres along the split axis so the seam overlaps by 50 mm', () => {
    const [first, second] = piecesOf(fit(mejaBuku, defaults, small), 'top')
    expect(first.offset).toEqual([-87.5, 0, 0])
    expect(second.offset).toEqual([87.5, 0, 0])
    const firstEnd = first.offset[0] + first.cutSize[0] / 2
    const secondStart = second.offset[0] - second.cutSize[0] / 2
    expect(firstEnd - secondStart).toBe(50)
  })

  it('uses integer piece cut lengths summing to the Part cut length plus 50 mm per seam', () => {
    // Odd cut lengths force an uneven integer split.
    const result = fit(mejaBuku, { w: 401, d: 300, h: 300 }, small)
    const parts = mejaBuku.parts(result.params, 5)
    for (const partId of ['top', 'back']) {
      const part = parts.find((candidate) => candidate.id === partId)!
      const pieces = piecesOf(result, partId)
      const lengths = pieces.map((piece) => piece.cutSize[0])
      for (const length of lengths) expect(Number.isInteger(length)).toBe(true)
      expect(lengths.reduce((sum, length) => sum + length, 0)).toBe(cutSize(part)[0] + 50 * (pieces.length - 1))
      expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(1)
    }
  })

  it('uses the smallest n whose pieces fit', () => {
    // top [w, 10, 250] on [260, 260]: w 400 → n=2 gives 225 (fits).
    const result = fit(mejaBuku, { w: 400, d: 250, h: 250 }, stock({ maxSheet: [260, 260] }))
    expect(piecesOf(result, 'top')).toHaveLength(2)
    // [180, 260] forces n=3 on length 400: (400+100)/3 → 167.
    const three = fit(mejaBuku, { w: 400, d: 250, h: 250 }, stock({ maxSheet: [260, 180] }))
    expect(piecesOf(three, 'top')).toHaveLength(3)
    expect(three.splices.filter((splice) => splice.partId === 'top').map((splice) => splice.id)).toEqual(['top-s1', 'top-s2'])
  })
})

describe('fit status and badges', () => {
  it('reports too-large when a piece cannot fit maxSheet, capping at 20 pieces', () => {
    const result = fit(mejaBuku, defaults, stock({ maxSheet: [200, 100] }))
    expect(result.status).toBe('too-large')
    expect(Math.max(...result.pieces.map((piece) => piece.of))).toBe(20)
  })

  it('marks the top needsLargeSheet for a [300, 200] min sheet', () => {
    const result = fit(mejaBuku, defaults, stock({ minSheet: [300, 200] }))
    expect(piecesOf(result, 'top')[0].needsLargeSheet).toBe(true)
  })

  it('marks nothing needsLargeSheet for a [700, 400] min sheet', () => {
    const result = fit(mejaBuku, defaults, stock({ minSheet: [700, 400] }))
    expect(result.pieces.every((piece) => !piece.needsLargeSheet)).toBe(true)
  })
})

describe('fit purity', () => {
  it('does not import React, three or browser APIs', () => {
    const source = readFileSync(new URL('./fit.ts', import.meta.url), 'utf8')
    expect(source).not.toMatch(/from\s+['"](react|three)/)
    expect(source).not.toMatch(/\b(window|document|localStorage)\b/)
  })

  it('does not mutate its inputs', () => {
    const params = { ...defaults }
    fit(mejaBuku, params, stock({ maxSheet: [300, 300] }))
    expect(params).toEqual(defaults)
  })
})
