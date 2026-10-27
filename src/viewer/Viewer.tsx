import { CameraControls, ContactShadows, Grid } from '@react-three/drei'
import type { CameraControls as CameraControlsImpl } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { BufferGeometry, Mesh, Group } from 'three'
import type { FitPiece } from '~/fit/types'
import { jointsOfStep } from '~/ideas/joints'
import type { Box, Joint, Step, Usage } from '~/ideas/types'
import { useMediaQuery } from '~/lib/useMediaQuery'
import Autorotate from './Autorotate'
import Callout from './Callout'
import StepControls from './StepControls'
import UsageItems from './UsageItems'
import { CANVAS_FRAME, ViewerLoading } from './ViewerLoading'
import ViewerToolbar from './ViewerToolbar'
import { mergeBoxes } from './boxGeometry'
import { getCardboardMaterial, getJointMaterial } from './cardboardMaterial'
import { toMeshes } from './layout'
import type { MeshInstance } from './layout'
import { laterStage } from './loading'
import type { LoadStage } from './loading'
import { cutBox, pieceBoxes } from './pieceGeometry'
import { pieceIdOf, useSelection } from './selection'
import { stepVisibility } from './steps'
import type { StepView } from './steps'

// Three-quarter view: ~40° around Y, ~66° from the top.
const THREE_QUARTER_THETA = 0.7
const THREE_QUARTER_PHI = 1.15

// A press that moves further than this (px) is a camera drag, not a tap.
const TAP_SLOP = 4

// Breathing room around a focused piece so it does not sit on the canvas edge:
// camera-controls paddings are in scene units, and 1 unit here is 1 m.
const FRAME_PADDING_RATIO = 0.1

// Zoom limits and step, in camera-controls units (1 = 1 m).
const MIN_DISTANCE = 0.15
const MAX_DISTANCE = 6
const ZOOM_STEP = 0.8

/** The camera moves the toolbar asks for; `Scene` fills it in through `useImperativeHandle`. */
export type CameraApi = { zoom: (direction: 'in' | 'out') => void; reset: () => void }

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

type PieceGeometry = { body: BufferGeometry; tabs: Map<string, BufferGeometry> }

/**
 * Merged, mm-sized geometry per piece id: the body minus its slots, plus one set
 * of boxes per Joint whose tabs sit on the piece. Rebuilt only when the Fit
 * changes, and disposed once the pieces it was built from are gone.
 */
function usePieceGeometries(pieces: FitPiece[]): Map<string, PieceGeometry> {
  const geometries = useMemo(() => {
    const built = new Map<string, PieceGeometry>()
    for (const piece of pieces) {
      if (built.has(piece.id)) continue
      const boxes = pieceBoxes(piece)
      const tabsByJoint = new Map<string, Box[]>()
      for (const tab of boxes.tabs) tabsByJoint.set(tab.joint, [...(tabsByJoint.get(tab.joint) ?? []), tab])
      built.set(piece.id, {
        body: mergeBoxes(boxes.body),
        tabs: new Map([...tabsByJoint].map(([joint, tabs]) => [joint, mergeBoxes(tabs)])),
      })
    }
    return built
  }, [pieces])

  useEffect(
    () => () => {
      for (const { body, tabs } of geometries.values()) {
        body.dispose()
        for (const geometry of tabs.values()) geometry.dispose()
      }
    },
    [geometries],
  )

  return geometries
}

/** Reports the model's first drawn frame, once. The rAF fires after that frame is on screen. */
function FirstFrame({ onDrawn }: { onDrawn: () => void }) {
  const done = useRef(false)

  useFrame(() => {
    if (done.current) return
    done.current = true
    requestAnimationFrame(onDrawn)
  })

  return null
}

