import { describe, expect, it } from 'vitest'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { fit } from './fit'
import { fitSummary } from './summary'
import type { Stock } from './types'

const stock = (maxSheet: Stock['maxSheet']): Stock => ({
  minSheet: [300, 200],
  maxSheet,
  thickness: 5,
})

const defaults = defaultParams(mejaBuku)

describe('fitSummary', () => {
  it('labels a Fit with no Splices as Pas', () => {
    const result = fit(mejaBuku, defaults, stock([800, 600]))
    expect(fitSummary(result, 'id')).toEqual({
      statusLabel: 'Pas',
      spliceCount: 0,
    })
    expect(fitSummary(result, 'en')).toEqual({
      statusLabel: 'Fits',
      spliceCount: 0,
    })
  })

  it('counts one Splice per copy of each split Part', () => {
    const result = fit(mejaBuku, defaults, stock([300, 300]))
    expect(fitSummary(result, 'id')).toEqual({
      statusLabel: 'Pas dengan sambungan tumpang',
      spliceCount: 3,
    })
    expect(fitSummary(result, 'en')).toEqual({
      statusLabel: 'Fits with overlap splices',
      spliceCount: 3,
    })
  })

  it('labels an unsplittable Fit as Terlalu besar', () => {
    const result = fit(mejaBuku, defaults, stock([200, 100]))
    expect(fitSummary(result, 'id').statusLabel).toBe('Terlalu besar')
    expect(fitSummary(result, 'en').statusLabel).toBe('Too large')
  })
})
