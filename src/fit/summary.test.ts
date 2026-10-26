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
    expect(fitSummary(fit(mejaBuku, defaults, stock([800, 600])))).toEqual({
      statusLabel: 'Pas',
      spliceCount: 0,
    })
  })

  it('counts one Splice per copy of each split Part', () => {
    expect(fitSummary(fit(mejaBuku, defaults, stock([300, 300])))).toEqual({
      statusLabel: 'Pas dengan sambungan tumpang',
      spliceCount: 2,
    })
  })

  it('labels an unsplittable Fit as Terlalu besar', () => {
    const result = fit(mejaBuku, defaults, stock([200, 100]))
    expect(fitSummary(result).statusLabel).toBe('Terlalu besar')
  })
})
