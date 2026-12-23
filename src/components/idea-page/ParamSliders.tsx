import * as Slider from '@radix-ui/react-slider'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'
import type { Param, ParamValues } from '~/ideas/types'

type ParamSlidersProps = {
  /** The Idea's Params, one slider each, in `Idea.params` order. */
  params: Param[]
  /** Values the visitor asked for; the thumb follows these. */
  requested: ParamValues
  /** Values Fit resolved, which can sit below `requested`. */
  resolved: ParamValues
  onChange: (key: string, value: number) => void
  onCommit: (key: string, value: number) => void
}

/** "Size": one slider per Param; live while dragging, written to the URL on release. */
export function ParamSliders({ params, requested, resolved, onChange, onCommit }: ParamSlidersProps) {
  const m = ideaMessages[useLocale()]
  return (
    <div className="mt-4 space-y-5">
      {params.map((param) => {
        const value = requested[param.key]
        const resolvedValue = resolved[param.key]

        return (
          <div key={param.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-ink">{param.label}</span>
              <span className="text-sm font-semibold tabular-nums text-ink">{`${value} mm`}</span>
            </div>
            <Slider.Root
              className="relative flex h-11 w-full cursor-pointer touch-none items-center select-none"
              min={param.min}
              max={param.max}
              step={10}
              value={[value]}
              onValueChange={([next]) => onChange(param.key, next)}
              onValueCommit={([next]) => onCommit(param.key, next)}
            >
              <Slider.Track className="slider-track">
                <Slider.Range className="slider-range" />
              </Slider.Track>
              <Slider.Thumb
                aria-label={param.label}
                className="slider-thumb"
              />
            </Slider.Root>
            <div className="flex justify-between text-xs tabular-nums text-ink-soft">
              <span>{`${param.min} mm`}</span>
              <span>{`${param.max} mm`}</span>
            </div>
            {resolvedValue < value && (
              <p className="mt-1 text-xs text-ink-soft">
                {m.adjustedTo(resolvedValue)}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
