import { CameraControls, ContactShadows } from '@react-three/drei'
import type { CameraControls as CameraControlsImpl } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mesh, Group } from 'three'
import type { FitPiece } from '~/fit/types'
import Callout from './Callout'
import ExplodeSlider from './ExplodeSlider'
import { getCardboardMaterial } from './cardboardMaterial'
import { toMeshes } from './layout'
import type { MeshInstance } from './layout'
import { useSelection } from './selection'

// Three-quarter view: ~40° around Y, ~66° from the top.
const THREE_QUARTER_THETA = 0.7
const THREE_QUARTER_PHI = 1.15

// A press that moves further than this (px) is a camera drag, not a tap.
const TAP_SLOP = 4

// Breathing room around a focused piece so it does not sit on the canvas edge:
// camera-controls paddings are in scene units, and 1 unit here is 1 m.
const FRAME_PADDING_RATIO = 0.1

function Scene({
  pieces,
  meshes,
  selectedKey,
  onSelect,
}: {
  pieces: FitPiece[]
  meshes: MeshInstance[]
  selectedKey: string | null
  onSelect: (key: string) => void
}) {
  const material = useMemo(getCardboardMaterial, [])
  // One faded clone shared by every unselected piece, not one per mesh.
  const fadedMaterial = useMemo(() => {
    const faded = material.clone()
    faded.transparent = true
    faded.opacity = 0.15
    faded.depthWrite = false
    return faded
  }, [material])

  const controls = useRef<CameraControlsImpl>(null)
  const model = useRef<Group>(null)
  const meshByKey = useRef(new Map<string, Mesh>())
  const invalidate = useThree((state) => state.invalidate)

  // Frame the whole model at rest, or the tapped piece once something is selected.
  // The bounding sphere keeps it inside the frustum in any direction, then the orbit
  // gives a three-quarter view (a plain `fitToBox` snaps the camera to the nearest
  // axis, which shows this open-front model face-on). Scrubbing `explode` must not
  // move the camera, so the deps are the selected key and the piece set, not `meshes`.
  useEffect(() => {
    const handle = controls.current
    const group = model.current
    if (!handle || !group) return

    const selected = selectedKey ? meshes.find((mesh) => mesh.key === selectedKey) : undefined
    const mesh = selected ? meshByKey.current.get(selected.key) : undefined
    if (selected && mesh) {
      // `size` is in mm, the scene is in metres; camera-controls paddings are scene units.
      const padding = (Math.max(...selected.size) * FRAME_PADDING_RATIO) / 1000
      // `fitToBox` snaps the camera to the nearest axis, which shows a piece edge-on,
      // so set the distance that way and orbit back to the model's three-quarter view.
      void handle
        .fitToBox(mesh, true, { paddingTop: padding, paddingRight: padding, paddingBottom: padding, paddingLeft: padding })
        .then(() => handle.rotateTo(THREE_QUARTER_THETA, THREE_QUARTER_PHI, true))
    } else {
      // camera-controls measures the group from `matrixWorld`, which R3F has not sized yet.
      group.updateMatrixWorld(true)
      void handle.fitToSphere(group, false).then(() => handle.rotateTo(THREE_QUARTER_THETA, THREE_QUARTER_PHI, false))
    }
    invalidate()
  }, [selectedKey, pieces, invalidate])

  // Exploding repositions every mesh at rest; draw one frame for the new layout.
  useEffect(() => invalidate(), [meshes, invalidate])

  const selected = meshes.find((mesh) => mesh.key === selectedKey)

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 2]} intensity={2.4} />
      <directionalLight position={[-3, 2, -2]} intensity={0.7} />

      {/* Scene unit is 1 m here, so the mm-sized model shrinks into it. */}
      <group ref={model} scale={0.001}>
        {meshes.map((mesh) => (
          <mesh
            key={mesh.key}
            ref={(node) => {
              if (node) meshByKey.current.set(mesh.key, node)
              else meshByKey.current.delete(mesh.key)
            }}
            position={mesh.pos}
            rotation={mesh.rot}
            material={selectedKey && selectedKey !== mesh.key ? fadedMaterial : material}
            onClick={(event) => {
              if (event.delta > TAP_SLOP) return
              event.stopPropagation()
              onSelect(mesh.key)
            }}
          >
            <boxGeometry args={mesh.size} />
          </mesh>
        ))}

        {selected ? (
          <group position={selected.pos} rotation={selected.rot}>
            <Callout size={selected.size} />
          </group>
        ) : null}
      </group>

      <ContactShadows position={[0, 0, 0]} scale={3} opacity={0.4} blur={2.4} far={2} frames={1} />

      <CameraControls ref={controls} makeDefault />
    </>
  )
}

/** Client-only R3F canvas for the Fit, with the "Urai" scrub; loaded through `LazyViewer`. */
export default function Viewer({ pieces }: { pieces: FitPiece[] }) {
  const [explode, setExplode] = useState(0)
  const meshes = useMemo(() => toMeshes(pieces, explode), [pieces, explode])
  const { selectedKey, select } = useSelection()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') select(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [select])

  return (
    <>
      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-100">
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{ fov: 40, near: 0.01, far: 50 }}
          onPointerMissed={() => select(null)}
        >
          <color attach="background" args={['#f5f5f5']} />
          <Scene pieces={pieces} meshes={meshes} selectedKey={selectedKey} onSelect={select} />
        </Canvas>
      </div>
      <ExplodeSlider value={explode} onChange={setExplode} />
    </>
  )
}
