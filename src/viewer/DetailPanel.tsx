import { Drawer } from 'vaul'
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
        <dt className="text-neutral-500">Jumlah</dt>
        <dd className="font-medium text-neutral-900">{piece.qty}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-neutral-500">Ukuran</dt>
        <dd className="font-medium tabular-nums text-neutral-900">{formatSize(piece.size)} mm</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-neutral-500">Langkah</dt>
        <dd className="font-medium text-neutral-900">{piece.step}</dd>
      </div>
      {piece.of > 1 ? (
        <p className="text-neutral-600">{`Disambung dengan tumpang ${JOINT_OVERLAP_MM} mm`}</p>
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
      className="-mr-1 -mt-1 rounded-md px-1.5 text-lg leading-6 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
    >
      ×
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
      <span className="font-semibold text-neutral-900">{piece.label}</span>
      {piece.needsLargeSheet ? (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">perlu kardus besar</span>
      ) : null}
    </span>
  )

  if (isDesktop) {
    return (
      <aside
        aria-label="Detail bagian"
        className="absolute right-3 top-3 z-10 w-56 rounded-xl border border-neutral-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm"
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
          className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white p-4 pb-8"
        >
          <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300" />
          <div className="flex items-start justify-between gap-2">
            <Drawer.Title className="text-base">{title}</Drawer.Title>
            <CloseButton onClick={close} />
          </div>
          <Drawer.Description className="mt-1 text-sm text-neutral-600">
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
