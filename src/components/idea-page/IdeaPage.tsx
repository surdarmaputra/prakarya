import { useMemo } from 'react'
import { fit } from '~/fit/fit'
import type { FitPiece } from '~/fit/types'
import { defaultParams } from '~/ideas'
import type { Idea } from '~/ideas/types'
import { useStock } from '~/stock/store'
import { LazyViewer } from '~/viewer/LazyViewer'
import { FitSummary } from './FitSummary'
import { PartsTable } from './PartsTable'
import type { PartsRow } from './PartsTable'

function toRow(piece: FitPiece): PartsRow {
  return {
    id: piece.id,
    label: piece.of > 1 ? `${piece.label} ${piece.index + 1}/${piece.of}` : piece.label,
    qty: piece.qty,
    size: piece.size,
    needsLargeSheet: piece.needsLargeSheet,
  }
}

/** Page body for one Idea; the route only supplies the data and (from P1-06) the head. */
export function IdeaPage({ idea }: { idea: Idea }) {
  const stock = useStock((state) => state.stock)
  const f = useMemo(() => fit(idea, defaultParams(idea), stock), [idea, stock])

  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{idea.name}</h1>
      <p className="mt-3 text-neutral-700">{idea.pitch}</p>
      <p className="mt-4 text-sm text-neutral-500">{`Beban maksimal: ${idea.loadRatingKg} kg`}</p>
      <div className="mt-6">
        <LazyViewer pieces={f.pieces} />
      </div>
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-neutral-900">Daftar bagian</h2>
          <FitSummary fit={f} />
        </div>
        <div className="mt-3">
          <PartsTable rows={f.pieces.map(toRow)} />
        </div>
      </section>
    </main>
  )
}
