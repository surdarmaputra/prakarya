import { describe, expect, it } from 'vitest'
import { formatSize } from './format'

describe('formatSize', () => {
  it('puts the longest side first', () => {
    expect(formatSize([600, 10, 300])).toBe('600 × 300 × 10')
    expect(formatSize([10, 290, 300])).toBe('300 × 290 × 10')
  })

  it('keeps equal sides and joins them with a multiplication sign', () => {
    expect(formatSize([200, 200, 100])).toBe('200 × 200 × 100')
  })
})
