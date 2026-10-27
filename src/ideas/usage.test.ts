import { describe, expect, it } from 'vitest'
import { rotate } from '~/viewer/layout'
import { catalog, defaultParams } from './index'
import type { Box, Idea, Item, ParamValues, Part, Opening, Vec3 } from './types'

const THICKNESS = 5
const TOLERANCE_MM = 1
const QUARTER_TURN = Math.PI / 2

function paramSets(idea: Idea): { name: string; values: ParamValues }[] {
  return [
    { name: 'defaults', values: defaultParams(idea) },
    { name: 'min', values: Object.fromEntries(idea.params.map((param) => [param.key, param.min])) },
    { name: 'max', values: Object.fromEntries(idea.params.map((param) => [param.key, param.max])) },
  ]
}

/** A box centred at `at` with `size` turned by the placement rotation. */
function boxAt(at: Vec3, size: Vec3, rot: Vec3): Box {
  const turned = rotate(size, rot)
  return { at, size: [Math.abs(turned[0]), Math.abs(turned[1]), Math.abs(turned[2])] }
}

function span(box: Box, axis: number): [number, number] {
  return [box.at[axis] - box.size[axis] / 2, box.at[axis] + box.size[axis] / 2]
}

function within(inner: [number, number], outer: [number, number]): boolean {
  return inner[0] >= outer[0] - TOLERANCE_MM && inner[1] <= outer[1] + TOLERANCE_MM
}

/** Strict overlap on every axis, so touching faces are no overlap. */
function overlaps(a: Box, b: Box): boolean {
  return [0, 1, 2].every((axis) => {
    const [aLow, aHigh] = span(a, axis)
    const [bLow, bHigh] = span(b, axis)
    return Math.min(aHigh, bHigh) - Math.max(aLow, bLow) > TOLERANCE_MM
  })
}

function offsetBy(box: Box, offset: Vec3): Box {
  return { at: [box.at[0] + offset[0], box.at[1] + offset[1], box.at[2] + offset[2]], size: box.size }
}

/** Every solid box of the assembled model: Part bodies and tabs, with the Opening Parts at the end of their paths. */
function solids(parts: Part[], openings: Opening[]): Box[] {
  const moved = new Map<string, Vec3>()
  for (const opening of openings) {
    const last = opening.path[opening.path.length - 1] ?? [0, 0, 0]
    for (const id of opening.parts) moved.set(id, last)
  }

  return parts.flatMap((part) => {
    const offset = moved.get(part.id) ?? [0, 0, 0]
    return part.placements.flatMap(({ assembled }) => {
      const body = offsetBy(boxAt(assembled.pos, part.size, assembled.rot), offset)
      const tabs = part.features
        .filter((feature) => feature.kind === 'tab')
        .map((feature) => {
          const local = rotate(feature.at, assembled.rot)
          const at: Vec3 = [
            assembled.pos[0] + local[0],
            assembled.pos[1] + local[1],
            assembled.pos[2] + local[2],
          ]
          return offsetBy(boxAt(at, feature.size, assembled.rot), offset)
        })
      return [body, ...tabs]
    })
  })
}

function itemBox(item: Item): Box {
  return boxAt(item.at.pos, item.size, item.at.rot)
}

const cases = catalog.flatMap((idea) =>
  paramSets(idea).map((params) => {
    const parts = idea.parts(params.values, THICKNESS)
    const usage = idea.usage(params.values, THICKNESS)
    return {
      idea,
      label: `${idea.slug} · ${params.name}`,
      parts,
      usage,
      bodies: parts.flatMap((part) =>
        part.placements.map(({ assembled }) => boxAt(assembled.pos, part.size, assembled.rot)),
      ),
    }
  }),
)

describe.each(cases)('Usage rules on $label', ({ parts, usage, bodies }) => {
  it('rests every Item on a Part top face, inside its footprint', () => {
    for (const item of usage.items) {
      const box = itemBox(item)
      const bottom = span(box, 1)[0]
      const supports = bodies.filter(
        (body) =>
          Math.abs(span(body, 1)[1] - bottom) <= TOLERANCE_MM &&
          within(span(box, 0), span(body, 0)) &&
          within(span(box, 2), span(body, 2)),
      )
      expect(supports.length, `${item.id} rests on a Part top face`).toBeGreaterThan(0)
    }
  })

  it('names only existing Parts in an Opening, with a path', () => {
    const ids = new Set(parts.map((part) => part.id))
    for (const opening of usage.openings) {
      expect(opening.parts.length).toBeGreaterThan(0)
      expect(opening.path.length).toBeGreaterThan(0)
      for (const id of opening.parts) expect(ids.has(id), `Opening Part ${id} exists`).toBe(true)
    }
  })

  it('overlaps no Part body, tab box or other Item', () => {
    const solid = solids(parts, usage.openings)
    usage.items.forEach((item, index) => {
      const box = itemBox(item)
      for (const other of solid) expect(overlaps(box, other), `${item.id} clears a Part`).toBe(false)
      for (const neighbour of usage.items.slice(index + 1)) {
        expect(overlaps(box, itemBox(neighbour)), `${item.id} clears ${neighbour.id}`).toBe(false)
      }
    })
  })

  it('turns every Item by quarter turns only', () => {
    for (const item of usage.items) {
      for (const angle of item.at.rot) {
        expect(Math.abs(angle / QUARTER_TURN - Math.round(angle / QUARTER_TURN))).toBeLessThan(1e-9)
      }
    }
  })

  it('gives every Item an integer size of at least 1 mm and finite values', () => {
    for (const item of usage.items) {
      for (const value of item.size) {
        expect(Number.isInteger(value), `${item.id} size ${value}`).toBe(true)
        expect(value).toBeGreaterThanOrEqual(1)
      }
      for (const value of [...item.at.pos, ...item.at.rot]) expect(Number.isFinite(value)).toBe(true)
    }
  })
})
