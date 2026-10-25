import { CameraControls, ContactShadows } from '@react-three/drei'
import type { CameraControls as CameraControlsImpl } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { Group } from 'three'
import type { FitPiece } from '~/fit/types'
import { getCardboardMaterial } from './cardboardMaterial'
import { toMeshes } from './layout'
import type { MeshInstance } from './layout'

// Three-quarter view: ~40° around Y, ~66° from the top.
const THREE_QUARTER_THETA = 0.7
const THREE_QUARTER_PHI = 1.15

function Scene({ meshes }: { meshes: MeshInstance[] }) {
  const material = useMemo(getCardboardMaterial, [])
  const controls = useRef<CameraControlsImpl>(null)
  const model = useRef<Group>(null)

  // Frame the whole model once it is in the scene, and again when its size changes.
  // The bounding sphere keeps it inside the frustum in any direction, then the orbit
  // gives a three-quarter view (a plain `fitToBox` snaps the camera to the nearest
  // axis, which shows this open-front model face-on).
  useEffect(() => {
    const handle = controls.current
    const group = model.current
    if (!handle || !group) return
    // camera-controls measures the group from `matrixWorld`, which R3F has not sized yet.
    group.updateMatrixWorld(true)
    void handle.fitToSphere(group, false).then(() => handle.rotateTo(THREE_QUARTER_THETA, THREE_QUARTER_PHI, false))
  }, [meshes])

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 2]} intensity={2.4} />
      <directionalLight position={[-3, 2, -2]} intensity={0.7} />

      {/* Scene unit is 1 m here, so the mm-sized model shrinks into it. */}
      <group ref={model} scale={0.001}>
        {meshes.map((mesh) => (
          <mesh key={mesh.key} position={mesh.pos} rotation={mesh.rot} material={material}>
            <boxGeometry args={mesh.size} />
          </mesh>
        ))}
      </group>

      <ContactShadows position={[0, 0, 0]} scale={3} opacity={0.4} blur={2.4} far={2} frames={1} />

      <CameraControls ref={controls} makeDefault />
    </>
  )
}

/** Client-only R3F canvas for the assembled Fit; loaded through `LazyViewer`. */
export default function Viewer({ pieces }: { pieces: FitPiece[] }) {
  const meshes = useMemo(() => toMeshes(pieces), [pieces])

  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-100">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: 40, near: 0.01, far: 50 }}
      >
        <color attach="background" args={['#f5f5f5']} />
        <Scene meshes={meshes} />
      </Canvas>
    </div>
  )
}
