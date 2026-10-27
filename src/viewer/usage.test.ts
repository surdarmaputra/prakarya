import { describe, expect, it } from 'vitest'
import { defaultParams } from '~/ideas/index'
import { kotakDokumen } from '~/ideas/kotak-dokumen'
import { mejaBuku } from '~/ideas/meja-buku'
import type { Usage } from '~/ideas/types'
import { HOLD_MS, OPEN_LEG_MS, PUT_GAP_MS, PUT_MS, usageDuration, usagePose } from './usage'

const catalogue: { name: string; usage: Usage }[] = [
  { name: 'kotak-dokumen', usage: kotakDokumen.usage(defaultParams(kotakDokumen), 5) },
  { name: 'meja-buku', usage: mejaBuku.usage(defaultParams(mejaBuku), 5) },
]

function holdWindow(usage: Usage): { start: number; end: number } {
  const legs = usage.openings.reduce((max, opening) => Math.max(max, opening.path.length), 0)
  const start = legs * OPEN_LEG_MS + (usage.items.length === 0 ? 0 : (usage.items.length - 1) * PUT_GAP_MS + PUT_MS)
  return { start, end: start + HOLD_MS }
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
    const hold = holdWindow(usage)
    for (const ms of [hold.start, hold.start + HOLD_MS / 2, hold.end - 1]) {
      const pose = usagePose(usage, ms, false)
      pose.items.forEach((item, index) => {
        expect(item).toEqual({ pos: usage.items[index].at.pos, rot: usage.items[index].at.rot, scale: 1, visible: true })
      })
      expect(pose.openings).toEqual(lastOffsets(usage))
    }
  })

  it('jumps with reduced motion, so every pose is resting or hidden', () => {
    const duration = usageDuration(usage)
    const hold = holdWindow(usage)
    const samples = [0, 1, 100, 250, 600, 1000, hold.start + 10, hold.end + 100, duration - 700, duration - 1]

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
})

describe('usageDuration', () => {
  it('runs 5500 ms for kotak-dokumen defaults', () => {
    expect(usageDuration(kotakDokumen.usage(defaultParams(kotakDokumen), 5))).toBe(5500)
  })
})
