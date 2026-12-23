import { expect, test } from 'vitest'
import { DEFAULT_STOCK } from './store'
import { validateStock } from './validate'

test('accepts the default stock', () => {
  expect(validateStock(DEFAULT_STOCK, 'id')).toEqual({ ok: true, stock: DEFAULT_STOCK })
})

test('rejects a maxSheet narrower or shorter than the minSheet', () => {
  const narrow = validateStock({ minSheet: [600, 200], maxSheet: [500, 600], thickness: 5 }, 'id')
  expect(narrow).toEqual({ ok: false, errors: { minW: expect.any(String) } })

  const short = validateStock({ minSheet: [300, 500], maxSheet: [800, 400], thickness: 5 }, 'id')
  expect(short).toEqual({ ok: false, errors: { minH: expect.any(String) } })

  const equal = validateStock({ minSheet: [500, 400], maxSheet: [500, 400], thickness: 5 }, 'id')
  expect(equal.ok).toBe(true)
})

test('rejects thickness outside 2–15 mm', () => {
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 1 }, 'id').ok).toBe(false)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 16 }, 'id').ok).toBe(false)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 2 }, 'id').ok).toBe(true)
  expect(validateStock({ ...DEFAULT_STOCK, thickness: 15 }, 'id').ok).toBe(true)
})

test('rejects non-integer and non-positive measurements', () => {
  const decimalSheet = validateStock({ minSheet: [300.5, 200], maxSheet: [800, 600], thickness: 5 }, 'id')
  expect(decimalSheet).toEqual({ ok: false, errors: { minW: expect.any(String) } })

  const decimalThickness = validateStock({ ...DEFAULT_STOCK, thickness: 5.5 }, 'id')
  expect(decimalThickness).toEqual({ ok: false, errors: { thickness: expect.any(String) } })

  const zero = validateStock({ minSheet: [0, 200], maxSheet: [800, 600], thickness: 5 }, 'id')
  expect(zero.ok).toBe(false)

  const negative = validateStock({ minSheet: [300, 200], maxSheet: [-800, 600], thickness: 5 }, 'id')
  expect(negative.ok).toBe(false)
})

test('reports validation messages in English', () => {
  const narrow = validateStock({ minSheet: [600, 200], maxSheet: [500, 600], thickness: 5 }, 'en')
  expect(narrow).toEqual({
    ok: false,
    errors: { minW: "The smallest cardboard's width cannot exceed the largest cardboard's width." },
  })
})
