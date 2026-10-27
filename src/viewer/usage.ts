import type { Item, Opening, Usage, Vec3 } from '~/ideas/types'

export const OPEN_LEG_MS = 400
export const PUT_GAP_MS = 250
export const PUT_MS = 500
export const DROP_MM = 300
export const HOLD_MS = 1200
export const THROW_GAP_MS = 150
export const THROW_MS = 600
export const THROW_SIDE_MM = 450
export const THROW_PEAK_MM = 250

export type ItemPose = { pos: Vec3; rot: Vec3; scale: number; visible: boolean }
export type UsagePose = { openings: Vec3[]; items: ItemPose[]; done: boolean }

type Timeline = { openEnd: number; holdStart: number; holdEnd: number; throwStart: number; closeStart: number; duration: number }

const ZERO: Vec3 = [0, 0, 0]

function timeline(usage: Usage): Timeline {
  const legs = usage.openings.reduce((max, opening) => Math.max(max, opening.path.length), 0)
  const count = usage.items.length
  const openEnd = legs * OPEN_LEG_MS
  const holdStart = openEnd + (count === 0 ? 0 : (count - 1) * PUT_GAP_MS + PUT_MS)
  const holdEnd = holdStart + HOLD_MS
  const closeStart = holdEnd + (count === 0 ? 0 : (count - 1) * THROW_GAP_MS + THROW_MS)
  return { openEnd, holdStart, holdEnd, throwStart: holdEnd, closeStart, duration: closeStart + openEnd }
}

/** Length of the whole scripted scene, in ms. */
export function usageDuration(usage: Usage): number {
  return timeline(usage).duration
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

function easeInOut(value: number): number {
  const x = clamp01(value)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function easeOut(value: number): number {
  const x = clamp01(value)
  return 1 - Math.pow(1 - x, 3)
}

function mix(from: Vec3, to: Vec3, progress: number): Vec3 {
  return [
    from[0] + (to[0] - from[0]) * progress,
    from[1] + (to[1] - from[1]) * progress,
    from[2] + (to[2] - from[2]) * progress,
  ]
}

function openingPose(opening: Opening, ms: number, time: Timeline, reducedMotion: boolean): Vec3 {
  const path = opening.path
  if (path.length === 0 || ms < 0) return [0, 0, 0]
  if (reducedMotion) return ms < time.closeStart ? (path[path.length - 1] ?? ZERO) : [0, 0, 0]

  const openEnd = path.length * OPEN_LEG_MS
  if (ms < openEnd) {
    const leg = Math.floor(ms / OPEN_LEG_MS)
    return mix(leg === 0 ? ZERO : path[leg - 1], path[leg], easeInOut((ms - leg * OPEN_LEG_MS) / OPEN_LEG_MS))
  }
  if (ms < time.closeStart) return path[path.length - 1] ?? ZERO

  const leg = Math.floor((ms - time.closeStart) / OPEN_LEG_MS)
  if (leg >= path.length) return [0, 0, 0]
  const from = path[path.length - 1 - leg]
  const to = leg === path.length - 1 ? ZERO : path[path.length - 2 - leg]
  return mix(from, to, easeInOut((ms - time.closeStart - leg * OPEN_LEG_MS) / OPEN_LEG_MS))
}

function restPose(item: Item): ItemPose {
  return { pos: item.at.pos, rot: item.at.rot, scale: 1, visible: true }
}

function hiddenPose(item: Item): ItemPose {
  return { pos: item.at.pos, rot: item.at.rot, scale: 0, visible: false }
}

function itemPose(item: Item, index: number, count: number, ms: number, time: Timeline, reducedMotion: boolean): ItemPose {
  // At the press itself nothing has moved yet, so even a Usage without an Opening starts at rest.
  if (ms <= 0) return hiddenPose(item)

  const putStart = time.openEnd + index * PUT_GAP_MS
  const throwStart = time.throwStart + (count - 1 - index) * THROW_GAP_MS

  if (reducedMotion) return ms >= putStart && ms < throwStart ? restPose(item) : hiddenPose(item)

  if (ms < putStart) return hiddenPose(item)
  if (ms < putStart + PUT_MS) {
    const drop = DROP_MM * (1 - easeOut((ms - putStart) / PUT_MS))
    return {
      pos: [item.at.pos[0], item.at.pos[1] + drop, item.at.pos[2]],
      rot: item.at.rot,
      scale: 1,
      visible: true,
    }
  }
  if (ms < throwStart) return restPose(item)

  const progress = clamp01((ms - throwStart) / THROW_MS)
  if (progress >= 1) return hiddenPose(item)

  const side = item.at.pos[0] < 0 ? -1 : 1
  return {
    pos: [
      item.at.pos[0] + side * THROW_SIDE_MM * progress,
      item.at.pos[1] + 4 * THROW_PEAK_MM * progress * (1 - progress),
      item.at.pos[2],
    ],
    rot: [item.at.rot[0], item.at.rot[1] + Math.PI * progress, item.at.rot[2]],
    scale: progress <= 0.7 ? 1 : 1 - (progress - 0.7) / 0.3,
    visible: true,
  }
}

/** Opening offsets and Item poses `ms` after the press. Before 0 and from the end the pose is the rest state. */
export function usagePose(usage: Usage, ms: number, reducedMotion: boolean): UsagePose {
  const time = timeline(usage)
  return {
    openings: usage.openings.map((opening) => openingPose(opening, ms, time, reducedMotion)),
    items: usage.items.map((item, index) => itemPose(item, index, usage.items.length, ms, time, reducedMotion)),
    done: ms >= time.duration,
  }
}
