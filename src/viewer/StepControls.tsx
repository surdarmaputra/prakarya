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
          className="min-h-11 min-w-11 rounded-md border border-neutral-300 bg-white font-medium text-neutral-900 disabled:opacity-40"
        >
          ‹
        </button>
        <span className="text-sm font-medium text-neutral-700">
          {value === 'all' ? 'Semua' : `Langkah ${value} dari ${steps.length}`}
        </span>
        <button
          type="button"
          aria-label="Langkah berikutnya"
          onClick={() => onChange(current + 1)}
          disabled={current >= steps.length}
          className="min-h-11 min-w-11 rounded-md border border-neutral-300 bg-white font-medium text-neutral-900 disabled:opacity-40"
        >
          ›
        </button>
      </div>
      {shown ? (
        <div className="mt-2 rounded-lg bg-neutral-100 px-3 py-2">
          <p className="font-semibold text-neutral-900">{shown.title}</p>
          <p className="mt-1 text-sm text-neutral-700">{shown.text}</p>
        </div>
      ) : null}
    </div>
  )
}
