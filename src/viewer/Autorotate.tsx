import type { CameraControls as CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { AUTOROTATE_IDLE_MS, AUTOROTATE_SPEED, AUTOROTATE_START_MS, shouldAutorotate } from './autorotate'
import type { StepView } from './steps'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Turns the model slowly around its vertical axis: 2 s after its first frame (once
 * `ready` is set), and, from the first input on, after `AUTOROTATE_IDLE_MS` without
 * input. It stops on the next input. The Canvas stays on `frameloop="demand"`: the idle
 * timeout draws the first frame, each rotation frame draws the next, and nothing is drawn
 * once it stops.
 */
export default function Autorotate({
  selectedKey,
  explode,
  step,
  playing,
  ready,
  inputTarget,
}: {
  selectedKey: string | null
  explode: number
  step: StepView
  /** A Usage playback owns the model and the frame loop: never turn while it runs. */
  playing: boolean
  ready: boolean
  /** Pointer input on the canvas frame itself counts too, so a toolbar press stops the turn. */
  inputTarget: RefObject<HTMLElement | null>
}): null {
  const controls = useThree((state) => state.controls) as CameraControlsImpl | null
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const lastInput = useRef<number | null>(null)
  const readyAt = useRef<number | null>(null)
  const idleTimer = useRef<NodeJS.Timeout | undefined>(undefined)
  const reducedMotion = useRef<MediaQueryList | null>(null)

  // Any input restarts the idle countdown; the timeout itself draws the frame that
  // starts the turn while the Canvas is not rendering.
  const markInput = useCallback(() => {
    lastInput.current = performance.now()
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(invalidate, AUTOROTATE_IDLE_MS)
  }, [invalidate])

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY)
    reducedMotion.current = media

    const element = inputTarget.current ?? gl.domElement
    element.addEventListener('pointerdown', markInput)
    element.addEventListener('pointermove', markInput)
    element.addEventListener('wheel', markInput)
    window.addEventListener('keydown', markInput)
    document.addEventListener('visibilitychange', markInput)
    media.addEventListener('change', markInput)

    return () => {
      element.removeEventListener('pointerdown', markInput)
      element.removeEventListener('pointermove', markInput)
      element.removeEventListener('wheel', markInput)
      window.removeEventListener('keydown', markInput)
      document.removeEventListener('visibilitychange', markInput)
      media.removeEventListener('change', markInput)
      clearTimeout(idleTimer.current)
      idleTimer.current = undefined
    }
  }, [gl, markInput, inputTarget])

  // The first frame is when the 2 s countdown starts. Before any input, the timeout
  // draws the frame that starts the first turn.
  useEffect(() => {
    if (!ready || readyAt.current !== null) return
    readyAt.current = performance.now()
    if (lastInput.current === null) {
      clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(invalidate, AUTOROTATE_START_MS)
    }
  }, [ready, invalidate])

  // A change of explode, Step, selection or playback restarts the countdown too; mounting does not.
  const previous = useRef({ selectedKey, explode, step, playing })
  useEffect(() => {
    const before = previous.current
    if (
      before.selectedKey === selectedKey &&
      before.explode === explode &&
      before.step === step &&
      before.playing === playing
    ) {
      return
    }
    previous.current = { selectedKey, explode, step, playing }
    markInput()
  }, [selectedKey, explode, step, playing, markInput])

  useFrame((_, delta) => {
    if (playing) return
    const now = performance.now()
    const turning = shouldAutorotate({
      sinceFrameMs: readyAt.current === null ? null : now - readyAt.current,
      sinceInputMs: lastInput.current === null ? null : now - lastInput.current,
      selected: selectedKey !== null,
      hidden: document.visibilityState === 'hidden',
      reducedMotion: reducedMotion.current?.matches ?? false,
    })
    if (!turning) return

    // The first frame after a demand-mode pause has a delta of seconds; clamping it
    // keeps the camera from jumping.
    void controls?.rotate(AUTOROTATE_SPEED * Math.min(delta, 0.1), 0, false)
    invalidate()
  })

  return null
}
