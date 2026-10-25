import * as Slider from '@radix-ui/react-slider'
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

/** "Ukuran": one slider per Param; live while dragging, written to the URL on release. */
export function ParamSliders({ params, requested, resolved, onChange, onCommit }: ParamSlidersProps) {
  return (
    <div className="mt-4 space-y-5">
      {params.map((param) => {
        const value = requested[param.key]
        const resolvedValue = resolved[param.key]

        return (
          <div key={param.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-neutral-700">{param.label}</span>
              <span className="text-sm tabular-nums text-neutral-900">{`${value} mm`}</span>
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
              <Slider.Track className="relative h-1.5 grow rounded-full bg-neutral-300">
                <Slider.Range className="absolute h-full rounded-full bg-neutral-900" />
              </Slider.Track>
              <Slider.Thumb
                aria-label={param.label}
                className="block h-7 w-7 rounded-full border-2 border-neutral-900 bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              />
            </Slider.Root>
            <div className="flex justify-between text-xs tabular-nums text-neutral-500">
              <span>{`${param.min} mm`}</span>
              <span>{`${param.max} mm`}</span>
            </div>
            {resolvedValue < value && (
              <p className="mt-1 text-xs text-neutral-600">
                {`Disesuaikan ke ${resolvedValue} mm agar muat di kardusmu`}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
