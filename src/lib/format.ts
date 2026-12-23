import type { Locale } from '~/i18n/locale'
import type { Vec3 } from '~/ideas/types'

/** Dimensions as `L × W × T` in millimetres, longest side first. */
export function formatSize(size: Vec3): string {
  return [...size].sort((a, b) => b - a).join(' × ')
}

/** A load in kg, floored to 0.5 kg so it never overstates, with the locale's decimal mark. */
export function formatKg(kg: number, locale: Locale): string {
  const halves = Math.floor(kg * 2) / 2
  if (halves < 0.5) return locale === 'en' ? 'less than 0.5 kg' : 'kurang dari 0,5 kg'
  return locale === 'en' ? `${halves} kg` : `${String(halves).replace('.', ',')} kg`
}
