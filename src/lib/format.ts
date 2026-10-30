import type { Vec3 } from '~/ideas/types'

/** Dimensions as `L × W × T` in millimetres, longest side first. */
export function formatSize(size: Vec3): string {
  return [...size].sort((a, b) => b - a).join(' × ')
}

/** A load in kg, floored to 0.5 kg so it never overstates, with a decimal comma. */
export function formatKg(kg: number): string {
  const halves = Math.floor(kg * 2) / 2
  if (halves < 0.5) return 'kurang dari 0,5 kg'
  return `${String(halves).replace('.', ',')} kg`
}
