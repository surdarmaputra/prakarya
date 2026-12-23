import { ChevronLeft, ChevronRight } from 'lucide-react'
import { viewerMessages } from '~/i18n/messages/viewer'
import { useLocale } from '~/i18n/useLocale'
import { jointsOfStep } from '~/ideas/joints'
import type { Joint, Step } from '~/ideas/types'
import JointLine from './JointLine'
import type { StepView } from './steps'

type StepControlsProps = {
  steps: Step[]
  joints: Joint[]
  value: StepView
  onChange: (v: StepView) => void
  /** Playback takes over the model, so both step buttons are disabled. */
  disabled?: boolean
}

/** Step mode under the viewer: previous / next through "Semua" and Step 1…n. */
export default function StepControls({ steps, joints, value, onChange, disabled = false }: StepControlsProps) {
  const m = viewerMessages[useLocale()]
  const current = value === 'all' ? 0 : value
  const shown = value === 'all' ? undefined : steps.find((step) => step.n === value)
  const shownJoints = shown ? jointsOfStep(joints, shown.n) : []

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label={m.previousStep}
          onClick={() => onChange(current <= 1 ? 'all' : current - 1)}
          disabled={disabled || value === 'all'}
          className="btn btn-secondary btn-icon"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-medium text-ink">
          {value === 'all' ? m.allSteps : m.stepOf(value, steps.length)}
        </span>
        <button
          type="button"
          aria-label={m.nextStep}
          onClick={() => onChange(current + 1)}
          disabled={disabled || current >= steps.length}
          className="btn btn-secondary btn-icon"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      {shown ? (
        <div key={shown.n} className="mt-2 animate-fade-in rounded-lg border-l-4 border-leaf-500 bg-kraft-50 px-3 py-2">
          <p className="font-semibold text-ink">{shown.title}</p>
          <p className="mt-1 text-sm text-ink-soft">{shown.text}</p>
          {shownJoints.length > 0 ? (
            <div className="mt-2 space-y-2">
              {shownJoints.map((joint) => (
                <JointLine key={joint.id} joint={joint} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
