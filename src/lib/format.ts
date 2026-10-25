import type { Vec3 } from '~/ideas/types'

/** Dimensions as `L × W × T` in millimetres, longest side first. */
export function formatSize(size: Vec3): string {
  return [...size].sort((a, b) => b - a).join(' × ')
}
