import * as Slider from '@radix-ui/react-slider'
import { viewerMessages } from '~/i18n/messages/viewer'
import { useLocale } from '~/i18n/useLocale'

/** The "Urai" popover body: 0 % assembled, 100 % exploded. The toolbar button carries the icon and the name. */
export default function ExplodeSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const m = viewerMessages[useLocale()]
  const percent = Math.round(value * 100)

  return (
    <div className="flex w-56 items-center gap-3">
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
        {/* The slider's own `aria-label` carries the name for assistive tech. */}
        <Slider.Thumb aria-label={m.explode} className="slider-thumb" />
      </Slider.Root>
      <span className="w-12 text-right text-xs tabular-nums text-ink-soft">{`${percent} %`}</span>
    </div>
  )
}
