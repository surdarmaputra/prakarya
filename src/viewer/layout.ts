import type { FitPiece } from '~/fit/types'
import type { Vec3 } from '~/ideas/types'

export type MeshInstance = { key: string; pieceId: string; step: number; size: Vec3; pos: Vec3; rot: Vec3 }

/**
 * Rotates `v` by an XYZ Euler angle in radians, matching three.js' default
 * `Euler` order: R = Rx · Ry · Rz. Kept local so this module stays three-free.
 */
export function rotate(v: Vec3, [rx, ry, rz]: Vec3): Vec3 {
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const cz = Math.cos(rz)
  const sz = Math.sin(rz)
  const [x, y, z] = v
  return [
    cy * cz * x - cy * sz * y + sy * z,
    (sx * sy * cz + cx * sz) * x + (-sx * sy * sz + cx * cz) * y - sx * cy * z,
    (-cx * sy * cz + sx * sz) * x + (cx * sy * sz + sx * cz) * y + cx * cy * z,
  ]
}

/**
 * Viewer meshes: one per Fit piece × placement. `explode` in [0, 1] lerps each
 * placement from assembled (0, the layout at rest) to exploded (1). A split
 * piece's centre sits at its Part-local `offset`, rotated with the placement.
 */
export function toMeshes(pieces: FitPiece[], explode = 0): MeshInstance[] {
  const e = Math.min(1, Math.max(0, explode))

  return pieces.flatMap((piece) =>
    piece.placements.map((placement, index) => {
      const { assembled, exploded } = placement
      const rot: Vec3 = [
        assembled.rot[0] + (exploded.rot[0] - assembled.rot[0]) * e,
        assembled.rot[1] + (exploded.rot[1] - assembled.rot[1]) * e,
        assembled.rot[2] + (exploded.rot[2] - assembled.rot[2]) * e,
      ]
      const pos: Vec3 = [
        assembled.pos[0] + (exploded.pos[0] - assembled.pos[0]) * e,
        assembled.pos[1] + (exploded.pos[1] - assembled.pos[1]) * e,
        assembled.pos[2] + (exploded.pos[2] - assembled.pos[2]) * e,
      ]
      const offset = rotate(piece.offset, rot)
      return {
        key: `${piece.id}.${index}`,
        pieceId: piece.id,
        step: piece.step,
        size: piece.size,
        pos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]] as Vec3,
        rot,
      }
    }),
  )
}
