import * as Popover from '@radix-ui/react-popover'
import { LocateFixed, Move3d, Play, Square, ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'
import { Tooltip } from '~/components/ui/Tooltip'
import { viewerMessages } from '~/i18n/messages/viewer'
import { useLocale } from '~/i18n/useLocale'
import ExplodeSlider from './ExplodeSlider'

const BUTTON = 'btn btn-secondary btn-icon rounded-xl'

/** The 3D controls that float inside the canvas frame: Simulasi, Urai, zoom out/in, reset. */
export default function ViewerToolbar({
  explode,
  onExplodeChange,
  onZoom,
  onReset,
  playing,
  onPlay,
  onStop,
}: {
  explode: number
  onExplodeChange: (v: number) => void
  onZoom: (direction: 'in' | 'out') => void
  onReset: () => void
  playing: boolean
  onPlay: () => void
  onStop: () => void
}) {
  const m = viewerMessages[useLocale()]
  // The explode popover is the toolbar's only open state; playback closes it.
  const [uraiOpen, setUraiOpen] = useState(false)
  const playLabel = playing ? m.stopSimulation : m.simulate

  return (
    <div
      role="toolbar"
      aria-label={m.controls}
      className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-line bg-card p-1.5 shadow-pop"
    >
      <Tooltip label={playLabel}>
        <button
          type="button"
          aria-label={playLabel}
          className={BUTTON}
          onClick={playing ? onStop : onPlay}
        >
          {playing ? <Square size={18} /> : <Play size={18} />}
        </button>
      </Tooltip>

      <Popover.Root open={uraiOpen && !playing} onOpenChange={setUraiOpen}>
        <Tooltip label={m.explode}>
          <Popover.Trigger asChild>
            <button type="button" aria-label={m.explode} className={`${BUTTON} relative`} disabled={playing}>
              <Move3d size={18} />
              {explode > 0 ? (
                <span aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand-500" />
              ) : null}
            </button>
          </Popover.Trigger>
        </Tooltip>
        <Popover.Portal>
          <Popover.Content
            side="top"
            sideOffset={10}
            collisionPadding={8}
            className="z-50 origin-[var(--radix-popover-content-transform-origin)] rounded-2xl border border-line bg-card p-3 shadow-pop data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out"
          >
            <ExplodeSlider value={explode} onChange={onExplodeChange} />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <span aria-hidden className="mx-0.5 h-8 w-px bg-line" />

      <Tooltip label={m.zoomIn}>
        <button type="button" aria-label={m.zoomIn} className={BUTTON} onClick={() => onZoom('in')}>
          <ZoomIn size={18} />
        </button>
      </Tooltip>
      <Tooltip label={m.zoomOut}>
        <button type="button" aria-label={m.zoomOut} className={BUTTON} onClick={() => onZoom('out')}>
          <ZoomOut size={18} />
        </button>
      </Tooltip>
      <Tooltip label={m.resetView}>
        <button type="button" aria-label={m.resetView} className={BUTTON} onClick={onReset}>
          <LocateFixed size={18} />
        </button>
      </Tooltip>
    </div>
  )
}
