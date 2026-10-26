import { Html, Line } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import type { Vec3 } from '~/ideas/types'
import { formatSize } from '~/lib/format'

/** How far the dimension lines sit outside the piece, in mm. */
const EDGE_GAP = 8
// plum-500 in styles.css; three cannot read CSS variables.
const LINE_COLOR = '#8e4fb8'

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
 * the piece centre (mm, the root group's 0.001 scale applies). `center` moves it
 * onto the cut box, which the piece's tabs push off its body centre.
 */
export default function Callout({ size, center }: { size: Vec3; center: Vec3 }) {
  const gl = useThree((state) => state.gl)
  // drei's Html appends its label to R3F's event target, which is only connected after the
  // first commit: the re-parent unmounts the label's root while React renders, so the label
  // never comes back and a shared `?part=` link shows the dimension lines without the size.
  const portal = useMemo(() => ({ current: gl.domElement.parentElement as HTMLElement }), [gl])

  return (
    <group position={center}>
      <DimensionLines size={size} />
      <Html portal={portal} position={[0, size[1] / 2 + EDGE_GAP * 2, 0]} center pointerEvents="none">
        <div className="rounded-md bg-card/95 px-2 py-1 text-xs font-semibold whitespace-nowrap text-ink shadow-card ring-2 ring-plum-500">
          {calloutText(size)}
        </div>
      </Html>
    </group>
  )
}
