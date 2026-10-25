import { describe, expect, it } from 'vitest'
import { mejaBuku } from './meja-buku'
import { parseIdeaSearch } from './search'

// Inputs match what TanStack's search parser hands over: numeric strings become numbers.
const parse = (search: Record<string, unknown>) => parseIdeaSearch(mejaBuku, search)

describe('parseIdeaSearch', () => {
  it('reads a Param from the link', () => {
    expect(parse({ w: 700 }).params).toEqual({ w: 700, d: 300, h: 300 })
  })

  it.each([
    ['not a number', { w: 'abc' }],
    ['above the Param max', { w: 5000 }],
    ['a fraction', { w: 650.5 }],
  ])('falls back to the Param default for %s', (_label, search) => {
    expect(parse(search).params.w).toBe(600)
  })

  it('falls back to every Param default when the keys are missing', () => {
    expect(parse({}).params).toEqual({ w: 600, d: 300, h: 300 })
  })

  it('ignores unknown keys', () => {
    expect(parse({ w: 700, foo: 'bar' }).params).toEqual({ w: 700, d: 300, h: 300 })
  })

  it('reads a valid thickness override', () => {
    expect(parse({ t: 3 }).t).toBe(3)
    expect(parse({ t: '15' }).t).toBe(15)
  })

  it.each([
    ['below the range', { t: 1 }],
    ['above the range', { t: 16 }],
    ['a fraction', { t: 3.5 }],
    ['not a number', { t: 'tebal' }],
    ['absent', {}],
  ])('ignores a thickness that is %s', (_label, search) => {
    expect(parse(search).t).toBeUndefined()
  })
})