function Scene({
  pieces,
  meshes,
  joints,
  step,
  selectedKey,
  onSelect,
  cameraApi,
  usage,
  playingSince,
  reducedMotion,
  onPlaybackDone,
}: {
  pieces: FitPiece[]
  meshes: MeshInstance[]
  joints: Joint[]
  step: StepView
  selectedKey: string | null
  onSelect: (key: string) => void
  cameraApi: RefObject<CameraApi | null>
  usage: Usage
  /** `performance.now()` at the press, or `null` when nothing plays. */
  playingSince: number | null
  reducedMotion: boolean
  onPlaybackDone: () => void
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
  // The Step fade is lighter than the selection fade; the selection wins while active.
  const stepFadedMaterial = useMemo(() => {
    const faded = material.clone()
    faded.transparent = true
    faded.opacity = 0.4
    faded.depthWrite = false
    return faded
  }, [material])

  const jointMaterial = useMemo(getJointMaterial, [])
  const geometries = usePieceGeometries(pieces)
  const pieceById = useMemo(() => new Map(pieces.map((piece) => [piece.id, piece])), [pieces])
  const selectedPiece = selectedKey ? pieceById.get(pieceIdOf(selectedKey)) : undefined
  // A tapped piece shows every Joint it takes part in; otherwise the current Step's Joints.
  const highlighted = useMemo(() => {
    if (selectedPiece) {
      const partId = selectedPiece.partId
      return new Set(joints.filter((joint) => joint.a === partId || joint.b === partId).map((joint) => joint.id))
    }
    return new Set(typeof step === 'number' ? jointsOfStep(joints, step).map((joint) => joint.id) : [])
  }, [selectedPiece, joints, step])

  const controls = useRef<CameraControlsImpl>(null)
  const model = useRef<Group>(null)
  const meshByKey = useRef(new Map<string, Mesh>())
  const groupByKey = useRef(new Map<string, Group>())
  const playing = playingSince !== null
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

  // Exploding repositions every mesh at rest and a Step change hides or fades some;
  // draw one frame for the new layout.
  useEffect(() => invalidate(), [meshes, step, invalidate])

  // Playback moves Parts and Items outside React: draw its first frame, and the rest
  // frame after it stops (`UsageItems` restores the Parts as it unmounts).
  useEffect(() => invalidate(), [playingSince, invalidate])

  // The toolbar's zoom and reset, in place of a `ref` forwarded through the Canvas.
  useImperativeHandle(
    cameraApi,
    () => ({
      zoom: (direction) => {
        const handle = controls.current
        if (!handle) return
        const distance = handle.distance * (direction === 'in' ? ZOOM_STEP : 1 / ZOOM_STEP)
        void handle.dollyTo(Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, distance)), true)
        invalidate()
      },
      reset: () => {
        const handle = controls.current
        const group = model.current
        if (!handle || !group) return
        // Same framing as the first, but with a transition: `matrixWorld` is stale here.
        group.updateMatrixWorld(true)
        void handle
          .fitToSphere(group, true)
          .then(() => handle.rotateTo(THREE_QUARTER_THETA, THREE_QUARTER_PHI, true))
        invalidate()
      },
    }),
    [invalidate],
  )

  // Hidden meshes are not drawn at all, so they cannot be tapped either.
  const visible = meshes.filter((mesh) => stepVisibility(mesh.step, step) !== 'hidden')
  const selected = visible.find((mesh) => mesh.key === selectedKey)
  const calloutPiece = selected ? pieceById.get(selected.pieceId) : undefined

  // The Part groups an Opening moves: every piece of those Parts, split pieces included.
  const openingGroups = useCallback(
    (opening: number) => {
      const parts = new Set(usage.openings[opening]?.parts ?? [])
      const groups: Group[] = []
      for (const mesh of visible) {
        const piece = pieceById.get(mesh.pieceId)
        const group = groupByKey.current.get(mesh.key)
        if (piece && group && parts.has(piece.partId)) groups.push(group)
      }
      return groups
    },
    [usage, visible, pieceById],
  )

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 2]} intensity={2.4} />
      <directionalLight position={[-3, 2, -2]} intensity={0.7} />

      {/* Scene unit is 1 m here, so the mm-sized model shrinks into it. */}
      <group ref={model} scale={0.001}>
        {visible.map((mesh) => {
          const geometry = geometries.get(mesh.pieceId)
          if (!geometry) return null
          const bodyMaterial = selectedKey
            ? selectedKey === mesh.key
              ? material
              : fadedMaterial
            : stepVisibility(mesh.step, step) === 'faded'
              ? stepFadedMaterial
              : material
          const onTap = (event: ThreeEvent<MouseEvent>) => {
            if (playing) return
            if (event.delta > TAP_SLOP) return
            event.stopPropagation()
            onSelect(mesh.key)
          }

          return (
            <group
              key={mesh.key}
              position={mesh.pos}
              rotation={mesh.rot}
              ref={(node) => {
                if (node) groupByKey.current.set(mesh.key, node)
                else groupByKey.current.delete(mesh.key)
              }}
            >
              <mesh
                ref={(node) => {
                  if (node) meshByKey.current.set(mesh.key, node)
                  else meshByKey.current.delete(mesh.key)
                }}
                geometry={geometry.body}
                material={bodyMaterial}
                onClick={onTap}
              />
              {[...geometry.tabs].map(([joint, tabGeometry]) => (
                <mesh
                  key={joint}
                  geometry={tabGeometry}
                  material={highlighted.has(joint) ? jointMaterial : bodyMaterial}
                  onClick={onTap}
                />
              ))}
            </group>
          )
        })}

        {playingSince !== null ? (
          <UsageItems
            usage={usage}
            startedAt={playingSince}
            reducedMotion={reducedMotion}
            onDone={onPlaybackDone}
            openingGroups={openingGroups}
          />
        ) : null}

        {selected && calloutPiece ? (
          <group position={selected.pos} rotation={selected.rot}>
            <Callout size={calloutPiece.cutSize} center={cutBox(calloutPiece).at} />
          </group>
        ) : null}
      </group>

      {/* Cutting-mat grid: 50 mm cells, 250 mm sections (scene unit is 1 m), fading into the canvas ground. */}
      <Grid
        position={[0, -0.0005, 0]}
        cellSize={0.05}
        cellThickness={0.6}
        cellColor="#e7dccd"
        sectionSize={0.25}
        sectionThickness={1}
        sectionColor="#d6c6b1"
        fadeDistance={2.5}
        fadeStrength={1.5}
        infiniteGrid
      />

      <ContactShadows position={[0, 0, 0]} scale={3} opacity={0.4} blur={2.4} far={2} frames={1} />

      <CameraControls ref={controls} makeDefault minDistance={MIN_DISTANCE} maxDistance={MAX_DISTANCE} />
    </>
  )
}

