import type { Feature } from '~/ideas/types'
import type { FitPiece } from './types'

/** Edge words per Part-local axis: x−, x+, y−, y+, z−, z+. */
const EDGE_WORDS: [string, string][] = [
  ['kiri', 'kanan'],
  ['bawah', 'atas'],
  ['belakang', 'depan'],
]

const AXES = [0, 1, 2] as const

/** A feature's rounded distance to the nearer body edge on one in-plane axis. */
type Gap = { axis: number; mm: number; words: Set<string> }

type NoteGroup = {
  kind: Feature['kind']
  size: [number, number, number]
  count: number
  edgeAxis: number
  edgeWords: Set<string>
  gaps: Gap[]
}

/** The axis a tab protrudes on: the in-plane axis with the largest overshoot past the body. */
function tabEdgeAxis(piece: FitPiece, feature: Feature, inPlane: number[]): number {
  let best = inPlane[0]
  let bestOverhang = -Infinity
  for (const axis of inPlane) {
    const overhang = Math.abs(feature.at[axis]) + feature.size[axis] / 2 - piece.size[axis] / 2
    if (overhang > bestOverhang) {
      best = axis
      bestOverhang = overhang
    }
  }
  return best
}

/** Distance to the nearer body edge on `axis`; a tie takes the axis's first word. */
function gapOf(piece: FitPiece, feature: Feature, axis: number): Gap {
  const half = piece.size[axis] / 2
  const fromLow = Math.round(feature.at[axis] - feature.size[axis] / 2 + half)
  const fromHigh = Math.round(half - feature.at[axis] - feature.size[axis] / 2)
  const words = new Set<string>()
  if (fromHigh < fromLow) {
    words.add(EDGE_WORDS[axis][1])
    return { axis, mm: fromHigh, words }
  }
  words.add(EDGE_WORDS[axis][0])
  return { axis, mm: Math.min(fromLow, fromHigh), words }
}

function inPlaneAxes(piece: FitPiece): number[] {
  const thicknessAxis = [...AXES].sort((a, b) => piece.size[a] - piece.size[b] || a - b)[0]
  return AXES.filter((axis) => axis !== thicknessAxis)
}

/** Edge words of a group on one axis, in the canonical order kiri/kanan, bawah/atas, belakang/depan. */
function edgeWords(axis: number, words: Set<string>): string {
  return EDGE_WORDS[axis].filter((word) => words.has(word)).join('/')
}

function tabLine(group: NoteGroup): string {
  const [gap] = group.gaps
  const along = group.size[gap.axis]
  const out = group.size[group.edgeAxis]
  const edge = edgeWords(group.edgeAxis, group.edgeWords)
  return `${group.count} lidah ${along} × ${out} mm di tepi ${edge}, ${gap.mm} mm dari tepi ${edgeWords(gap.axis, gap.words)}`
}

function slotLine(group: NoteGroup): string {
  const [first, second] = group.gaps
  const a = group.size[first.axis]
  const b = group.size[second.axis]
  const notch = first.mm === 0 ? first : second.mm === 0 ? second : undefined

  if (notch) {
    const other = notch === first ? second : first
    const rest =
      other.mm === 0
        ? ` dan tepi ${edgeWords(other.axis, other.words)}`
        : `, ${other.mm} mm dari tepi ${edgeWords(other.axis, other.words)}`
    return `${group.count} takik ${a} × ${b} mm di tepi ${edgeWords(notch.axis, notch.words)}${rest}`
  }

  return `${group.count} celah ${a} × ${b} mm, ${first.mm} mm dari tepi ${edgeWords(first.axis, first.words)} dan ${second.mm} mm dari tepi ${edgeWords(second.axis, second.words)}`
}

/**
 * What to cut on one piece: tabs first, then slots, one line per group of features
 * with the same kind, size and edge distances. Distances are against the piece's
 * body; edges follow its Part-local axes.
 */
export function cutNotes(piece: FitPiece): string[] {
  const inPlane = inPlaneAxes(piece)
  const groups = new Map<string, NoteGroup>()

  for (const feature of piece.features) {
    let group: NoteGroup
    if (feature.kind === 'tab') {
      const edgeAxis = tabEdgeAxis(piece, feature, inPlane)
      const along = inPlane.find((axis) => axis !== edgeAxis) ?? inPlane[0]
      group = {
        kind: 'tab',
        size: feature.size,
        count: 0,
        edgeAxis,
        edgeWords: new Set(),
        gaps: [gapOf(piece, feature, along)],
      }
      group.edgeWords.add(feature.at[edgeAxis] >= 0 ? EDGE_WORDS[edgeAxis][1] : EDGE_WORDS[edgeAxis][0])
    } else {
      group = {
        kind: 'slot',
        size: feature.size,
        count: 0,
        edgeAxis: -1,
        edgeWords: new Set(),
        gaps: inPlane.map((axis) => gapOf(piece, feature, axis)),
      }
    }

    const gaps = group.gaps.map((gap) => `${gap.axis}:${gap.mm}`).join(',')
    const key = `${group.kind}|${group.size.join('x')}|${group.edgeAxis}|${gaps}`
    const existing = groups.get(key)
    if (existing) {
      existing.count += 1
      for (const word of group.edgeWords) existing.edgeWords.add(word)
      existing.gaps.forEach((gap, i) => {
        for (const word of group.gaps[i].words) gap.words.add(word)
      })
    } else {
      group.count = 1
      groups.set(key, group)
    }
  }

  const tabs = [...groups.values()].filter((group) => group.kind === 'tab')
  const slots = [...groups.values()].filter((group) => group.kind === 'slot')
  return [...tabs.map(tabLine), ...slots.map(slotLine)]
}
