import { Drawer } from 'vaul'
import { X } from 'lucide-react'
import { cutNotes } from '~/fit/cutNotes'
import { SPLICE_OVERLAP_MM } from '~/fit/fit'
import type { FitPiece } from '~/fit/types'
import { JOINT_METHOD_LABELS } from '~/ideas/joints'
import type { Joint } from '~/ideas/types'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'
import { formatSize } from '~/lib/format'
import { useMediaQuery } from '~/lib/useMediaQuery'
import { pieceIdOf, useSelection } from './selection'

function Details({ piece, pieces, joints }: { piece: FitPiece; pieces: FitPiece[]; joints: Joint[] }) {
  const locale = useLocale()
  const m = ideaMessages[locale]
  const notes = cutNotes(piece, locale)
  const pieceJoints = joints.filter((joint) => joint.a === piece.partId || joint.b === piece.partId)

  return (
    <div className="space-y-2 text-sm">
      <dl className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink-soft">{m.quantity}</dt>
          <dd className="font-medium text-ink">{piece.qty}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink-soft">{m.size}</dt>
          <dd className="font-medium tabular-nums text-ink">{formatSize(piece.cutSize)} mm</dd>
        </div>
        {piece.layers > 1 ? (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-soft">{m.layer}</dt>
            <dd className="font-medium text-ink">{m.layers(piece.layers)}</dd>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink-soft">{m.step}</dt>
          <dd className="font-medium text-ink">{piece.step}</dd>
        </div>
      </dl>
      {piece.of > 1 ? (
        <p className="text-ink-soft">{m.joinedWithOverlap(SPLICE_OVERLAP_MM)}</p>
      ) : null}
      {notes.length > 0 ? (
        <ul className="space-y-0.5 text-xs text-ink-soft">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
      {pieceJoints.length > 0 ? (
        <div>
          <p className="text-ink-soft">{m.joints}</p>
          <ul className="mt-0.5 space-y-0.5">
            {pieceJoints.map((joint) => {
              const otherId = joint.a === piece.partId ? joint.b : joint.a
              const otherLabel = pieces.find((candidate) => candidate.partId === otherId)?.label ?? otherId
              return (
                <li key={joint.id}>
                  {m.jointLine(JOINT_METHOD_LABELS[locale][joint.method], otherLabel, joint.step)}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function CloseButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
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
export function DetailPanel({ pieces, joints }: { pieces: FitPiece[]; joints: Joint[] }) {
  const locale = useLocale()
  const m = ideaMessages[locale]
  const { selectedKey, select } = useSelection()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const piece = selectedKey ? pieces.find((candidate) => candidate.id === pieceIdOf(selectedKey)) : undefined
  if (!piece) return null

  const close = () => select(null)
  const title = (
    <span className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-plum-100 px-2 py-0.5 font-semibold text-plum-700">{piece.label}</span>
      {piece.needsLargeSheet ? (
        <span className="rounded-full bg-sun-100 px-2 py-0.5 text-xs font-medium text-sun-800">
          {m.needsLargeCardboard}
        </span>
      ) : null}
    </span>
  )

  if (isDesktop) {
    return (
      <aside
        aria-label={m.partDetails}
        className="absolute right-8 top-8 z-10 w-60 rounded-2xl border border-line border-t-[3px] border-t-plum-500 bg-card p-3 shadow-pop animate-slide-in-right"
      >
        <div className="flex items-start justify-between gap-2">
          {title}
          <CloseButton onClick={close} label={m.closePartDetails} />
        </div>
        <div className="mt-2">
          <Details piece={piece} pieces={pieces} joints={joints} />
        </div>
      </aside>
    )
  }

  return (
    // Non-modal: no overlay and no focus trap, so the page (and "Share") stays usable.
    <Drawer.Root open modal={false} onOpenChange={(next) => (next ? undefined : close())}>
      <Drawer.Portal>
        <Drawer.Content
          // Tapping "Share" or a slider is not a reason to deselect the piece.
          onInteractOutside={(event) => event.preventDefault()}
          className="sheet"
        >
          <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-plum-500" />
          <div className="flex items-start justify-between gap-2">
            <Drawer.Title className="text-base">{title}</Drawer.Title>
            <CloseButton onClick={close} label={m.closePartDetails} />
          </div>
          <Drawer.Description className="mt-1 text-sm text-ink-soft">
            {m.partDetailsDescription}
          </Drawer.Description>
          <div className="mt-4">
            <Details piece={piece} pieces={pieces} joints={joints} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
