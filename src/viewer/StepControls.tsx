import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Step } from '~/ideas/types'
import type { StepView } from './steps'

type StepControlsProps = { steps: Step[]; value: StepView; onChange: (v: StepView) => void }

/** Step mode under the viewer: previous / next through "Semua" and Step 1…n. */
export default function StepControls({ steps, value, onChange }: StepControlsProps) {
  const current = value === 'all' ? 0 : value
  const shown = value === 'all' ? undefined : steps.find((step) => step.n === value)

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Langkah sebelumnya"
          onClick={() => onChange(current <= 1 ? 'all' : current - 1)}
          disabled={value === 'all'}
          className="btn btn-secondary btn-icon"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-medium text-ink">
          {value === 'all' ? 'Semua' : `Langkah ${value} dari ${steps.length}`}
        </span>
        <button
          type="button"
          aria-label="Langkah berikutnya"
          onClick={() => onChange(current + 1)}
          disabled={current >= steps.length}
          className="btn btn-secondary btn-icon"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      {shown ? (
        <div key={shown.n} className="mt-2 animate-fade-in rounded-lg border-l-4 border-leaf-500 bg-kraft-50 px-3 py-2">
          <p className="font-semibold text-ink">{shown.title}</p>
          <p className="mt-1 text-sm text-ink-soft">{shown.text}</p>
        </div>
      ) : null}
    </div>
  )
}