/** Client-only R3F canvas for the Fit, with the 3D toolbar and Step mode; loaded through `LazyViewer`. */
export default function Viewer({
  pieces,
  steps,
  joints,
  usage,
}: {
  pieces: FitPiece[]
  steps: Step[]
  joints: Joint[]
  usage: Usage
}) {
  const [explode, setExplode] = useState(0)
  const [step, setStep] = useState<StepView>('all')
  // The lazy chunk has resolved once this renders, so the code stage is already reached.
  const [stage, setStage] = useState<LoadStage>('code')
  const [overlay, setOverlay] = useState(true)
  const advance = useCallback((next: LoadStage) => setStage((current) => laterStage(current, next)), [])
  const meshes = useMemo(() => toMeshes(pieces, explode), [pieces, explode])
  const { selectedKey, select } = useSelection()
  const cameraApi = useRef<CameraApi>(null)
  // The toolbar is inside the frame, so its presses count as input for autorotate too.
  const frame = useRef<HTMLDivElement>(null)

  // A Usage playback starts from the assembled, un-exploded model at Step "Semua".
  const [playingSince, setPlayingSince] = useState<number | null>(null)
  const playing = playingSince !== null
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY)
  const play = useCallback(() => {
    setExplode(0)
    setStep('all')
    select(null)
    setPlayingSince(performance.now())
  }, [select])
  const stop = useCallback(() => setPlayingSince(null), [])
  // A new Fit (Param, thickness or Stock) changes the Usage: the running scene no longer fits it.
  useEffect(() => setPlayingSince(null), [usage])

  // Deselecting already reframes the model through the effect; otherwise reset the camera here.
  const reset = useCallback(() => {
    if (selectedKey) select(null)
    else cameraApi.current?.reset()
  }, [selectedKey, select])

  // A Step that hides the selected mesh leaves a key without a mesh: drop it instead.
  useEffect(() => {
    if (!selectedKey) return
    const mesh = meshes.find((candidate) => candidate.key === selectedKey)
    if (mesh && stepVisibility(mesh.step, step) === 'hidden') select(null)
  }, [step, meshes, selectedKey, select])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') select(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [select])

  return (
    <>
      <div ref={frame} className={CANVAS_FRAME}>
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{ fov: 40, near: 0.01, far: 50 }}
          onCreated={() => advance('webgl')}
          onPointerMissed={() => {
            if (!playing) select(null)
          }}
        >
          <Scene
            pieces={pieces}
            meshes={meshes}
            joints={joints}
            step={step}
            selectedKey={selectedKey}
            onSelect={select}
            cameraApi={cameraApi}
            usage={usage}
            playingSince={playingSince}
            reducedMotion={reducedMotion}
            onPlaybackDone={stop}
          />
          <FirstFrame onDrawn={() => advance('frame')} />
          <Autorotate
            selectedKey={selectedKey}
            explode={explode}
            step={step}
            playing={playing}
            ready={stage === 'frame'}
            inputTarget={frame}
          />
        </Canvas>
        <ViewerToolbar
          explode={explode}
          onExplodeChange={setExplode}
          onZoom={(direction) => cameraApi.current?.zoom(direction)}
          onReset={reset}
          playing={playing}
          onPlay={play}
          onStop={stop}
        />
        {overlay ? (
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${stage === 'frame' ? 'opacity-0' : 'opacity-100'}`}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && stage === 'frame') setOverlay(false)
            }}
          >
            <ViewerLoading stage={stage} />
          </div>
        ) : null}
      </div>
      {/* The Step controls sit under the canvas on every width, in plain page flow. */}
      <div className="px-4 pb-4">
        <StepControls steps={steps} joints={joints} value={step} onChange={setStep} disabled={playing} />
      </div>
    </>
  )
}
