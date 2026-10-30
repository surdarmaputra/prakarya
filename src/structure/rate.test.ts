import { describe, expect, it } from 'vitest'
import type { Joint, Member, Part, Vec3 } from '~/ideas/types'
import { board } from './board'
import { capacityKg, layersFor, rateMembers } from './rate'

const part = (id: string, size: Vec3): Part => ({ id, label: id, size, qty: 1, step: 1, placements: [], features: [] })

const joint = (id: string, a: string, b: string): Joint => ({ id, method: 'tab-slot', a, b, step: 3, text: '' })

const modes = (members: Member[], parts: Part[], joints: Joint[], t: number, spliced?: ReadonlySet<string>) =>
  Object.fromEntries(rateMembers(members, parts, joints, t, spliced).checks.map((check) => [check.mode, check.kg])) as Record<string, number>

const within1Pct = (actual: number, expected: number) => expect(Math.abs(actual - expected), `${actual} vs ${expected}`).toBeLessThanOrEqual(expected / 100)

describe('board', () => {
  it('maps thickness to its row', () => {
    expect(board(2)).toEqual({ thickness: 2, linerMm: 0.15, ectNPerMm: 3.5, fctMPa: 0.25 })
    expect(board(3)).toEqual({ thickness: 3, linerMm: 0.18, ectNPerMm: 4.5, fctMPa: 0.2 })
    expect(board(4)).toEqual({ thickness: 4, linerMm: 0.2, ectNPerMm: 5.5, fctMPa: 0.15 })
    expect(board(5)).toEqual({ thickness: 5, linerMm: 0.2, ectNPerMm: 5.5, fctMPa: 0.15 })
    expect(board(6)).toEqual({ thickness: 6, linerMm: 0.2, ectNPerMm: 7.5, fctMPa: 0.15 })
    expect(board(9)).toEqual({ thickness: 9, linerMm: 0.2, ectNPerMm: 7.5, fctMPa: 0.15 })
    expect(board(10)).toEqual({ thickness: 10, linerMm: 0.22, ectNPerMm: 10, fctMPa: 0.15 })
    expect(board(15)).toEqual({ thickness: 15, linerMm: 0.22, ectNPerMm: 10, fctMPa: 0.15 })
  })
})

describe('checks against the hand-computed values', () => {
  it('plate bend and sag at n 2, t 5', () => {
    const member: Member = { kind: 'plate', part: 'top', span: 556, width: 300, share: 1 }
    const values = modes([member], [part('top', [600, 10, 300])], [], 5)
    within1Pct(values.bend, 1.86)
    within1Pct(values.sag, 1.14)
  })

  it('rib bend and sag at n 2, t 2, uniform', () => {
    const member: Member = { kind: 'rib', part: 'apron', height: 80, span: 556, load: 'uniform', share: 1 }
    const values = modes([member], [part('apron', [556, 4, 80])], [], 2)
    within1Pct(values.bend, 2.41)
    within1Pct(values.sag, 9.72)
  })

  it('panel crush and buckle at n 2, t 2', () => {
    const member: Member = { kind: 'panel', part: 'side', height: 296, width: 300, share: 1 }
    const values = modes([member], [part('side', [4, 296, 300])], [], 2)
    within1Pct(values.buckle, 2.73)
    within1Pct(values.crush, 47.1)
  })

  it('flat tabs bearing at 4 × 40, t 2, nb 2', () => {
    const parts = [part('top', [600, 4, 300]), part('side', [4, 290, 300])]
    const member: Member = { kind: 'tabs', joint: 'top-side', bearing: 'flat', count: 4, width: 40, share: 1 }
    const values = modes([member], parts, [joint('top-side', 'top', 'side')], 2)
    within1Pct(values.bearing, 3.59)
  })

  it('edge tabs bearing at 2 tabs, t 5, na 2, nb 2', () => {
    const parts = [part('end', [600, 10, 80]), part('side', [10, 290, 300])]
    const member: Member = { kind: 'tabs', joint: 'end-side', bearing: 'edge', count: 2, share: 1 }
    const values = modes([member], parts, [joint('end-side', 'end', 'side')], 5)
    within1Pct(values.bearing, 4.93)
  })
})

describe('factors', () => {
  const rib: Member = { kind: 'rib', part: 'apron', height: 80, span: 556, load: 'uniform', share: 1 }
  const parts = [part('apron', [556, 4, 80])]

  it('halves bend only on a spliced Part', () => {
    const plain = modes([rib], parts, [], 2)
    const spliced = modes([rib], parts, [], 2, new Set(['apron']))
    within1Pct(spliced.bend, plain.bend / 2)
    expect(spliced.sag).toBe(plain.sag)
  })

  it('doubles a check at share 0.5', () => {
    const half: Member = { ...rib, share: 0.5 }
    expect(capacityKg(half, 2, 2)).toBeCloseTo(2 * capacityKg(rib, 2, 2))
  })
})

describe('rateMembers', () => {
  const parts = [part('top', [600, 10, 300]), part('side', [10, 290, 300])]
  const joints = [joint('top-side', 'top', 'side')]
  const members: Member[] = [
    { kind: 'plate', part: 'top', span: 556, width: 300, share: 1 },
    { kind: 'tabs', joint: 'top-side', bearing: 'flat', count: 4, width: 40, share: 0.5 },
    { kind: 'panel', part: 'side', height: 290, width: 300, share: 0.5 },
  ]

  it('returns every check in Member then mode order, with the smallest governing', () => {
    const rating = rateMembers(members, parts, joints, 5)
    expect(rating.checks.map((check) => check.mode)).toEqual(['bend', 'sag', 'bearing', 'crush', 'buckle'])
    expect(rating.governing).toBe(rating.checks[1])
    expect(rating.kg).toBe(rating.governing.kg)
    within1Pct(rating.kg, 1.14)
  })

  it('reads layers from the Part sizes', () => {
    const rating = rateMembers(members, parts, joints, 5)
    within1Pct(rating.checks[0].kg, 1.86)
    within1Pct(rating.checks[2].kg, 10.76)
  })

  it('throws on an unknown Part', () => {
    expect(() => rateMembers([{ kind: 'panel', part: 'ghost', height: 290, width: 300, share: 1 }], parts, joints, 5)).toThrow(/ghost/)
  })

  it('throws on an unknown Joint', () => {
    expect(() =>
      rateMembers([{ kind: 'tabs', joint: 'ghost', bearing: 'edge', count: 2, share: 1 }], parts, joints, 5),
    ).toThrow(/ghost/)
  })
})

describe('layersFor', () => {
  it('returns min when it already holds', () => {
    expect(layersFor(15, (n) => n * 10, 2)).toBe(2)
  })

  it('returns the first n that holds', () => {
    expect(layersFor(25, (n) => n * 10)).toBe(3)
  })

  it('returns MAX_LAYERS when none holds', () => {
    expect(layersFor(100, () => 1)).toBe(4)
  })
})
