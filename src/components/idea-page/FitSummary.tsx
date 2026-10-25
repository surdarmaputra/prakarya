import { fitSummary } from '~/fit/summary'
import type { Fit, FitStatus } from '~/fit/types'

const STATUS_CLASS: Record<FitStatus, string> = {
  fits: 'bg-emerald-100 text-emerald-900',
  'fits-with-joints': 'bg-amber-100 text-amber-900',
  'too-large': 'bg-red-100 text-red-900',
}

/** FitStatus badge plus the Joint count when the Fit needs seams. */
export function FitSummary({ fit }: { fit: Fit }) {
  const { statusLabel, jointCount } = fitSummary(fit)

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`rounded-full px-2 py-0.5 font-medium ${STATUS_CLASS[fit.status]}`}>
        {statusLabel}
      </span>
      {jointCount > 0 && <span className="text-neutral-600">{`${jointCount} sambungan`}</span>}
    </div>
  )
}
