/** A real loading event, in the order the viewer reaches it. */
export type LoadStage = 'page' | 'hydrated' | 'code' | 'webgl' | 'frame'

/** How much of the viewer each stage accounts for: page shown, app hydrated, chunk, context, first frame. */
export const LOAD_PERCENT: Record<LoadStage, number> = { page: 0, hydrated: 10, code: 70, webgl: 85, frame: 100 }

const LOAD_ORDER: LoadStage[] = ['page', 'hydrated', 'code', 'webgl', 'frame']

/** The further of two stages, so a late event never moves the bar back. */
export function laterStage(a: LoadStage, b: LoadStage): LoadStage {
  return LOAD_ORDER.indexOf(a) >= LOAD_ORDER.indexOf(b) ? a : b
}
