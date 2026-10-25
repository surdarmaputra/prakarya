/** The Step the visitor is viewing: `'all'` or a Step number. */
export type StepView = 'all' | number

/**
 * How a piece of `pieceStep` draws at `current`: `current` at full opacity,
 * `faded` when its Step is already built, `hidden` when its Step is not reached yet.
 */
export function stepVisibility(pieceStep: number, current: StepView): 'faded' | 'current' | 'hidden' {
  if (current === 'all') return 'current'
  if (pieceStep < current) return 'faded'
  if (pieceStep === current) return 'current'
  return 'hidden'
}
