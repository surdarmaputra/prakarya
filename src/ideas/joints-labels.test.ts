import { describe, expect, it } from 'vitest'
import {
  JOINT_METHOD_LABELS,
  JOINT_TERMS,
  jointMethodsOf,
  jointsOfStep,
} from './joints'
import type { JointTermKey } from './joints'
import type { Joint } from './types'

function joint(overrides: Partial<Joint>): Joint {
  return { id: 'j', method: 'tab-slot', a: 'side', b: 'top', step: 1, text: '', ...overrides }
}

describe('JOINT_METHOD_LABELS', () => {
  it('names every Joint method in the guide copy', () => {
    expect(JOINT_METHOD_LABELS.id).toEqual({
      'tab-slot': 'Lidah dan celah',
      'slot-lock': 'Celah silang',
      glue: 'Lem',
      tie: 'Ikat',
    })
  })

  it('names every Joint method in English', () => {
    expect(JOINT_METHOD_LABELS.en).toEqual({
      'tab-slot': 'Tab and slot',
      'slot-lock': 'Cross slot',
      glue: 'Glue',
      tie: 'Tie',
    })
  })
})

describe('JOINT_TERMS', () => {
  const keys: JointTermKey[] = ['tab-slot', 'slot-lock', 'glue', 'tie', 'layers', 'splice']

  for (const locale of ['id', 'en'] as const) {
    it(`gives every ${locale} term its own picture under /joints`, () => {
      expect(Object.keys(JOINT_TERMS[locale]).sort()).toEqual([...keys].sort())
      for (const key of keys) {
        expect(JOINT_TERMS[locale][key].picture).toBe(`/joints/${key}.svg`)
        expect(JOINT_TERMS[locale][key].label).not.toBe('')
      }
    })

    it(`keeps the four ${locale} Joint method labels in step with the method table`, () => {
      for (const [method, label] of Object.entries(JOINT_METHOD_LABELS[locale])) {
        expect(JOINT_TERMS[locale][method as keyof typeof JOINT_METHOD_LABELS.id].label).toBe(label)
      }
    })

    it(`states the overlap only in the ${locale} splice term`, () => {
      const overlap = locale === 'en' ? 'overlapped by 50 mm' : 'ditumpuk 50 mm'
      expect(JOINT_TERMS[locale].splice.definition(50)).toContain(overlap)
      for (const key of ['tab-slot', 'slot-lock', 'glue', 'tie', 'layers'] as const) {
        expect(JOINT_TERMS[locale][key].definition(50)).toBe(JOINT_TERMS[locale][key].definition(0))
        expect(JOINT_TERMS[locale][key].definition(50)).not.toContain(overlap)
      }
    })
  }

  it('uses the exact Indonesian and English labels and definitions', () => {
    expect(JOINT_TERMS.id.splice.definition(50)).toBe(
      'Bagian yang lebih besar dari kardusmu dipotong, lalu ujung potongannya ditumpuk 50 mm dan direkatkan.',
    )
    expect(JOINT_TERMS.en.splice.label).toBe('Overlap splice')
    expect(JOINT_TERMS.en.layers.label).toBe('Layers')
    expect(
      keys.map((key) => [key, JOINT_TERMS.en[key].label, JOINT_TERMS.en[key].definition(50)]),
    ).toEqual([
      [
        'tab-slot',
        'Tab and slot',
        'A tab on the edge of one part goes into a slot in the other and holds it without glue.',
      ],
      [
        'slot-lock',
        'Cross slot',
        'Both parts are notched to the middle, then slid together crosswise until they lock.',
      ],
      [
        'glue',
        'Glue',
        'The surfaces that meet are glued together. Used when a cardboard lock is not enough.',
      ],
      ['tie', 'Tie', 'String goes through holes in both parts and is tied.'],
      [
        'layers',
        'Layers',
        'Several sheets of cardboard are glued flat together to make the part thicker and stronger.',
      ],
      [
        'splice',
        'Overlap splice',
        'A part larger than your cardboard is cut up, then the ends are overlapped by 50 mm and glued.',
      ],
    ])
  })
})

describe('jointsOfStep', () => {
  it('keeps only the Step’s Joints, in Idea order', () => {
    const joints = [
      joint({ id: 'late', step: 3 }),
      joint({ id: 'early', step: 2 }),
      joint({ id: 'also-late', step: 3 }),
    ]
    expect(jointsOfStep(joints, 3).map((j) => j.id)).toEqual(['late', 'also-late'])
    expect(jointsOfStep(joints, 1)).toEqual([])
  })
})

describe('jointMethodsOf', () => {
  it('lists unique methods in first-use order', () => {
    const joints = [
      joint({ id: 'a', method: 'glue' }),
      joint({ id: 'b', method: 'tab-slot' }),
      joint({ id: 'c', method: 'glue' }),
      joint({ id: 'd', method: 'tie' }),
    ]
    expect(jointMethodsOf(joints)).toEqual(['glue', 'tab-slot', 'tie'])
    expect(jointMethodsOf([])).toEqual([])
  })
})
