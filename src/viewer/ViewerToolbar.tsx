import * as Popover from '@radix-ui/react-popover'
import { LocateFixed, Move3d, ZoomIn, ZoomOut } from 'lucide-react'
import { Tooltip } from '~/components/ui/Tooltip'
import ExplodeSlider from './ExplodeSlider'

const BUTTON = 'btn btn-secondary btn-icon'

/** The 3D controls that float inside the canvas frame: Urai, zoom out/in, reset. */
export default function ViewerToolbar({
  explode,
  onExplodeChange,
  onZoom,
  onReset,
}: {
  explode: number
  onExplodeChange: (v: number) => void
  onZoom: (direction: 'in' | 'out') => void
  onReset: () => void
}) {
  return (
    <div
      role="toolbar"
      aria-label="Kontrol 3D"
      className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-card p-1 shadow-pop"
    >
      <Popover.Root>
        <Tooltip label="Urai">
          <Popover.Trigger asChild>
            <button type="button" aria-label="Urai" className={`${BUTTON} relative`}>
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

      <span aria-hidden className="mx-0.5 h-6 w-px bg-line" />

      <Tooltip label="Perbesar">
        <button type="button" aria-label="Perbesar" className={BUTTON} onClick={() => onZoom('in')}>
          <ZoomIn size={18} />
        </button>
      </Tooltip>
      <Tooltip label="Perkecil">
        <button type="button" aria-label="Perkecil" className={BUTTON} onClick={() => onZoom('out')}>
          <ZoomOut size={18} />
        </button>
      </Tooltip>
      <Tooltip label="Atur ulang tampilan">
        <button type="button" aria-label="Atur ulang tampilan" className={BUTTON} onClick={onReset}>
          <LocateFixed size={18} />
        </button>
      </Tooltip>
    </div>
  )
}
