import type { Localized, Locale } from '../i18n/locale'
import { ideaMessages } from '../i18n/messages/idea'
import type { Feature } from '~/ideas/types'
import type { FitPiece } from './types'

/** Edge words per Part-local axis: x−, x+, y−, y+, z−, z+. */
const EDGE_WORDS: Localized<[string, string][]> = {
  id: [
    ['kiri', 'kanan'],
    ['bawah', 'atas'],
    ['belakang', 'depan'],
  ],
  en: [
    ['left', 'right'],
    ['bottom', 'top'],
    ['back', 'front'],
  ],
}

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
function gapOf(piece: FitPiece, feature: Feature, axis: number, locale: Locale): Gap {
  const half = piece.size[axis] / 2
  const fromLow = Math.round(feature.at[axis] - feature.size[axis] / 2 + half)
  const fromHigh = Math.round(half - feature.at[axis] - feature.size[axis] / 2)
  const words = new Set<string>()
  if (fromHigh < fromLow) {
    words.add(EDGE_WORDS[locale][axis][1])
    return { axis, mm: fromHigh, words }
  }
  words.add(EDGE_WORDS[locale][axis][0])
  return { axis, mm: Math.min(fromLow, fromHigh), words }
}

function inPlaneAxes(piece: FitPiece): number[] {
  const thicknessAxis = [...AXES].sort((a, b) => piece.size[a] - piece.size[b] || a - b)[0]
  return AXES.filter((axis) => axis !== thicknessAxis)
}

/** Edge words of a group on one axis, in the locale's canonical order per axis. */
function edgeWords(axis: number, words: Set<string>, locale: Locale): string {
  return EDGE_WORDS[locale][axis].filter((word) => words.has(word)).join('/')
}

function tabLine(group: NoteGroup, locale: Locale): string {
  const [gap] = group.gaps
  const along = group.size[gap.axis]
  const out = group.size[group.edgeAxis]
  const edge = edgeWords(group.edgeAxis, group.edgeWords, locale)
  return ideaMessages[locale].cutTab(
    group.count,
    along,
    out,
    edge,
    gap.mm,
    edgeWords(gap.axis, gap.words, locale),
  )
}

function slotLine(group: NoteGroup, locale: Locale): string {
  const [first, second] = group.gaps
  const a = group.size[first.axis]
  const b = group.size[second.axis]
  const notch = first.mm === 0 ? first : second.mm === 0 ? second : undefined
  const m = ideaMessages[locale]

  if (notch) {
    const other = notch === first ? second : first
    const notchEdge = edgeWords(notch.axis, notch.words, locale)
    const otherEdge = edgeWords(other.axis, other.words, locale)
    return other.mm === 0
      ? m.cutNotchBetweenEdges(group.count, a, b, notchEdge, otherEdge)
      : m.cutNotchOnEdge(group.count, a, b, notchEdge, other.mm, otherEdge)
  }

  return m.cutSlot(
    group.count,
    a,
    b,
    first.mm,
    edgeWords(first.axis, first.words, locale),
    second.mm,
    edgeWords(second.axis, second.words, locale),
  )
}

/**
 * What to cut on one piece: tabs first, then slots, one line per group of features
 * with the same kind, size and edge distances. Distances are against the piece's
 * body; edges follow its Part-local axes.
 */
export function cutNotes(piece: FitPiece, locale: Locale): string[] {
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
        gaps: [gapOf(piece, feature, along, locale)],
      }
      group.edgeWords.add(
        feature.at[edgeAxis] >= 0 ? EDGE_WORDS[locale][edgeAxis][1] : EDGE_WORDS[locale][edgeAxis][0],
      )
    } else {
      group = {
        kind: 'slot',
        size: feature.size,
        count: 0,
        edgeAxis: -1,
        edgeWords: new Set(),
        gaps: inPlane.map((axis) => gapOf(piece, feature, axis, locale)),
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
  return [...tabs.map((group) => tabLine(group, locale)), ...slots.map((group) => slotLine(group, locale))]
}
