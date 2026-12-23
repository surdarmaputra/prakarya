import { JOINT_TERMS } from '~/ideas/joints'
import type { Joint } from '~/ideas/types'
import { useLocale } from '~/i18n/useLocale'

/** One Joint under a Step: its method picture, the method name and how to make it. */
export default function JointLine({ joint }: { joint: Joint }) {
  const locale = useLocale()
  const term = JOINT_TERMS[locale][joint.method]

  return (
    <div className="flex items-start gap-3">
      <img
        src={term.picture}
        alt={term.label}
        width={96}
        height={60}
        loading="lazy"
        className="shrink-0 rounded-md border border-line bg-card"
      />
      <p className="text-sm text-ink-soft">
        <strong className="font-semibold text-ink">{term.label}</strong> {joint.text}
      </p>
    </div>
  )
}
