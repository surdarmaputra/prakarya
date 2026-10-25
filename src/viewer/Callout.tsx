import { Html, Line } from '@react-three/drei'
import type { Vec3 } from '~/ideas/types'
import { formatSize } from '~/lib/format'

/** How far the dimension lines sit outside the piece, in mm. */
const EDGE_GAP = 8
const LINE_COLOR = '#8a5a2b'

/** The callout label for a piece: its Fit size, longest side first. */
export function calloutText(size: Vec3): string {
  return `${formatSize(size)} mm`
}

/** One dimension line per edge (length, height, depth) of the selected piece. */
function DimensionLines({ size }: { size: Vec3 }) {
  const [x, y, z] = size
  const hx = x / 2
  const hy = y / 2
  const hz = z / 2
  const gap = EDGE_GAP

  const length: Vec3[] = [
    [-hx, -hy - gap, hz + gap],
    [hx, -hy - gap, hz + gap],
  ]
  const height: Vec3[] = [
    [hx + gap, -hy, hz + gap],
    [hx + gap, hy, hz + gap],
  ]
  const depth: Vec3[] = [
    [hx + gap, -hy - gap, -hz],
    [hx + gap, -hy - gap, hz],
  ]

  return (
    <>
      <Line points={length} color={LINE_COLOR} lineWidth={1.5} />
      <Line points={height} color={LINE_COLOR} lineWidth={1.5} />
      <Line points={depth} color={LINE_COLOR} lineWidth={1.5} />
    </>
  )
}

/**
 * Dimension callout for the selected piece, rendered inside a group placed at
 * the piece centre (mm, the root group's 0.001 scale applies).
 */
export default function Callout({ size }: { size: Vec3 }) {
  return (
    <>
      <DimensionLines size={size} />
      <Html position={[0, size[1] / 2 + EDGE_GAP * 2, 0]} center pointerEvents="none">
        <div className="rounded-md bg-white/90 px-2 py-1 text-xs font-medium whitespace-nowrap text-neutral-800 shadow-sm ring-1 ring-black/5">
          {calloutText(size)}
        </div>
      </Html>
    </>
  )
}
