import type { Stock } from '~/fit/types'
import type { Locale } from '~/i18n/locale'
import { stockMessages } from '~/i18n/messages/stock'

export type StockField = 'minW' | 'minH' | 'maxW' | 'maxH' | 'thickness'

export type StockErrors = Partial<Record<StockField, string>>

export type StockValidation = { ok: true; stock: Stock } | { ok: false; errors: StockErrors }

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0
}

export function validateStock(input: Stock, locale: Locale): StockValidation {
  const messages = stockMessages[locale].errors
  const [minW, minH] = input.minSheet
  const [maxW, maxH] = input.maxSheet
  const { thickness } = input
  const errors: StockErrors = {}

  if (!isPositiveInteger(minW)) errors.minW = messages.positiveInteger
  if (!isPositiveInteger(minH)) errors.minH = messages.positiveInteger
  if (!isPositiveInteger(maxW)) errors.maxW = messages.positiveInteger
  if (!isPositiveInteger(maxH)) errors.maxH = messages.positiveInteger

  // Only comparable once both sides of an axis passed the integer check.
  if (isPositiveInteger(minW) && isPositiveInteger(maxW) && minW > maxW) errors.minW = messages.widthOverMax
  if (isPositiveInteger(minH) && isPositiveInteger(maxH) && minH > maxH) errors.minH = messages.heightOverMax

  if (!Number.isInteger(thickness) || thickness < 2 || thickness > 15) errors.thickness = messages.thicknessRange

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return { ok: true, stock: { minSheet: [minW, minH], maxSheet: [maxW, maxH], thickness } }
}
