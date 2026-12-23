// The page's "How it's calculated" copy, pure so the ordering and marking are testable.

import type { Locale } from '~/i18n/locale'
import { ideaMessages } from '~/i18n/messages/idea'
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

/** `<subject>: <mode> at <kg>`; a `tabs` subject names both Parts the Joint ties. */
function checkLine(check: Check, parts: Part[], joints: Joint[], locale: Locale): string {
  const m = ideaMessages[locale]
  let subject: string
  if (check.member.kind === 'tabs') {
    const fixed = joint(joints, check.member.joint)
    subject = m.tabsFrom(partLabel(parts, fixed.a), partLabel(parts, fixed.b))
  } else {
    subject = partLabel(parts, check.member.part)
  }
  return m.check(subject, MODE_LABELS[locale][check.mode], formatKg(check.kg, locale))
}

/** One line per check, weakest first; the limiting check ends with the locale's marker. */
export function checkLines(rating: LoadRating, parts: Part[], joints: Joint[], locale: Locale): string[] {
  const m = ideaMessages[locale]
  return [...rating.checks]
    .sort((a, b) => a.kg - b.kg)
    .map((check, index) => `${checkLine(check, parts, joints, locale)}${index === 0 ? m.limitingSuffix : ''}`)
}

/** The below-target sentence, or null when the rating holds the Idea's target. */
export function belowTargetLine(kg: number, targetKg: number, locale: Locale): string | null {
  if (kg >= targetKg) return null
  return ideaMessages[locale].belowTarget(targetKg)
}
