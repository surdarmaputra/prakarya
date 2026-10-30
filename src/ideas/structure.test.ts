import { describe, expect, it } from 'vitest'
import { rate } from '~/structure/rate'
import { catalog, defaultParams } from './index'
import { kotakPerkakas } from './kotak-perkakas'
import { mejaBuku } from './meja-buku'
import type { Idea, ParamValues } from './types'

const THICKNESSES = [2, 5, 15]
const DEFAULT_THICKNESS = 5

function paramSets(idea: Idea): { name: string; values: ParamValues }[] {
  return [
    { name: 'defaults', values: defaultParams(idea) },
    { name: 'min', values: Object.fromEntries(idea.params.map((param) => [param.key, param.min])) },
    { name: 'max', values: Object.fromEntries(idea.params.map((param) => [param.key, param.max])) },
  ]
}

const cases = catalog.flatMap((idea) =>
  paramSets(idea).flatMap((params) =>
    THICKNESSES.map((t) => ({ label: `${idea.slug}, ${params.name} Params, ${t} mm`, idea, params, t })),
  ),
)

describe.each(cases)('the structure of $label', ({ idea, params, t }) => {
  const parts = idea.parts(params.values, t)
  const members = idea.structure(params.values, t)
  const partById = new Map(parts.map((part) => [part.id, part]))
  const jointById = new Map(idea.joints.map((joint) => [joint.id, joint]))

  it('names an existing Part or Joint on every Member', () => {
    for (const member of members) {
      if (member.kind === 'tabs') {
        const joint = jointById.get(member.joint)
        if (!joint) throw new Error(`Unknown Joint: ${member.joint}`)
        expect(joint.method).toBe('tab-slot')

        const part = partById.get(joint.a)
        if (!part) throw new Error(`Unknown Part: ${joint.a}`)
        const tabs = part.features.filter(
          (feature) => feature.kind === 'tab' && feature.joint === joint.id,
        ).length
        expect(tabs * part.placements.length).toBeGreaterThanOrEqual(member.count)
      } else {
        expect(partById.has(member.part), `Unknown Part: ${member.part}`).toBe(true)
      }
    }
  })

  it('gives every Member a share in (0, 1]', () => {
    for (const member of members) {
      expect(member.share).toBeGreaterThan(0)
      expect(member.share).toBeLessThanOrEqual(1)
    }
  })

  it('rates every check finite and above zero', () => {
    const rating = rate(idea, params.values, t)
    expect(rating.checks.length).toBeGreaterThan(0)
    for (const check of rating.checks) {
      expect(Number.isFinite(check.kg)).toBe(true)
      expect(check.kg).toBeGreaterThan(0)
    }
  })
})

describe.each(catalog)('$slug at the defaults', (idea) => {
  it('holds its target load on every cardboard thickness', () => {
    for (let t = 2; t <= 15; t++) {
      const rating = rate(idea, defaultParams(idea), t)
      expect(rating.kg, `rating at ${t} mm`).toBeGreaterThanOrEqual(idea.targetKg)
    }
  })
})

describe(`the weakest check at the defaults and ${DEFAULT_THICKNESS} mm`, () => {
  it('is the top bend on meja-buku', () => {
    const rating = rate(mejaBuku, defaultParams(mejaBuku), DEFAULT_THICKNESS)
    expect(rating.governing.member).toMatchObject({ kind: 'plate', part: 'top' })
    expect(rating.governing.mode).toBe('bend')
  })

  it('is the base-wall tab bearing on kotak-perkakas', () => {
    const rating = rate(kotakPerkakas, defaultParams(kotakPerkakas), DEFAULT_THICKNESS)
    expect(rating.governing.member).toMatchObject({ kind: 'tabs', joint: 'base-wall', bearing: 'flat' })
    expect(rating.governing.mode).toBe('bearing')
  })
})
