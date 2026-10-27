import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { BoxGeometry, CylinderGeometry } from 'three'
import type { Group, Mesh, Vector3 } from 'three'
import type { Usage } from '~/ideas/types'
import { getItemMaterial } from './cardboardMaterial'
import { usagePose } from './usage'

// One unit mesh per shape, scaled to each Item's size: two geometries for the whole scene.
const BOX = new BoxGeometry(1, 1, 1)
const CYLINDER = new CylinderGeometry(0.5, 0.5, 1, 24)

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
  const meshes = useRef<(Mesh | null)[]>([])
  // The assembled position of each moved Part group, taken before the first offset.
  const basePositions = useRef(new Map<Group, Vector3>())
  const done = useRef(false)
  const invalidate = useThree((state) => state.invalidate)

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

    usage.items.forEach((item, index) => {
      const mesh = meshes.current[index]
      const itemPose = pose.items[index]
      if (!mesh || !itemPose) return
      mesh.position.set(itemPose.pos[0], itemPose.pos[1], itemPose.pos[2])
      mesh.rotation.set(itemPose.rot[0], itemPose.rot[1], itemPose.rot[2])
      mesh.scale.set(
        item.size[0] * itemPose.scale,
        item.size[1] * itemPose.scale,
        item.size[2] * itemPose.scale,
      )
      mesh.visible = itemPose.visible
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
        <mesh
          key={item.id}
          ref={(node) => {
            meshes.current[index] = node
          }}
          geometry={item.shape === 'box' ? BOX : CYLINDER}
          material={getItemMaterial(item.color)}
          scale={item.size}
          visible={false}
        />
      ))}
    </>
  )
}
