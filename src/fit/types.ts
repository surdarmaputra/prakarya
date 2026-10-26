import type { Feature, ParamValues, Placement, Vec3 } from '~/ideas/types'
export type Sheet = [number, number]
export type Stock = { minSheet: Sheet; maxSheet: Sheet; thickness: number }
export type FitStatus = 'fits' | 'fits-with-splices' | 'too-large'
export type FitPiece = { id: string; partId: string; label: string; size: Vec3; cutSize: Vec3; features: Feature[]; layers: number; qty: number; step: number; placements: Placement[]; offset: Vec3; index: number; of: number; needsLargeSheet: boolean } // size = clipped body, cutSize = body + tabs, features relative to the piece's body centre; offset = piece centre relative to its Part centre, Part-local mm
export type Splice = { id: string; partId: string; a: string; b: string; overlapMm: number }
export type Fit = { params: ParamValues; pieces: FitPiece[]; splices: Splice[]; status: FitStatus }
