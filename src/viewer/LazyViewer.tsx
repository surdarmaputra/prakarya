import { Suspense, lazy, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PartsTable } from '~/components/idea-page/PartsTable'
import type { FitPiece } from '~/fit/types'
import type { Step } from '~/ideas/types'
import { DetailPanel } from './DetailPanel'
import { hasMesh, useSelection } from './selection'
import { hasWebGL } from './webgl'

const Viewer = lazy(() => import('./Viewer'))

const PLACEHOLDER = <div aria-hidden className="aspect-[4/3] w-full" />

/** Renders `children` only after hydration, so prerendered HTML carries `fallback`. */
function ClientOnly({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return mounted ? <>{children}</> : <>{fallback}</>
}

/** The Canvas, or the Parts table when this browser cannot create a WebGL context. */
function ViewerSurface({ pieces, steps }: { pieces: FitPiece[]; steps: Step[] }) {
  const [webgl] = useState(hasWebGL)

  if (!webgl) {
    return (
      <div className="rounded-xl bg-neutral-100 p-4">
        <p className="text-sm text-neutral-600">Perangkat ini tidak mendukung tampilan 3D.</p>
        <div className="mt-3">
          <PartsTable rows={pieces} />
        </div>
      </div>
    )
  }

  return (
    <Suspense fallback={PLACEHOLDER}>
      <Viewer pieces={pieces} steps={steps} />
    </Suspense>
  )
}

/**
 * Drops a `part` the current Fit cannot draw. It sits inside `ClientOnly`
 * because during hydration the page still passes the default-Stock pieces
 * while the URL already holds the real key.
 */
function StalePartPrune({ pieces }: { pieces: FitPiece[] }) {
  const { selectedKey, select } = useSelection()

  // A Fit can split a piece into `top-1`/`top-2` when the Stock shrinks, which leaves
  // the selected `top.0` without a mesh: every piece fades and no callout shows.
  // Drop the selection instead of letting a key outlive its mesh.
  useEffect(() => {
    if (selectedKey && !hasMesh(pieces, selectedKey)) select(null)
  }, [pieces, selectedKey, select])

  return null
}

/** The 3D viewer, split into its own chunk and never rendered during prerendering. */
export function LazyViewer({ pieces, steps }: { pieces: FitPiece[]; steps: Step[] }) {
  return (
    <div className="relative">
      <ClientOnly fallback={PLACEHOLDER}>
        <ViewerSurface pieces={pieces} steps={steps} />
        <StalePartPrune pieces={pieces} />
        <DetailPanel pieces={pieces} />
      </ClientOnly>
    </div>
  )
}
