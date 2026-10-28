import { describe, expect, it } from 'vitest'
import { rotate } from '~/viewer/layout'
import { catalog, defaultParams } from './index'
import type { Box, Idea, Item, ParamValues, Part, Opening, Vec3 } from './types'

const THICKNESS = 5
const TOLERANCE_MM = 1
const QUARTER_TURN = Math.PI / 2
const SAMPLE_MM = 5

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
  it('rests every Item on a Part top face or the Item below it, inside that face', () => {
    usage.items.forEach((item, index) => {
      const box = itemBox(item)
      const bottom = span(box, 1)[0]
      const supports = [...bodies, ...usage.items.slice(0, index).map(itemBox)].filter(
        (support) =>
          Math.abs(span(support, 1)[1] - bottom) <= TOLERANCE_MM &&
          within(span(box, 0), span(support, 0)) &&
          within(span(box, 2), span(support, 2)),
      )
      expect(supports.length, `${item.id} rests on a top face`).toBeGreaterThan(0)
    })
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

  it('takes every Item out along a clear path', () => {
    const solid = solids(parts, usage.openings)
    usage.items.forEach((item, index) => {
      const earlier = usage.items.slice(0, index).map(itemBox)
      let point: Vec3 = [0, 0, 0]
      for (const leg of item.path) {
        const steps = Math.max(1, Math.ceil(Math.hypot(leg[0], leg[1], leg[2]) / SAMPLE_MM))
        for (let step = 0; step <= steps; step++) {
          const here: Vec3 = [
            point[0] + (leg[0] * step) / steps,
            point[1] + (leg[1] * step) / steps,
            point[2] + (leg[2] * step) / steps,
          ]
          const box = offsetBy(itemBox(item), here)
          for (const other of solid) {
            expect(overlaps(box, other), `${item.id} clears a Part on its path`).toBe(false)
          }
          for (const other of earlier) {
            expect(overlaps(box, other), `${item.id} clears an earlier Item on its path`).toBe(false)
          }
        }
        point = [point[0] + leg[0], point[1] + leg[1], point[2] + leg[2]]
      }
    })
  })

  it('ends every path outside the model', () => {
    const solid = solids(parts, usage.openings)
    const low: Vec3 = [0, 1, 2].map((axis) => Math.min(...solid.map((box) => span(box, axis)[0]))) as Vec3
    const high: Vec3 = [0, 1, 2].map((axis) => Math.max(...solid.map((box) => span(box, axis)[1]))) as Vec3
    const model: Box = {
      at: [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2],
      size: [high[0] - low[0], high[1] - low[1], high[2] - low[2]],
    }

    for (const item of usage.items) {
      let last: Vec3 = [0, 0, 0]
      for (const leg of item.path) last = [last[0] + leg[0], last[1] + leg[1], last[2] + leg[2]]
      expect(overlaps(offsetBy(itemBox(item), last), model), `${item.id} ends outside`).toBe(false)
    }
  })

  it('has a path with at least one leg of finite values', () => {
    for (const item of usage.items) {
      expect(item.path.length).toBeGreaterThanOrEqual(1)
      for (const leg of item.path) for (const value of leg) expect(Number.isFinite(value), `${item.id} path`).toBe(true)
    }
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

describe('realistic content at the default Params', () => {
  const defaults = (slug: string) => {
    const idea = catalog.find((candidate) => candidate.slug === slug)
    if (!idea) throw new Error(`no Idea ${slug}`)
    return idea.usage(defaultParams(idea), THICKNESS)
  }

  it('fills every rak-buku shelf with at least 12 books, 1 mm apart', () => {
    const shelves = new Map<string, Item[]>()
    for (const item of defaults('rak-buku').items) {
      const [, shelf] = item.id.split('-')
      shelves.set(shelf, [...(shelves.get(shelf) ?? []), item])
    }

    expect(shelves.size).toBe(3)
    for (const [shelf, books] of shelves) {
      expect(books.length, `shelf ${shelf} is full`).toBeGreaterThanOrEqual(12)
      for (let index = 1; index < books.length; index++) {
        expect(span(itemBox(books[index]), 0)[0] - span(itemBox(books[index - 1]), 0)[1]).toBeCloseTo(1, 6)
      }
    }
  })

  it('stacks the meja-buku books with no gap', () => {
    const books = defaults('meja-buku').items.filter((item) => item.kind === 'book')
    expect(books).toHaveLength(4)
    for (let index = 1; index < books.length; index++) {
      expect(span(itemBox(books[index]), 1)[0]).toBeCloseTo(span(itemBox(books[index - 1]), 1)[1], 6)
    }
  })
})
