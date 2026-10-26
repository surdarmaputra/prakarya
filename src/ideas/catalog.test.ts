import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { rotate } from '~/viewer/layout'
import { catalog, defaultParams, PUBLISHED } from './index'
import type { Box, Feature, Idea, ParamValues, Part, Vec3 } from './types'

const EPS = 1e-9
const THICKNESSES = [2, 5, 15]
const MIN_EXPLODE_MM = 150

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

/** A box's interval on one axis. */
function span(box: { at: Vec3; size: Vec3 }, axis: number): [number, number] {
  return [box.at[axis] - box.size[axis] / 2, box.at[axis] + box.size[axis] / 2]
}

function within(inner: [number, number], outer: [number, number]): boolean {
  return inner[0] >= outer[0] - EPS && inner[1] <= outer[1] + EPS
}

function contains(outer: Box, inner: Box): boolean {
  return [0, 1, 2].every((axis) => within(span(inner, axis), span(outer, axis)))
}

/** Strict overlap on every axis; touching faces are allowed. */
function overlaps(a: Box, b: Box): boolean {
  return [0, 1, 2].every((axis) => {
    const [aLow, aHigh] = span(a, axis)
    const [bLow, bHigh] = span(b, axis)
    return Math.min(aHigh, bHigh) - Math.max(aLow, bLow) > EPS
  })
}

/** A Part-local box in assembled world space, one per placement. */
function placed(part: Part, at: Vec3, size: Vec3): Box[] {
  return part.placements.map(({ assembled }) => {
    const offset = rotate(at, assembled.rot)
    return {
      at: [
        assembled.pos[0] + offset[0],
        assembled.pos[1] + offset[1],
        assembled.pos[2] + offset[2],
      ] as Vec3,
      size,
    }
  })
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

describe('catalog', () => {
  it('lists every idea once and publishes only catalog slugs', () => {
    const slugs = catalog.map((idea) => idea.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(catalog.length).toBeGreaterThan(0)
    for (const slug of PUBLISHED) expect(slugs).toContain(slug)
  })

  describe.each(catalog)('$slug', (idea) => {
    it('gives every param integer bounds around its default', () => {
      for (const param of idea.params) {
        for (const value of [param.min, param.default, param.max]) expect(Number.isInteger(value)).toBe(true)
        expect(param.min).toBeLessThanOrEqual(param.default)
        expect(param.default).toBeLessThanOrEqual(param.max)
      }
    })

    it('numbers its steps in order, each with a Part and a text', () => {
      const numbers = idea.steps.map((step) => step.n)
      expect(idea.steps.length).toBeGreaterThanOrEqual(3)
      expect(numbers).toEqual(numbers.map((_, index) => index + 1))

      const parts = idea.parts(defaultParams(idea), DEFAULT_STOCK.thickness)
      for (const step of idea.steps) {
        expect(step.title.trim()).not.toBe('')
        expect(step.text.trim()).not.toBe('')
        expect(parts.some((part) => part.step === step.n)).toBe(true)
      }
      for (const part of parts) expect(numbers).toContain(part.step)
      for (const joint of idea.joints) expect(joint.text.trim()).not.toBe('')
    })
  })

  describe.each(cases)('invariants on $label', ({ idea, parts, thickness }) => {
    it('keeps every size a positive integer and one placement per unit', () => {
      for (const part of parts) {
        for (const value of part.size) {
          expect(Number.isInteger(value)).toBe(true)
          expect(value).toBeGreaterThan(0)
        }
        expect(part.placements).toHaveLength(part.qty)
      }
    })

    it('keeps the Part ids and their order as at the defaults', () => {
      const defaults = idea.parts(defaultParams(idea), thickness)
      expect(parts.map((part) => part.id)).toEqual(defaults.map((part) => part.id))
    })

    it('assembles the bodies without overlap, resting on the floor', () => {
      const bodies = parts.flatMap((part) => placed(part, [0, 0, 0], part.size))
      for (const [index, body] of bodies.entries()) {
        for (const other of bodies.slice(index + 1)) {
          expect(overlaps(body, other), `bodies at ${body.at} and ${other.at} overlap`).toBe(false)
        }
      }
      const lowest = Math.min(...bodies.map((body) => body.at[1] - body.size[1] / 2))
      expect(near(lowest, 0)).toBe(true)
    })

    it('lands every tab that crosses another body inside one of its slots', () => {
      for (const part of parts) {
        for (const feature of part.features.filter((candidate) => candidate.kind === 'tab')) {
          for (const tab of placed(part, feature.at, feature.size)) {
            for (const other of parts) {
              if (other === part) continue
              if (!placed(other, [0, 0, 0], other.size).some((body) => overlaps(tab, body))) continue

              const slots = other.features
                .filter((candidate) => candidate.kind === 'slot' && candidate.joint === feature.joint)
                .flatMap((candidate) => placed(other, candidate.at, candidate.size))
              expect(
                slots.some((candidate) => contains(candidate, tab)),
                `${idea.slug}: tab at ${tab.at} of ${part.id} misses a ${feature.joint} slot of ${other.id}`,
              ).toBe(true)
            }
          }
        }
      }
    })

    it('keeps every tab clear of every other tab', () => {
      const tabs = parts.flatMap((part) =>
        part.features
          .filter((feature) => feature.kind === 'tab')
          .flatMap((feature) => placed(part, feature.at, feature.size)),
      )
      for (const [index, tab] of tabs.entries()) {
        for (const other of tabs.slice(index + 1)) {
          expect(overlaps(tab, other), `tabs at ${tab.at} and ${other.at} overlap`).toBe(false)
        }
      }
    })
  })

  describe.each(catalog)('$slug at its defaults', (idea) => {
    it('explodes every non-base piece at least 150 mm and stays above the floor', () => {
      const parts = idea.parts(defaultParams(idea), DEFAULT_STOCK.thickness)
      for (const part of parts) {
        for (const { assembled, exploded } of part.placements) {
          const distance = Math.hypot(
            exploded.pos[0] - assembled.pos[0],
            exploded.pos[1] - assembled.pos[1],
            exploded.pos[2] - assembled.pos[2],
          )
          if (part.id === 'base') expect(near(distance, 0)).toBe(true)
          else expect(distance).toBeGreaterThanOrEqual(MIN_EXPLODE_MM)

          expect(exploded.pos[1] - part.size[1] / 2).toBeGreaterThanOrEqual(-EPS)
        }
      }
    })

    it('fits the default kardus', () => {
      expect(fit(idea, defaultParams(idea), DEFAULT_STOCK).status).toBe('fits')
    })
  })
})
