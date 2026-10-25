/** Input-free time before the camera starts to turn on its own. */
export const AUTOROTATE_IDLE_MS = 5000

/** 6° per second, in radians. */
export const AUTOROTATE_SPEED = (6 * Math.PI) / 180

export type AutorotateState = { idleMs: number; selected: boolean; hidden: boolean; reducedMotion: boolean }

/** Turn only after AUTOROTATE_IDLE_MS without input, with nothing selected, the tab visible and motion allowed. */
export function shouldAutorotate(state: AutorotateState): boolean {
  return state.idleMs >= AUTOROTATE_IDLE_MS && !state.selected && !state.hidden && !state.reducedMotion
}
