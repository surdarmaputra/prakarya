import { Box } from 'lucide-react'
import { viewerMessages } from '~/i18n/messages/viewer'
import { useLocale } from '~/i18n/useLocale'
import { LOAD_PERCENT } from './loading'
import type { LoadStage } from './loading'

/**
 * The viewer's canvas box: a full-width block under the header on a phone, the column's
 * flex child from 768 px. `relative` lets the overlay and the toolbar sit inside it. The
 * loading screen wears the same frame, so nothing jumps when it goes.
 */
export const CANVAS_FRAME =
  'relative h-[45svh] overflow-hidden canvas-ground md:m-4 md:mb-0 md:h-auto md:min-h-0 md:flex-1 md:rounded-xl'

/** What fills the viewer area until the model's first frame is drawn. */
export function ViewerLoading({ stage }: { stage: LoadStage }) {
  const percent = LOAD_PERCENT[stage]
  const m = viewerMessages[useLocale()]

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <Box size={40} className="animate-float text-kraft-500" />
      <p className="text-sm font-medium text-ink">{m.loading}</p>
      <div
        role="progressbar"
        aria-label={m.loading}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 w-40 overflow-hidden rounded-full bg-kraft-100"
      >
        <div
          className="h-full origin-left bg-brand-500 transition-transform duration-300 ease-soft"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>
      <p className="text-xs tabular-nums text-ink-soft">{`${percent} %`}</p>
    </div>
  )
}
