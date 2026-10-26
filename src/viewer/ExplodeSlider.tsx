import * as Slider from '@radix-ui/react-slider'
import { Move3d } from 'lucide-react'

/** "Urai" scrub under the viewer: 0 % assembled, 100 % exploded. */
export default function ExplodeSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const percent = Math.round(value * 100)

  return (
    <div className="mt-3 flex items-center gap-3">
      {/* The slider's own `aria-label` carries the name for assistive tech. */}
      <span aria-hidden className="flex items-center gap-1 text-xs font-medium text-ink-soft">
        <Move3d size={16} className="text-brand-600" />
        Urai
      </span>
      <Slider.Root
        className="relative flex h-11 grow cursor-pointer touch-none items-center select-none"
        min={0}
        max={100}
        step={1}
        value={[percent]}
        onValueChange={([next]) => onChange(next / 100)}
      >
        <Slider.Track className="slider-track">
          <Slider.Range className="slider-range" />
        </Slider.Track>
        <Slider.Thumb aria-label="Urai" className="slider-thumb" />
      </Slider.Root>
      <span className="w-12 text-right text-xs tabular-nums text-ink-soft">{`${percent} %`}</span>
    </div>
  )
}
