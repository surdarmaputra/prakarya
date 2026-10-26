/** Delay after the model's first frame before the camera starts to turn on its own. */
export const AUTOROTATE_START_MS = 2000

/** Input-free time before the camera starts to turn again after an input. */
export const AUTOROTATE_IDLE_MS = 5000

/** 6° per second, in radians. */
export const AUTOROTATE_SPEED = (6 * Math.PI) / 180

export type AutorotateState = {
  sinceFrameMs: number | null
  sinceInputMs: number | null
  selected: boolean
  hidden: boolean
  reducedMotion: boolean
}

/**
 * False while there is no first frame yet, while a piece is selected, while the tab is
 * hidden or when motion is reduced. Otherwise: the model turns 2 s after its first frame
 * until the first input, and 5 s after the last input from then on.
 */
export function shouldAutorotate(state: AutorotateState): boolean {
  if (state.sinceFrameMs === null || state.selected || state.hidden || state.reducedMotion) return false
  return state.sinceInputMs === null
    ? state.sinceFrameMs >= AUTOROTATE_START_MS
    : state.sinceInputMs >= AUTOROTATE_IDLE_MS
}
