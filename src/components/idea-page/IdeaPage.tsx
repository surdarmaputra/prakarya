import { fit } from '~/fit/fit'
import { defaultParams } from '~/ideas'
import type { Idea } from '~/ideas/types'
import { DEFAULT_STOCK } from '~/stock/store'
import { LazyViewer } from '~/viewer/LazyViewer'
import { PartsTable } from './PartsTable'

// Default cardboard thickness until the Stock form drives the page (P1-08).
const DEFAULT_THICKNESS_MM = 5

/** Page body for one Idea; the route only supplies the data and (from P1-06) the head. */
export function IdeaPage({ idea }: { idea: Idea }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{idea.name}</h1>
      <p className="mt-3 text-neutral-700">{idea.pitch}</p>
      <p className="mt-4 text-sm text-neutral-500">{`Beban maksimal: ${idea.loadRatingKg} kg`}</p>
      <div className="mt-6">
        <LazyViewer pieces={fit(idea, defaultParams(idea), DEFAULT_STOCK).pieces} />
      </div>
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-neutral-900">Daftar bagian</h2>
        <div className="mt-3">
          <PartsTable rows={idea.parts(defaultParams(idea), DEFAULT_THICKNESS_MM)} />
        </div>
      </section>
    </main>
  )
}
