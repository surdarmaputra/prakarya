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
    expect(JOINT_METHOD_LABELS).toEqual({
      'tab-slot': 'Lidah dan celah',
      'slot-lock': 'Celah silang',
      glue: 'Lem',
      tie: 'Ikat',
    })
  })
})

describe('JOINT_TERMS', () => {
  const keys: JointTermKey[] = ['tab-slot', 'slot-lock', 'glue', 'tie', 'layers', 'splice']

  it('gives every term its own picture under /joints', () => {
    expect(Object.keys(JOINT_TERMS).sort()).toEqual([...keys].sort())
    for (const key of keys) {
      expect(JOINT_TERMS[key].picture).toBe(`/joints/${key}.svg`)
      expect(JOINT_TERMS[key].label).not.toBe('')
    }
  })

  it('keeps the four Joint method labels in step with the method table', () => {
    for (const [method, label] of Object.entries(JOINT_METHOD_LABELS)) {
      expect(JOINT_TERMS[method as keyof typeof JOINT_METHOD_LABELS].label).toBe(label)
    }
  })

  it('states the overlap only in the splice term', () => {
    expect(JOINT_TERMS.splice.definition(50)).toBe(
      'Bagian yang lebih besar dari kardusmu dipotong, lalu ujung potongannya ditumpuk 50 mm dan direkatkan.',
    )
    for (const key of ['tab-slot', 'slot-lock', 'glue', 'tie', 'layers'] as const) {
      expect(JOINT_TERMS[key].definition(50)).toBe(JOINT_TERMS[key].definition(0))
      expect(JOINT_TERMS[key].definition(50)).not.toContain('mm dan direkatkan')
    }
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
