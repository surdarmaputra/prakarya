import { describe, expect, it } from 'vitest'
import { catalog, defaultParams } from '~/ideas'
import type { Item, Usage, Vec3 } from '~/ideas/types'
import {
  HOLD_MS,
  ITEM_GAP_MS,
  ITEM_SPREAD_MS,
  MOVE_MS,
  OPEN_LEG_MS,
  itemGap,
  usageDuration,
  usagePose,
} from './usage'

const catalogue: { name: string; usage: Usage }[] = catalog.map((idea) => ({
  name: idea.slug,
  usage: idea.usage(defaultParams(idea), 5),
}))

function item(id: string, path: Vec3[]): Item {
  return { id, kind: 'book', size: [10, 20, 30], at: { pos: [0, 100, 0], rot: [0, 0, 0] }, color: 'brand', path }
}

const openLong: Usage = {
  openings: [{ parts: ['lid'], path: [[0, 20, 0], [0, 20, 40], [0, 0, 40]] }],
  items: [
    item('a', [[0, 50, 0]]),
    item('b', [[0, 50, 0]]),
    item('c', [[0, 0, 30]]),
    item('d', [[0, 0, 30]]),
  ],
}

const manyItems: Usage = {
  openings: [],
  items: Array.from({ length: 20 }, (_, index) => item(`item-${index + 1}`, [[0, 50, 0]])),
}

function phases(usage: Usage): { openEnd: number; gap: number; holdStart: number; holdEnd: number } {
  const legs = usage.openings.reduce((max, opening) => Math.max(max, opening.path.length), 0)
  const openEnd = legs * OPEN_LEG_MS
  const gap = itemGap(usage.items.length)
  const holdStart = openEnd + (usage.items.length === 0 ? 0 : (usage.items.length - 1) * gap + MOVE_MS)
  return { openEnd, gap, holdStart, holdEnd: holdStart + HOLD_MS }
}

function lastOffsets(usage: Usage): number[][] {
  return usage.openings.map((opening) => opening.path[opening.path.length - 1] ?? [0, 0, 0])
}

describe.each(catalogue)('usagePose on $name', ({ usage }) => {
  it('starts and ends at the rest state, with done only at the end', () => {
    const duration = usageDuration(usage)
    const start = usagePose(usage, 0, false)
    const before = usagePose(usage, -50, false)
    const end = usagePose(usage, duration, false)

    expect(start.openings).toEqual(usage.openings.map(() => [0, 0, 0]))
    expect(start.items).toEqual(before.items)
    expect(start.openings).toEqual(before.openings)
    expect(end.openings).toEqual(start.openings)
    expect(end.items).toEqual(start.items)
    for (const pose of [start, end]) for (const item of pose.items) expect(item.visible).toBe(false)

    expect(start.done).toBe(false)
    expect(usagePose(usage, duration - 1, false).done).toBe(false)
    expect(end.done).toBe(true)
  })

  it('holds every Item at its rest pose and every Opening at its last offset', () => {
    const hold = phases(usage)
    for (const ms of [hold.holdStart, hold.holdStart + HOLD_MS / 2, hold.holdEnd - 1]) {
      const pose = usagePose(usage, ms, false)
      pose.items.forEach((item, index) => {
        expect(item).toEqual({ pos: usage.items[index].at.pos, rot: usage.items[index].at.rot, scale: 1, visible: true })
      })
      expect(pose.openings).toEqual(lastOffsets(usage))
    }
  })

  it('jumps with reduced motion, so every pose is resting or hidden', () => {
    const duration = usageDuration(usage)
    const hold = phases(usage)
    const samples = [0, 1, 100, 250, 600, 1000, hold.holdStart + 10, hold.holdEnd + 100, duration - 700, duration - 1]

    for (const ms of samples) {
      const pose = usagePose(usage, ms, true)
      usage.openings.forEach((opening, index) => {
        expect([opening.path[opening.path.length - 1] ?? [0, 0, 0], [0, 0, 0]]).toContainEqual(pose.openings[index])
      })
      pose.items.forEach((item, index) => {
        expect([
          { pos: usage.items[index].at.pos, rot: usage.items[index].at.rot, scale: 1, visible: true },
          { pos: usage.items[index].at.pos, rot: usage.items[index].at.rot, scale: 0, visible: false },
        ]).toContainEqual(item)
      })
    }
  })

  it('takes every Item out as the exact reverse of its put-in', () => {
    const { openEnd, gap, holdEnd } = phases(usage)
    usage.items.forEach((_, index) => {
      const putStart = openEnd + index * gap
      const takeStart = holdEnd + (usage.items.length - 1 - index) * gap
      for (const x of [0, 1, 150, 350, MOVE_MS - 1]) {
        const put = usagePose(usage, putStart + MOVE_MS - x, false).items[index]
        const take = usagePose(usage, takeStart + x, false).items[index]
        expect(take.visible).toBe(put.visible)
        expect(take.scale).toBeCloseTo(put.scale, 6)
        for (let axis = 0; axis < 3; axis++) {
          expect(take.pos[axis]).toBeCloseTo(put.pos[axis], 6)
          expect(take.rot[axis]).toBeCloseTo(put.rot[axis], 6)
        }
      }
    })
  })
})

describe('usageDuration', () => {
  it('runs 6500 ms for a 3-leg Opening and 4 Items', () => {
    expect(itemGap(4)).toBe(ITEM_GAP_MS)
    expect(usageDuration(openLong)).toBe(6500)
  })

  it('spreads 20 Items over 2000 ms of putting in', () => {
    expect(itemGap(20)).toBeCloseTo(ITEM_SPREAD_MS / 19, 9)
    expect(phases(manyItems).holdStart).toBeCloseTo(2000, 6)
  })
})
