import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import type { BufferGeometry, Group, Vector3 } from 'three'
import type { Usage } from '~/ideas/types'
import { getItemMaterial, getPieceMaterial } from './cardboardMaterial'
import type { PieceGeometry } from './itemShapes'
import { itemPieces } from './itemShapes'
import { usagePose } from './usage'

// One shared unit geometry per piece geometry: every mesh scales it to the piece's mm size.
const GEOMETRIES: Record<PieceGeometry, BufferGeometry> = {
  box: new BoxGeometry(1, 1, 1),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 24),
  sphere: new SphereGeometry(0.5, 20, 14),
  torus: new TorusGeometry(0.4, 0.1, 10, 24),
}

/**
 * Plays the Idea's Usage on the assembled model: each frame it poses the Items and
 * offsets the Opening Parts by `usagePose`. It exists only while playback runs, so
 * unmounting it restores every moved Part and hides the Items.
 */
export default function UsageItems({
  usage,
  startedAt,
  reducedMotion,
  onDone,
  openingGroups,
}: {
  usage: Usage
  /** `performance.now()` at the press. */
  startedAt: number
  reducedMotion: boolean
  onDone: () => void
  /** Groups to move for the Opening at this index. */
  openingGroups: (opening: number) => Group[]
}) {
  const groups = useRef<(Group | null)[]>([])
  // The assembled position of each moved Part group, taken before the first offset.
  const basePositions = useRef(new Map<Group, Vector3>())
  const done = useRef(false)
  const invalidate = useThree((state) => state.invalidate)
  // Each kind's pieces are fixed by its size, so they are built once per Usage.
  const pieces = useMemo(() => usage.items.map((item) => itemPieces(item.kind, item.size)), [usage])

  // Stop and the end of playback both unmount this component: put every Part back.
  useEffect(() => {
    const bases = basePositions.current
    return () => {
      for (const [group, base] of bases) group.position.copy(base)
      bases.clear()
    }
  }, [])

  useFrame(() => {
    const pose = usagePose(usage, performance.now() - startedAt, reducedMotion)

    usage.items.forEach((_, index) => {
      const group = groups.current[index]
      const itemPose = pose.items[index]
      if (!group || !itemPose) return
      group.position.set(itemPose.pos[0], itemPose.pos[1], itemPose.pos[2])
      group.rotation.set(itemPose.rot[0], itemPose.rot[1], itemPose.rot[2])
      group.scale.setScalar(itemPose.scale)
      group.visible = itemPose.visible
    })

    usage.openings.forEach((_, index) => {
      const offset = pose.openings[index]
      for (const group of openingGroups(index)) {
        let base = basePositions.current.get(group)
        if (!base) {
          base = group.position.clone()
          basePositions.current.set(group, base)
        }
        group.position.set(base.x + offset[0], base.y + offset[1], base.z + offset[2])
      }
    })

    // `frameloop="demand"`: each frame asks for the next one, and the last one stops the loop.
    invalidate()

    if (pose.done && !done.current) {
      done.current = true
      onDone()
    }
  })

  return (
    <>
      {usage.items.map((item, index) => (
        <group
          key={item.id}
          ref={(node) => {
            groups.current[index] = node
          }}
          visible={false}
        >
          {pieces[index].map((piece, pieceIndex) => (
            <mesh
              key={`${piece.geometry}-${pieceIndex}`}
              geometry={GEOMETRIES[piece.geometry]}
              position={piece.pos}
              rotation={piece.rot}
              scale={piece.size}
              material={
                piece.material === 'accent' ? getItemMaterial(item.color) : getPieceMaterial(piece.material)
              }
            />
          ))}
        </group>
      ))}
    </>
  )
}
