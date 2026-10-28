import type { Item, Opening, Usage, Vec3 } from '~/ideas/types'

export const OPEN_LEG_MS = 400
export const ITEM_GAP_MS = 250
export const ITEM_SPREAD_MS = 1300
export const MOVE_MS = 700
export const APPEAR_MS = 150
export const HOLD_MS = 1200

export type ItemPose = { pos: Vec3; rot: Vec3; scale: number; visible: boolean }
export type UsagePose = { openings: Vec3[]; items: ItemPose[]; done: boolean }

type Timeline = { openEnd: number; holdEnd: number; closeStart: number; duration: number }

const ZERO: Vec3 = [0, 0, 0]

/** Spacing between the starts of neighbouring Items, so the last one starts at most ITEM_SPREAD_MS after the first. */
export function itemGap(count: number): number {
  return count < 2 ? 0 : Math.min(ITEM_GAP_MS, ITEM_SPREAD_MS / (count - 1))
}

function timeline(usage: Usage): Timeline {
  const legs = usage.openings.reduce((max, opening) => Math.max(max, opening.path.length), 0)
  const count = usage.items.length
  const openEnd = legs * OPEN_LEG_MS
  // Putting in and taking out take the same time: one MOVE_MS each, spread by the gap.
  const phase = count === 0 ? 0 : (count - 1) * itemGap(count) + MOVE_MS
  const holdEnd = openEnd + phase + HOLD_MS
  return { openEnd, holdEnd, closeStart: holdEnd + phase, duration: holdEnd + phase + openEnd }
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

/**
 * The Item `elapsed` ms into its MOVE_MS travel between the end of its `path` and its rest
 * pose, easing in and out over the path's whole length. Taking out runs it backwards.
 */
function movingPose(item: Item, elapsed: number): ItemPose {
  const points: Vec3[] = [ZERO, ...item.path]
  const legs = points.slice(1).map((point, index) =>
    Math.hypot(
      point[0] - points[index][0],
      point[1] - points[index][1],
      point[2] - points[index][2],
    ),
  )
  const total = legs.reduce((sum, length) => sum + length, 0)
  let remaining = (1 - easeInOut(elapsed / MOVE_MS)) * total
  let offset: Vec3 = ZERO
  for (const [index, length] of legs.entries()) {
    if (remaining <= length || index === legs.length - 1) {
      offset = mix(points[index], points[index + 1], length === 0 ? 0 : clamp01(remaining / length))
      break
    }
    remaining -= length
  }

  return {
    pos: [item.at.pos[0] + offset[0], item.at.pos[1] + offset[1], item.at.pos[2] + offset[2]],
    rot: item.at.rot,
    scale: clamp01(elapsed / APPEAR_MS),
    visible: true,
  }
}

function itemPose(item: Item, index: number, count: number, ms: number, time: Timeline, reducedMotion: boolean): ItemPose {
  // At the press itself nothing has moved yet, so even a Usage without an Opening starts at rest.
  if (ms <= 0) return hiddenPose(item)

  const gap = itemGap(count)
  const putStart = time.openEnd + index * gap
  const takeStart = time.holdEnd + (count - 1 - index) * gap

  if (reducedMotion) return ms >= putStart && ms < takeStart ? restPose(item) : hiddenPose(item)

  if (ms < putStart) return hiddenPose(item)
  if (ms < putStart + MOVE_MS) return movingPose(item, ms - putStart)
  if (ms < takeStart) return restPose(item)

  const out = ms - takeStart
  return out < MOVE_MS ? movingPose(item, MOVE_MS - out) : hiddenPose(item)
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
