import { useHydrated } from '@tanstack/react-router'
import { Ruler, Scissors } from 'lucide-react'
import { useMemo, useState } from 'react'
import { cutNotes } from '~/fit/cutNotes'
import { fit } from '~/fit/fit'
import type { FitPiece } from '~/fit/types'
import type { Locale } from '~/i18n/locale'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'
import { defaultParams } from '~/ideas'
import type { Idea, ParamValues } from '~/ideas/types'
import { useStock } from '~/stock/store'
import { rate } from '~/structure/rate'
import { LazyViewer } from '~/viewer/LazyViewer'
import { AssemblySteps } from './AssemblySteps'
import { FitSummary } from './FitSummary'
import { LoadRating } from './LoadRating'
import { ParamSliders } from './ParamSliders'
import { PartsTable } from './PartsTable'
import type { PartsRow } from './PartsTable'
import { ShareLink } from './ShareLink'
import { ThicknessFromLink } from './ThicknessFromLink'

function toRow(piece: FitPiece, locale: Locale): PartsRow {
  return {
    id: piece.id,
    label: piece.of > 1 ? `${piece.label} ${piece.index + 1}/${piece.of}` : piece.label,
    qty: piece.qty,
    size: piece.cutSize,
    layers: piece.layers,
    notes: cutNotes(piece, locale),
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
  const locale = useLocale()
  const m = ideaMessages[locale]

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

  // The Usage of the same resolved Fit the model draws: playback must match the parts.
  // `search` hands a fresh `params` object to every navigation (clearing a selection
  // included), so key it on its values: an unchanged Fit keeps the same Usage object,
  // and only a real Fit change stops a running playback.
  const fitKey = JSON.stringify(f.params)
  const usage = useMemo(
    () => idea.usage(f.params, t ?? stock.thickness),
    [idea, fitKey, t, stock.thickness],
  )

  // The rating of the same resolved Fit: its Params, its thickness, and the Parts the Fit split.
  const rating = useMemo(
    () => rate(idea, f.params, t ?? stock.thickness, new Set(f.splices.map((splice) => splice.partId))),
    [idea, fitKey, t, stock.thickness, f.splices],
  )

  const commitParam = (key: string, value: number) => {
    void onParamChange(key, value).then(() => setDraft(null))
  }

  return (
    // Below 768 px the page is one plain scrolling document with a band reserved for the dock;
    // from 768 px the sidebar takes the left column and the canvas fills the rest.
    <main className="idea-page pb-[var(--dock-band,0px)] md:grid md:h-[calc(100dvh_-_3.5rem_-_var(--dock-band,0px))] md:grid-cols-[360px_1fr] md:pb-0">
      <div className="md:col-start-2 md:row-start-1 md:flex md:min-h-0 md:flex-col">
        <LazyViewer pieces={f.pieces} steps={idea.steps} joints={idea.joints} usage={usage} />
      </div>
      <div className="px-6 py-6 md:col-start-1 md:row-start-1 md:overflow-y-auto md:border-r md:border-line md:bg-paper">
        <h1 className="text-3xl font-bold tracking-tight text-ink">{idea.name}</h1>
        <p className="mt-3 text-ink-soft">{idea.pitch}</p>
        <LoadRating idea={idea} params={f.params} rating={rating} t={t ?? stock.thickness} />
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Ruler size={18} className="text-brand-600" />
            {m.size}
          </h2>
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
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
              <Scissors size={18} className="text-brand-600" />
              {m.partsList}
            </h2>
            <FitSummary fit={f} />
          </div>
          {t !== undefined && <ThicknessFromLink t={t} onClear={onClearThickness} />}
          <div className="mt-3">
            <PartsTable rows={f.pieces.map((piece) => toRow(piece, locale))} />
          </div>
        </section>
        <AssemblySteps idea={idea} fit={f} />
      </div>
    </main>
  )
}
