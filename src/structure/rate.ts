// Load rating: the formulas of docs/LOAD-RATING.md → Formulas and Layers, over a Member list.
// Pure: imports nothing from React, three or the browser, like src/fit/fit.ts.

import { layerCount } from '../fit/fit'
import type { Localized } from '../i18n/locale'
import type { Check, CheckMode, Idea, Joint, LoadRating, Member, ParamValues, Part } from '~/ideas/types'
import { board, E_MPA, G, GAMMA, K_DUR, K_RH, K_SPLICE, K_STIFF, MAX_LAYERS, SAG_RATIO } from './board'

/** The check's mode in the page's copy: structure.md → task 3. */
export const MODE_LABELS: Localized<Record<CheckMode, string>> = {
  id: {
    bend: 'patah',
    sag: 'melendut',
    crush: 'remuk',
    buckle: 'tertekuk',
    bearing: 'remuk',
  },
  en: {
    bend: 'breaks',
    sag: 'sags',
    crush: 'is crushed',
    buckle: 'buckles',
    bearing: 'is crushed',
  },
}

/** A Member's layer count, or the Joint's `a` and `b` Parts' for `tabs`. */
type Layers = number | { a: number; b: number }

function count(layers: Layers): number {
  if (typeof layers !== 'number') throw new Error('A plate, rib or panel Member takes one layer count')
  return layers
}

function pair(layers: Layers): { a: number; b: number } {
  if (typeof layers === 'number') throw new Error('A tabs Member takes the a and b Parts layer counts')
  return layers
}

/** `D`, bending stiffness per mm width (N·mm). */
function stiffness(t: number, n: number): number {
  return (E_MPA * board(t).linerMm * t ** 2 * n * (n ** 2 + 2)) / 6
}

/** `M`, moment capacity per mm width (N). */
function moment(t: number, n: number): number {
  return (0.35 * board(t).ectNPerMm * t * (n ** 2 + 2)) / 3
}

/**
 * Every check of one Member, in the Member table's mode order. Forces are in N; a strength
 * mode takes `K_RH · K_DUR / GAMMA`, sag none, and a spliced Part's bend `K_SPLICE` too.
 */
function checks(member: Member, layers: Layers, t: number, spliced: boolean): { mode: CheckMode; kg: number }[] {
  const sheet = board(t)
  const strength = (K_RH * K_DUR) / GAMMA
  const kg = (forceN: number, factored: boolean) => (forceN * (factored ? strength : 1)) / G / member.share

  if (member.kind === 'plate') {
    const n = count(layers)
    const { span, width } = member
    return [
      { mode: 'bend', kg: kg(((8 * moment(t, n) * width) / span) * (spliced ? K_SPLICE : 1), true) },
      { mode: 'sag', kg: kg(((span / SAG_RATIO) * 384 * K_STIFF * stiffness(t, n) * width) / (5 * span ** 3), false) },
    ]
  }

  if (member.kind === 'rib') {
    const n = count(layers)
    const { height, span, load } = member
    const mr = (sheet.ectNPerMm * n * height ** 2) / 6
    const ei = (E_MPA * 2 * sheet.linerMm * n * height ** 3) / 12
    return [
      {
        mode: 'bend',
        kg: kg((load === 'uniform' ? (8 * mr) / span : (4 * mr) / span) * (spliced ? K_SPLICE : 1), true),
      },
      {
        mode: 'sag',
        kg: kg(
          load === 'uniform'
            ? (span / SAG_RATIO) * (384 / 5) * K_STIFF * ei / span ** 3
            : (span / SAG_RATIO) * 48 * K_STIFF * ei / span ** 3,
          false,
        ),
      },
    ]
  }

  if (member.kind === 'panel') {
    const n = count(layers)
    const { height, width } = member
    return [
      { mode: 'crush', kg: kg(n * sheet.ectNPerMm * width, true) },
      { mode: 'buckle', kg: kg((Math.PI ** 2 * stiffness(t, n) * width) / height ** 2, true) },
    ]
  }

  const { a, b } = pair(layers)
  const { count: tabs, bearing } = member
  return [
    {
      mode: 'bearing',
      kg: kg(
        bearing === 'flat'
          ? tabs * sheet.fctMPa * member.width * b * t
          : tabs * sheet.ectNPerMm * a * b * t,
        true,
      ),
    },
  ]
}

/** The smallest check of one Member at the given layers. */
export function capacityKg(member: Member, layers: Layers, t: number, spliced = false): number {
  return Math.min(...checks(member, layers, t, spliced).map((check) => check.kg))
}

/** Every check of every Member; layers from `parts` by id, `spliced` = Part ids the Fit split. */
export function rateMembers(
  members: Member[],
  parts: Part[],
  joints: Joint[],
  t: number,
  spliced: ReadonlySet<string> = new Set(),
): LoadRating {
  const part = (id: string): Part => {
    const found = parts.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`Unknown Part: ${id}`)
    return found
  }
  const joint = (id: string): Joint => {
    const found = joints.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`Unknown Joint: ${id}`)
    return found
  }

  const all: Check[] = []
  for (const member of members) {
    let layers: Layers
    if (member.kind === 'tabs') {
      const fixed = joint(member.joint)
      layers = { a: layerCount(part(fixed.a), t), b: layerCount(part(fixed.b), t) }
    } else {
      layers = layerCount(part(member.part), t)
    }
    const split = member.kind !== 'tabs' && spliced.has(member.part)
    for (const check of checks(member, layers, t, split)) all.push({ member, mode: check.mode, kg: check.kg })
  }

  let governing = all[0]
  for (const check of all) if (check.kg < governing.kg) governing = check
  return { kg: governing.kg, governing, checks: all }
}

/** One Idea's rating for the Visitor's Params and thickness; `spliced` = Part ids the Fit split. */
export function rate(
  idea: Idea,
  params: ParamValues,
  t: number,
  spliced: ReadonlySet<string> = new Set(),
): LoadRating {
  return rateMembers(idea.structure(params, t), idea.parts(params, t), idea.joints, t, spliced)
}

/** The fewest layers in `min…MAX_LAYERS` whose Member holds `targetKg`, else `MAX_LAYERS`. */
export function layersFor(targetKg: number, kgAt: (n: number) => number, min = 1): number {
  for (let n = min; n <= MAX_LAYERS; n++) if (kgAt(n) >= targetKg) return n
  return MAX_LAYERS
}
