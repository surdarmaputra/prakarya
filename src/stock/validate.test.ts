import { expect, test } from 'vitest'
import { DEFAULT_STOCK } from './store'
import { validateStock } from './validate'

test('accepts the default stock', () => {
  expect(validateStock(DEFAULT_STOCK)).toEqual({ ok: true, stock: DEFAULT_STOCK })
})

test('rejects a maxSheet narrower or shorter than the minSheet', () => {
  const narrow = validateStock({ minSheet: [600, 200], maxSheet: [500, 600], thickness: 5 })
  expect(narrow).toEqual({ ok: false, errors: { minW: expect.any(String) } })

  const short = validateStock({ minSheet: [300, 500], maxSheet: [800, 400], thickness: 5 })
  expect(short).toEqual({ ok: false, errors: { minH: expect.any(String) } })

  const equal = validateStock({ minSheet: [500, 400], maxSheet: [500, 400], thickness: 5 })
  expect(equal.ok).toBe(true)
})

test('rejects thickness outside 2–15 mm', () => {
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 1 }).ok).toBe(false)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 16 }).ok).toBe(false)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 2 }).ok).toBe(true)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 15 }).ok).toBe(true)
})

test('rejects non-integer and non-positive measurements', () => {
  const decimalSheet = validateStock({ minSheet: [300.5, 200], maxSheet: [800, 600], thickness: 5 })
  expect(decimalSheet).toEqual({ ok: false, errors: { minW: expect.any(String) } })

  const decimalThickness = validateStock({ ...DEFAULT_STOCK, thickness: 5.5 })
  expect(decimalThickness).toEqual({ ok: false, errors: { thickness: expect.any(String) } })

  const zero = validateStock({ minSheet: [0, 200], maxSheet: [800, 600], thickness: 5 })
  expect(zero.ok).toBe(false)

  const negative = validateStock({ minSheet: [300, 200], maxSheet: [-800, 600], thickness: 5 })
  expect(negative.ok).toBe(false)
})
