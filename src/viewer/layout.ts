import type { FitPiece } from '~/fit/types'
import type { Vec3 } from '~/ideas/types'

export type MeshInstance = { key: string; pieceId: string; size: Vec3; pos: Vec3; rot: Vec3 }

/**
 * Rotates `v` by an XYZ Euler angle in radians, matching three.js' default
 * `Euler` order: R = Rx · Ry · Rz. Kept local so this module stays three-free.
 */
function rotate(v: Vec3, [rx, ry, rz]: Vec3): Vec3 {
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
 * Assembled meshes for the viewer: one per Fit piece × placement. A split
 * piece's centre sits at its Part-local `offset`, rotated into the placement.
 */
export function toMeshes(pieces: FitPiece[]): MeshInstance[] {
  return pieces.flatMap((piece) =>
    piece.placements.map((placement, index) => {
      const { pos, rot } = placement.assembled
      const offset = rotate(piece.offset, rot)
      return {
        key: `${piece.id}#${index}`,
        pieceId: piece.id,
        size: piece.size,
        pos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]] as Vec3,
        rot,
      }
    }),
  )
}
