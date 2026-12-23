import { describe, expect, it } from 'vitest'
import { formatKg, formatSize } from './format'

describe('formatSize', () => {
  it('puts the longest side first', () => {
    expect(formatSize([600, 10, 300])).toBe('600 × 300 × 10')
    expect(formatSize([10, 290, 300])).toBe('300 × 290 × 10')
  })

  it('keeps equal sides and joins them with a multiplication sign', () => {
    expect(formatSize([200, 200, 100])).toBe('200 × 200 × 100')
  })
})

describe('formatKg', () => {
  it('floors to 0.5 kg and writes a decimal comma in Indonesian', () => {
    expect(formatKg(7, 'id')).toBe('7 kg')
    expect(formatKg(4.74, 'id')).toBe('4,5 kg')
    expect(formatKg(0.49, 'id')).toBe('kurang dari 0,5 kg')
  })

  it('floors to 0.5 kg and writes a decimal point in English', () => {
    expect(formatKg(7, 'en')).toBe('7 kg')
    expect(formatKg(4.74, 'en')).toBe('4.5 kg')
    expect(formatKg(0.49, 'en')).toBe('less than 0.5 kg')
  })
})
