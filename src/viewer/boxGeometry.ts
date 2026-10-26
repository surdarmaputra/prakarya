import { BoxGeometry, BufferAttribute, BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Box } from '~/ideas/types'

/** Millimetres of cardboard per texture repeat, so the grain keeps its scale. */
const TEXTURE_MM = 200

/**
 * One `BufferGeometry` for a set of piece-local boxes (mm): each box as a box
 * geometry moved to its centre, merged. UVs come from each vertex's position on
 * the two axes across its face, so the texture runs on unbroken from box to box.
 */
export function mergeBoxes(boxes: Box[]): BufferGeometry {
  if (boxes.length === 0) return new BufferGeometry()

  const parts = boxes.map((box) => {
    const part = new BoxGeometry(...box.size)
    part.translate(...box.at)
    return part
  })
  const merged = mergeGeometries(parts) ?? new BufferGeometry()
  for (const part of parts) part.dispose()

  const position = merged.getAttribute('position')
  const normal = merged.getAttribute('normal')
  const uv = new Float32Array(position.count * 2)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const nx = Math.abs(normal.getX(i))
    const ny = Math.abs(normal.getY(i))
    const nz = Math.abs(normal.getZ(i))
    // A face's two in-plane coordinates follow the axis its normal is deepest on.
    const [across, up] = nx >= ny && nx >= nz ? [y, z] : ny >= nz ? [x, z] : [x, y]
    uv[i * 2] = across / TEXTURE_MM
    uv[i * 2 + 1] = up / TEXTURE_MM
  }
  merged.setAttribute('uv', new BufferAttribute(uv, 2))
  return merged
}
