import type { Stock } from '~/fit/types'

export type StockField = 'minW' | 'minH' | 'maxW' | 'maxH' | 'thickness'

export type StockErrors = Partial<Record<StockField, string>>

export type StockValidation = { ok: true; stock: Stock } | { ok: false; errors: StockErrors }

const POSITIVE_INTEGER = 'Harus bilangan bulat lebih dari 0.'
const MIN_OVER_MAX_W = 'Lebar kardus terkecil tidak boleh melebihi lebar kardus terbesar.'
const MIN_OVER_MAX_H = 'Tinggi kardus terkecil tidak boleh melebihi tinggi kardus terbesar.'
const THICKNESS_RANGE = 'Tebal harus bilangan bulat antara 2 dan 15 mm.'

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0
}

export function validateStock(input: Stock): StockValidation {
  const [minW, minH] = input.minSheet
  const [maxW, maxH] = input.maxSheet
  const { thickness } = input
  const errors: StockErrors = {}

  if (!isPositiveInteger(minW)) errors.minW = POSITIVE_INTEGER
  if (!isPositiveInteger(minH)) errors.minH = POSITIVE_INTEGER
  if (!isPositiveInteger(maxW)) errors.maxW = POSITIVE_INTEGER
  if (!isPositiveInteger(maxH)) errors.maxH = POSITIVE_INTEGER

  // Only comparable once both sides of an axis passed the integer check.
  if (isPositiveInteger(minW) && isPositiveInteger(maxW) && minW > maxW) errors.minW = MIN_OVER_MAX_W
  if (isPositiveInteger(minH) && isPositiveInteger(maxH) && minH > maxH) errors.minH = MIN_OVER_MAX_H

  if (!Number.isInteger(thickness) || thickness < 2 || thickness > 15) errors.thickness = THICKNESS_RANGE

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return { ok: true, stock: { minSheet: [minW, minH], maxSheet: [maxW, maxH], thickness } }
}
