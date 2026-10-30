// Board properties and constants from docs/LOAD-RATING.md → Board. Units: mm, N, MPa, kg.

export type Board = { thickness: number; linerMm: number; ectNPerMm: number; fctMPa: number }

/** Liner modulus in the cross direction (MPa), the weaker one. */
export const E_MPA = 3000
/** Strength left at 80–85 % room humidity. */
export const K_RH = 0.6
/** Strength left under a load kept for months (creep). */
export const K_DUR = 0.55
/** Safety factor for hand cutting, home gluing and reused board. */
export const GAMMA = 1.5
/** Stiffness left after humidity and creep, for sag only. */
export const K_STIFF = 0.5
/** Sag limit: span / 100. */
export const SAG_RATIO = 100
/** Bending strength left in a Part the Fit split. */
export const K_SPLICE = 0.5
/** Gluing time and warping; beyond 4 layers, change the design. */
export const MAX_LAYERS = 4
/** N → kg. */
export const G = 9.81

/** A conservative household board, looked up from the Stock thickness `t` in mm. */
export function board(t: number): Board {
  if (t <= 2) return { thickness: t, linerMm: 0.15, ectNPerMm: 3.5, fctMPa: 0.25 }
  if (t === 3) return { thickness: t, linerMm: 0.18, ectNPerMm: 4.5, fctMPa: 0.2 }
  if (t <= 5) return { thickness: t, linerMm: 0.2, ectNPerMm: 5.5, fctMPa: 0.15 }
  if (t <= 9) return { thickness: t, linerMm: 0.2, ectNPerMm: 7.5, fctMPa: 0.15 }
  return { thickness: t, linerMm: 0.22, ectNPerMm: 10, fctMPa: 0.15 }
}
