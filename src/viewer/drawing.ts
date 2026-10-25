import type { FitPiece } from '~/fit/types'
import type { Vec3 } from '~/ideas/types'
import { rotate, toMeshes } from './layout'

export type DrawingFace = { points: string; fill: string }
export type Drawing = { width: number; height: number; faces: DrawingFace[] }

const COS_30 = Math.cos(Math.PI / 6)
const SIN_30 = Math.sin(Math.PI / 6)

/** Owner of each box face axis: the fill colour keyed by the dominant rotated normal. */
const FILLS = { x: '#c49a6c', y: '#d9b48a', z: '#a87f55' } as const
const STROKE = '#6b4a2b'

/** The two in-plane corner offsets of a face, in the order that walks its perimeter. */
const CORNER_SIGNS: [number, number][] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]

type Axis = 0 | 1 | 2

/** The four box-centre-relative corners of face `axis`/`sign`, size in mm. */
function faceCorners(size: Vec3, axis: Axis, sign: 1 | -1): Vec3[] {
  const a = ((axis + 1) % 3) as Axis
  const b = ((axis + 2) % 3) as Axis
  return CORNER_SIGNS.map(([sa, sb]) => {
    const corner: Vec3 = [0, 0, 0]
    corner[axis] = (sign * size[axis]) / 2
    corner[a] = (sa * size[a]) / 2
    corner[b] = (sb * size[b]) / 2
    return corner
  })
}

/** Isometric projection of world mm: viewer at +X +Y +Z, SVG y downwards. */
function project([x, y, z]: Vec3): [number, number] {
  return [(x - z) * COS_30, (x + z) * SIN_30 - y]
}

/** The axis of the largest absolute component, i.e. the face's dominant normal direction. */
function dominantAxis([x, y, z]: Vec3): 'x' | 'y' | 'z' {
  const ax = Math.abs(x)
  const ay = Math.abs(y)
  const az = Math.abs(z)
  if (ay >= ax && ay >= az) return 'y'
  return ax >= az ? 'x' : 'z'
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * The assembled Fit as flat, painter-sorted isometric faces. Pure and
 * deterministic: no three, React or DOM, and equal input gives equal output.
 * `frame` is the target box in SVG units, `padding` the margin kept empty.
 */
export function isometricDrawing(
  pieces: FitPiece[],
  frame: { width: number; height: number; padding: number },
): Drawing {
  const { width, height, padding } = frame

  type Face = { points: [number, number][]; fill: string; depth: number; key: string; index: number }
  const faces: Face[] = []

  for (const mesh of toMeshes(pieces, 0)) {
    let index = 0
    for (const axis of [0, 1, 2] as Axis[]) {
      for (const sign of [1, -1] as const) {
        const normal = rotate(
          [axis === 0 ? sign : 0, axis === 1 ? sign : 0, axis === 2 ? sign : 0],
          mesh.rot,
        )
        // The viewer sits on (1, 1, 1): a face is visible when it turns towards it.
        if (normal[0] + normal[1] + normal[2] <= 0) continue

        const world = faceCorners(mesh.size, axis, sign).map((corner) => {
          const [x, y, z] = rotate(corner, mesh.rot)
          return [x + mesh.pos[0], y + mesh.pos[1], z + mesh.pos[2]] as Vec3
        })
        const [cx, cy, cz] = world.reduce<Vec3>(
          (sum, [x, y, z]) => [sum[0] + x, sum[1] + y, sum[2] + z],
          [0, 0, 0],
        )
        faces.push({
          points: world.map(project),
          fill: FILLS[dominantAxis(normal)],
          depth: (cx + cy + cz) / 4,
          key: mesh.key,
          index: index++,
        })
      }
    }
  }

  faces.sort((a, b) => a.depth - b.depth || a.key.localeCompare(b.key) || a.index - b.index)

  const all = faces.flatMap((face) => face.points)
  const minX = Math.min(...all.map((p) => p[0]))
  const maxX = Math.max(...all.map((p) => p[0]))
  const minY = Math.min(...all.map((p) => p[1]))
  const maxY = Math.max(...all.map((p) => p[1]))
  const spanX = maxX - minX
  const spanY = maxY - minY

  const availableWidth = width - 2 * padding
  const availableHeight = height - 2 * padding
  const scale = Math.min(
    spanX > 0 ? availableWidth / spanX : Number.POSITIVE_INFINITY,
    spanY > 0 ? availableHeight / spanY : Number.POSITIVE_INFINITY,
  )
  const s = Number.isFinite(scale) ? scale : 1
  // Centre the scaled drawing inside the padded frame.
  const offsetX = padding + (availableWidth - spanX * s) / 2 - minX * s
  const offsetY = padding + (availableHeight - spanY * s) / 2 - minY * s

  return {
    width,
    height,
    faces: faces.map((face) => ({
      fill: face.fill,
      points: face.points
        .map(([x, y]) => `${round2(x * s + offsetX)},${round2(y * s + offsetY)}`)
        .join(' '),
    })),
  }
}

/** The drawing's faces as `<polygon>` elements, in order, with no whitespace between them. */
export function drawingPolygons(drawing: Drawing): string {
  return drawing.faces
    .map(
      (face) =>
        `<polygon points="${face.points}" fill="${face.fill}" stroke="${STROKE}" stroke-width="1.5" stroke-linejoin="round"/>`,
    )
    .join('')
}

/** Serialises a Drawing to a standalone SVG: one polygon per face, in order, no whitespace between elements. */
export function drawingToSvg(drawing: Drawing): string {
  const { width, height } = drawing
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${drawingPolygons(drawing)}</svg>`
}
