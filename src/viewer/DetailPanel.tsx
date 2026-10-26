import { Drawer } from 'vaul'
import { X } from 'lucide-react'
import type { FitPiece } from '~/fit/types'
import { formatSize } from '~/lib/format'
import { useMediaQuery } from '~/lib/useMediaQuery'
import { pieceIdOf, useSelection } from './selection'

/** The Fit joint overlap, mirrored from `fit.ts`'s `OVERLAP_MM` for the split note. */
const JOINT_OVERLAP_MM = 50

function Details({ piece }: { piece: FitPiece }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-ink-soft">Jumlah</dt>
        <dd className="font-medium text-ink">{piece.qty}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-ink-soft">Ukuran</dt>
        <dd className="font-medium tabular-nums text-ink">{formatSize(piece.size)} mm</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-ink-soft">Langkah</dt>
        <dd className="font-medium text-ink">{piece.step}</dd>
      </div>
      {piece.of > 1 ? (
        <p className="text-ink-soft">{`Disambung dengan tumpang ${JOINT_OVERLAP_MM} mm`}</p>
      ) : null}
    </dl>
  )
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Tutup detail bagian"
      className="btn btn-icon -mr-2 -mt-2 text-ink-soft hover:bg-kraft-50"
    >
      <X size={18} />
    </button>
  )
}

/**
 * Details of the piece behind the selected mesh: a floating panel on the right
 * from 768 px, a vaul bottom sheet below it. Renders nothing while nothing is
 * selected, so prerendered HTML stays unchanged.
 */
export function DetailPanel({ pieces }: { pieces: FitPiece[] }) {
  const { selectedKey, select } = useSelection()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const piece = selectedKey ? pieces.find((candidate) => candidate.id === pieceIdOf(selectedKey)) : undefined
  if (!piece) return null

  const close = () => select(null)
  const title = (
    <span className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-plum-100 px-2 py-0.5 font-semibold text-plum-700">{piece.label}</span>
      {piece.needsLargeSheet ? (
        <span className="rounded-full bg-sun-100 px-2 py-0.5 text-xs font-medium text-sun-800">perlu kardus besar</span>
      ) : null}
    </span>
  )

  if (isDesktop) {
    return (
      <aside
        aria-label="Detail bagian"
        className="absolute right-8 top-8 z-10 w-60 rounded-2xl border border-line border-t-[3px] border-t-plum-500 bg-card p-3 shadow-pop animate-slide-in-right"
      >
        <div className="flex items-start justify-between gap-2">
          {title}
          <CloseButton onClick={close} />
        </div>
        <div className="mt-2">
          <Details piece={piece} />
        </div>
      </aside>
    )
  }

  return (
    // Non-modal: no overlay and no focus trap, so the page (and "Bagikan") stays usable.
    <Drawer.Root open modal={false} onOpenChange={(next) => (next ? undefined : close())}>
      <Drawer.Portal>
        <Drawer.Content
          // Tapping "Bagikan" or a slider is not a reason to deselect the piece.
          onInteractOutside={(event) => event.preventDefault()}
          className="sheet"
        >
          <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-plum-500" />
          <div className="flex items-start justify-between gap-2">
            <Drawer.Title className="text-base">{title}</Drawer.Title>
            <CloseButton onClick={close} />
          </div>
          <Drawer.Description className="mt-1 text-sm text-ink-soft">
            Ukuran dan langkah pemasangan bagian ini.
          </Drawer.Description>
          <div className="mt-4">
            <Details piece={piece} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
