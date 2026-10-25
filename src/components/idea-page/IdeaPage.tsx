import { useHydrated } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { fit } from '~/fit/fit'
import type { FitPiece } from '~/fit/types'
import { defaultParams } from '~/ideas'
import type { Idea, ParamValues } from '~/ideas/types'
import { useStock } from '~/stock/store'
import { LazyViewer } from '~/viewer/LazyViewer'
import { FitSummary } from './FitSummary'
import { ParamSliders } from './ParamSliders'
import { PartsTable } from './PartsTable'
import type { PartsRow } from './PartsTable'
import { ShareLink } from './ShareLink'
import { ThicknessFromLink } from './ThicknessFromLink'

function toRow(piece: FitPiece): PartsRow {
  return {
    id: piece.id,
    label: piece.of > 1 ? `${piece.label} ${piece.index + 1}/${piece.of}` : piece.label,
    qty: piece.qty,
    size: piece.size,
    needsLargeSheet: piece.needsLargeSheet,
  }
}

type IdeaPageProps = {
  idea: Idea
  search: { params: ParamValues; t: number | undefined }
  onParamChange: (key: string, value: number) => Promise<void>
  onClearThickness: () => void
}

/** Page body for one Idea; the route supplies the parsed URL state. */
export function IdeaPage({ idea, search, onParamChange, onClearThickness }: IdeaPageProps) {
  const stock = useStock((state) => state.stock)
  const hydrated = useHydrated()

  // The link is applied after hydration, as Stock is, so the first client render
  // matches the prerendered HTML. `search` is memoised too: a new Params object
  // on every render would recompute the Fit even when nothing changed.
  const params = useMemo(
    () => (hydrated ? search.params : defaultParams(idea)),
    [hydrated, idea, search],
  )
  const t = hydrated ? search.t : undefined

  // A slider drag keeps its value here until the URL write resolves; otherwise the
  // thumb would snap back to the old Param for the frame between release and navigate.
  const [draft, setDraft] = useState<{ key: string; value: number } | null>(null)
  const requested = useMemo(
    () => (draft ? { ...params, [draft.key]: draft.value } : params),
    [params, draft],
  )

  const f = useMemo(
    () => fit(idea, requested, t === undefined ? stock : { ...stock, thickness: t }),
    [idea, requested, t, stock],
  )

  const commitParam = (key: string, value: number) => {
    void onParamChange(key, value).then(() => setDraft(null))
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{idea.name}</h1>
      <p className="mt-3 text-neutral-700">{idea.pitch}</p>
      <p className="mt-4 text-sm text-neutral-500">{`Beban maksimal: ${idea.loadRatingKg} kg`}</p>
      <div className="mt-6">
        <LazyViewer pieces={f.pieces} steps={idea.steps} />
      </div>
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-neutral-900">Ukuran</h2>
        <ParamSliders
          params={idea.params}
          requested={requested}
          resolved={f.params}
          onChange={(key, value) => setDraft({ key, value })}
          onCommit={commitParam}
        />
        <ShareLink />
      </section>
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-neutral-900">Daftar bagian</h2>
          <FitSummary fit={f} />
        </div>
        {t !== undefined && <ThicknessFromLink t={t} onClear={onClearThickness} />}
        <div className="mt-3">
          <PartsTable rows={f.pieces.map(toRow)} />
        </div>
      </section>
    </main>
  )
}
