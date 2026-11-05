export type Vec3 = [number, number, number]
export type Transform = { pos: Vec3; rot: Vec3 } // pos = piece centre in mm, rot in radians
export type Placement = { assembled: Transform; exploded: Transform }
export type Box = { at: Vec3; size: Vec3 } // at = box centre relative to the Part's body centre, Part-local mm
export type Feature = Box & { kind: 'tab' | 'slot'; joint: string }
export type JointMethod = 'tab-slot' | 'slot-lock' | 'glue' | 'tie'
export type Joint = { id: string; method: JointMethod; a: string; b: string; step: number; text: string }
export type ParamValues = Record<string, number>
export type Param = { key: string; label: string; min: number; max: number; default: number }
export type Part = { id: string; label: string; size: Vec3; qty: number; step: number; placements: Placement[]; features: Feature[] } // placements.length === qty
export type Step = { n: number; title: string; text: string }
export type ItemColor = 'brand' | 'leaf' | 'sun' | 'plum' | 'ink' | 'kraft'
export type ItemKind =
  | 'book'
  | 'mug'
  | 'folder'
  | 'snack-bag'
  | 'cookie'
  | 'screwdriver'
  | 'tape-measure'
  | 'pliers'
  | 'shirt'
export type Item = { id: string; kind: ItemKind; size: Vec3; at: Transform; color: ItemColor; path: Vec3[] } // size = bounding box in the kind's own frame (usage.md → Entities), mm; path = mm offsets from rest, played forward to take it out
export type Opening = { parts: string[]; path: Vec3[] } // mm offsets from closed, one leg per entry
export type Usage = { openings: Opening[]; items: Item[] }
export type Member =
  | { kind: 'plate'; part: string; span: number; width: number; share: number }
  | { kind: 'rib'; part: string; height: number; span: number; load: 'uniform' | 'point'; share: number }
  | { kind: 'panel'; part: string; height: number; width: number; share: number }
  | { kind: 'tabs'; joint: string; bearing: 'flat'; count: number; width: number; share: number }
  | { kind: 'tabs'; joint: string; bearing: 'edge'; count: number; share: number }
export type CheckMode = 'bend' | 'sag' | 'crush' | 'buckle' | 'bearing'
export type Check = { member: Member; mode: CheckMode; kg: number }
export type LoadRating = { kg: number; governing: Check; checks: Check[] }
export type Idea = { slug: string; name: string; pitch: string; targetKg: number; loadCase: string; params: Param[]; parts: (p: ParamValues, t: number) => Part[]; structure: (p: ParamValues, t: number) => Member[]; joints: Joint[]; steps: Step[]; usage: (p: ParamValues, t: number) => Usage }
