import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import type { Stock } from '~/fit/types'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { calloutText } from './Callout'
import { hasMesh, pieceIdOf } from './selection'

const stock = (overrides: Partial<Stock> = {}): Stock => ({
  minSheet: [300, 200],
  maxSheet: [800, 600],
  thickness: 5,
  ...overrides,
})

const pieces = (overrides: Partial<Stock> = {}) => fit(mejaBuku, defaultParams(mejaBuku), stock(overrides)).pieces

describe('pieceIdOf', () => {
  it('drops the placement index from a mesh key', () => {
    expect(pieceIdOf('top-2.1')).toBe('top-2')
  })

  it('returns a key without an index unchanged', () => {
    expect(pieceIdOf('top')).toBe('top')
  })
})

describe('hasMesh', () => {
  it('accepts a placement of a piece in the Fit', () => {
    expect(hasMesh(pieces(), 'side.1')).toBe(true)
  })

  it('rejects a placement index past the piece', () => {
    expect(hasMesh(pieces(), 'side.2')).toBe(false)
  })

  it('rejects an unknown piece', () => {
    expect(hasMesh(pieces(), 'nope')).toBe(false)
  })

  it('rejects a key without a placement index', () => {
    expect(hasMesh(pieces(), 'top')).toBe(false)
  })

  it('rejects the pre-split key once the Stock splits the piece', () => {
    const split = pieces({ maxSheet: [300, 300] })

    expect(hasMesh(split, 'top.0')).toBe(false)
    expect(hasMesh(split, 'top-1.0')).toBe(true)
  })
})

describe('calloutText', () => {
  it('writes a piece size longest side first, in millimetres', () => {
    expect(calloutText([10, 290, 300])).toBe('300 × 290 × 10 mm')
  })

  it('keeps the Fit size of a default meja-buku top', () => {
    expect(calloutText([600, 10, 300])).toBe('600 × 300 × 10 mm')
  })
})
