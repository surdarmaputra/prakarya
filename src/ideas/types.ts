export type Vec3 = [number, number, number]
export type Transform = { pos: Vec3; rot: Vec3 } // pos = piece centre in mm, rot in radians
export type Placement = { assembled: Transform; exploded: Transform }
export type ParamValues = Record<string, number>
export type Param = { key: string; label: string; min: number; max: number; default: number }
export type Part = { id: string; label: string; size: Vec3; qty: number; step: number; placements: Placement[] } // placements.length === qty
export type Step = { n: number; title: string; text: string }
export type Idea = { slug: string; name: string; pitch: string; loadRatingKg: number; params: Param[]; parts: (p: ParamValues, t: number) => Part[]; steps: Step[] }
