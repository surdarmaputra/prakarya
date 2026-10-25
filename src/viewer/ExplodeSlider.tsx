import * as Slider from '@radix-ui/react-slider'

/** "Urai" scrub under the viewer: 0 % assembled, 100 % exploded. */
export default function ExplodeSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const percent = Math.round(value * 100)

  return (
    <div className="mt-3 flex items-center gap-3">
      {/* The slider's own `aria-label` carries the name for assistive tech. */}
      <span aria-hidden className="text-xs font-medium text-neutral-600">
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
        <Slider.Track className="relative h-1.5 grow rounded-full bg-neutral-300">
          <Slider.Range className="absolute h-full rounded-full bg-neutral-900" />
        </Slider.Track>
        <Slider.Thumb
          aria-label="Urai"
          className="block h-7 w-7 rounded-full border-2 border-neutral-900 bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        />
      </Slider.Root>
      <span className="w-12 text-right text-xs tabular-nums text-neutral-600">{`${percent} %`}</span>
    </div>
  )
}
