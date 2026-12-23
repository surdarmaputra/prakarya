import { CircleAlert, CircleCheck, Puzzle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { fitSummary } from '~/fit/summary'
import type { Fit, FitStatus } from '~/fit/types'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'

const STATUS_CLASS: Record<FitStatus, string> = {
  fits: 'bg-leaf-100 text-leaf-700',
  'fits-with-splices': 'bg-sun-100 text-sun-800',
  'too-large': 'bg-red-100 text-red-900',
}

const STATUS_ICON: Record<FitStatus, LucideIcon> = {
  fits: CircleCheck,
  'fits-with-splices': Puzzle,
  'too-large': CircleAlert,
}

/** FitStatus badge plus the Splice count when the Fit needs seams. */
export function FitSummary({ fit }: { fit: Fit }) {
  const locale = useLocale()
  const m = ideaMessages[locale]
  const { statusLabel, spliceCount } = fitSummary(fit, locale)
  const Icon = STATUS_ICON[fit.status]

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${STATUS_CLASS[fit.status]}`}>
        <Icon size={14} />
        {statusLabel}
      </span>
      {spliceCount > 0 && <span className="text-ink-soft">{m.spliceCount(spliceCount)}</span>}
    </div>
  )
}
