import { describe, expect, it } from 'vitest'
import { LOAD_PERCENT, laterStage } from './loading'
import type { LoadStage } from './loading'

const ORDER: LoadStage[] = ['page', 'hydrated', 'code', 'webgl', 'frame']

describe('LOAD_PERCENT', () => {
  it('rises strictly from page to the first frame', () => {
    const percents = ORDER.map((stage) => LOAD_PERCENT[stage])
    percents.forEach((percent, index) => {
      if (index === 0) return
      expect(percent).toBeGreaterThan(percents[index - 1])
    })
  })

  it('reaches 100 only at the first frame', () => {
    expect(ORDER.filter((stage) => LOAD_PERCENT[stage] === 100)).toEqual(['frame'])
  })
})

describe('laterStage', () => {
  it('keeps the further stage when a late event arrives', () => {
    expect(laterStage('frame', 'webgl')).toBe('frame')
  })

  it('moves forward', () => {
    expect(laterStage('code', 'webgl')).toBe('webgl')
  })
})
