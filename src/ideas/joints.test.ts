import { describe, expect, it } from 'vitest'
import { rotate } from '~/viewer/layout'
import { catalog, defaultParams } from './index'
import type { Box, Feature, Idea, ParamValues, Part, Vec3 } from './types'

const EPS = 1e-9
const THICKNESSES = [2, 5, 15]
const EDGE_CLEARANCE_MM = 10

function near(a: number, b: number): boolean {
  return Math.abs(a - b) <= EPS
}

function paramSets(idea: Idea): { name: string; values: ParamValues }[] {
  return [
    { name: 'defaults', values: defaultParams(idea) },
    { name: 'min', values: Object.fromEntries(idea.params.map((param) => [param.key, param.min])) },
    { name: 'max', values: Object.fromEntries(idea.params.map((param) => [param.key, param.max])) },
  ]
}

/** The axis of a Part's smallest size; the first such axis wins a tie. */
function thicknessAxis(size: Vec3): number {
  let axis = 0
  for (let candidate = 1; candidate < 3; candidate++) {
    if (size[candidate] < size[axis]) axis = candidate
  }
  return axis
}

function inPlaneAxes(axis: number): [number, number] {
  return [0, 1, 2].filter((candidate) => candidate !== axis) as [number, number]
}

/** A box's interval on one axis. */
function span(box: { at: Vec3; size: Vec3 }, axis: number): [number, number] {
  return [box.at[axis] - box.size[axis] / 2, box.at[axis] + box.size[axis] / 2]
}

function within(inner: [number, number], outer: [number, number]): boolean {
  return inner[0] >= outer[0] - EPS && inner[1] <= outer[1] + EPS
}

function bodySpan(part: Part, axis: number): [number, number] {
  return [-part.size[axis] / 2, part.size[axis] / 2]
}

/** A feature's box in assembled world space, for every placement of its Part. */
function worldBoxes(part: Part, kind: Feature['kind'], jointId: string): Box[] {
  return part.placements.flatMap(({ assembled }) =>
    part.features
      .filter((feature) => feature.kind === kind && feature.joint === jointId)
      .map((feature) => {
        const offset = rotate(feature.at, assembled.rot)
        return {
          at: [
            assembled.pos[0] + offset[0],
            assembled.pos[1] + offset[1],
            assembled.pos[2] + offset[2],
          ] as Vec3,
          size: feature.size,
        }
      }),
  )
}

function contains(outer: Box, inner: Box): boolean {
  return [0, 1, 2].every((axis) => within(span(inner, axis), span(outer, axis)))
}

const cases = catalog.flatMap((idea) =>
  paramSets(idea).flatMap((params) =>
    THICKNESSES.map((thickness) => ({
      idea,
      label: `${idea.slug} · ${params.name} · t ${thickness}`,
      parts: idea.parts(params.values, thickness),
      thickness,
    })),
  ),
)

describe.each(cases)('geometry rules on $label', ({ idea, parts }) => {
  it('gives every feature an integer size', () => {
    for (const part of parts) {
      for (const feature of part.features) {
        for (const value of feature.size) expect(Number.isInteger(value)).toBe(true)
      }
    }
  })

  it('spans every tab through the body and past one face', () => {
    for (const part of parts) {
      const axis = thicknessAxis(part.size)
      const [first, second] = inPlaneAxes(axis)

      for (const feature of part.features.filter((candidate) => candidate.kind === 'tab')) {
        expect(near(feature.size[axis], part.size[axis])).toBe(true)

        const outside = [first, second].filter((inPlane) => {
          const [low, high] = span(feature, inPlane)
          const [bodyLow, bodyHigh] = bodySpan(part, inPlane)
          return (near(low, bodyHigh) || near(high, bodyLow)) && within(span(feature, inPlane), [
            Math.min(low, bodyLow),
            Math.max(high, bodyHigh),
          ])
        })
        expect(outside).toHaveLength(1)

        const inside = [first, second].find((inPlane) => !outside.includes(inPlane))
        expect(inside).toBeDefined()
        expect(within(span(feature, inside as number), bodySpan(part, inside as number))).toBe(true)
      }
    }
  })

  it('keeps every slot inside the body, with cardboard around a closed slot', () => {
    for (const part of parts) {
      const axis = thicknessAxis(part.size)
      const inPlanes = inPlaneAxes(axis)

      for (const feature of part.features.filter((candidate) => candidate.kind === 'slot')) {
        expect(near(feature.size[axis], part.size[axis])).toBe(true)

        const clearances = inPlanes.map((inPlane) => {
          expect(within(span(feature, inPlane), bodySpan(part, inPlane))).toBe(true)
          const [bodyLow, bodyHigh] = bodySpan(part, inPlane)
          const [low, high] = span(feature, inPlane)
          return Math.min(low - bodyLow, bodyHigh - high)
        })

        if (clearances.every((clearance) => clearance > EPS)) {
          for (const clearance of clearances) expect(clearance).toBeGreaterThanOrEqual(EDGE_CLEARANCE_MM - EPS)
        }
      }
    }
  })

  it('names a Joint on every feature, with tabs on a and slots on b', () => {
    for (const part of parts) {
      for (const feature of part.features) {
        const joint = idea.joints.find((candidate) => candidate.id === feature.joint)
        expect(joint, `${part.id} feature ${feature.kind} names ${feature.joint}`).toBeDefined()
        expect(joint?.method).toBeDefined()
        expect(feature.kind === 'tab' ? joint?.a : joint?.b).toBe(part.id)
      }
    }
  })

  it('given a tab-slot Joint, mates every tab of a with a slot of b both ways', () => {
    for (const joint of idea.joints.filter((candidate) => candidate.method === 'tab-slot')) {
      const a = parts.find((part) => part.id === joint.a)
      const b = parts.find((part) => part.id === joint.b)
      expect(a, `Joint ${joint.id} has Part a`).toBeDefined()
      expect(b, `Joint ${joint.id} has Part b`).toBeDefined()

      const tabs = worldBoxes(a as Part, 'tab', joint.id)
      const slots = worldBoxes(b as Part, 'slot', joint.id)
      expect(tabs.length).toBeGreaterThan(0)
      expect(slots.length).toBeGreaterThan(0)

      for (const tab of tabs) {
        expect(slots.some((slot) => contains(slot, tab)), `Joint ${joint.id} tab at ${tab.at}`).toBe(true)
      }
      for (const slot of slots) {
        expect(tabs.some((tab) => contains(slot, tab)), `Joint ${joint.id} slot at ${slot.at}`).toBe(true)
      }
    }
  })

  it('gives every Joint the Step of its later Part', () => {
    for (const joint of idea.joints) {
      const a = parts.find((part) => part.id === joint.a)
      const b = parts.find((part) => part.id === joint.b)
      expect(a, `Joint ${joint.id} has Part a`).toBeDefined()
      expect(b, `Joint ${joint.id} has Part b`).toBeDefined()
      expect(joint.step).toBe(Math.max((a as Part).step, (b as Part).step))
    }
  })
})
