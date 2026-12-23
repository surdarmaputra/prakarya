// The page's "Cara menghitung" copy, pure so the ordering and marking are testable.

import type { Locale } from '~/i18n/locale'
import type { Check, Joint, LoadRating, Part } from '~/ideas/types'
import { formatKg } from '~/lib/format'
import { MODE_LABELS } from '~/structure/rate'

function partLabel(parts: Part[], id: string): string {
  const found = parts.find((part) => part.id === id)
  if (!found) throw new Error(`Unknown Part: ${id}`)
  return found.label
}

function joint(joints: Joint[], id: string): Joint {
  const found = joints.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Unknown Joint: ${id}`)
  return found
}

/** `<subject>: <mode> pada <kg>`; a `tabs` subject names both Parts the Joint ties. */
function checkLine(check: Check, parts: Part[], joints: Joint[], locale: Locale): string {
  let subject: string
  if (check.member.kind === 'tabs') {
    const fixed = joint(joints, check.member.joint)
    subject = `Lidah ${partLabel(parts, fixed.a)} ke ${partLabel(parts, fixed.b)}`
  } else {
    subject = partLabel(parts, check.member.part)
  }
  return `${subject}: ${MODE_LABELS[check.mode]} pada ${formatKg(check.kg, locale)}`
}

/** One line per check, weakest first; the limiting check ends with ` (penentu)`. */
export function checkLines(rating: LoadRating, parts: Part[], joints: Joint[], locale: Locale): string[] {
  return [...rating.checks]
    .sort((a, b) => a.kg - b.kg)
    .map((check, index) => `${checkLine(check, parts, joints, locale)}${index === 0 ? ' (penentu)' : ''}`)
}

/** The below-target sentence, or null when the rating holds the Idea's target. */
export function belowTargetLine(kg: number, targetKg: number): string | null {
  if (kg >= targetKg) return null
  return `Di bawah target ${targetKg} kg untuk ukuran dan tebal kardus ini. Pakai kardus lebih tebal atau kecilkan ukurannya.`
}
