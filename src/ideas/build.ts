import type { Feature, Placement, Vec3 } from './types'

export const EXPLODE_MM = 150

export const SIGNS = [-1, 1] as const

export function transform(pos: Vec3, offset: Vec3): Placement {
  return {
    assembled: { pos, rot: [0, 0, 0] },
    exploded: { pos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]], rot: [0, 0, 0] },
  }
}

export function tab(joint: string, at: Vec3, size: Vec3): Feature {
  return { kind: 'tab', joint, at, size }
}

export function slot(joint: string, at: Vec3, size: Vec3): Feature {
  return { kind: 'slot', joint, at, size }
}
