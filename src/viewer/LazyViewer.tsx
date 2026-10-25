import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { FitPiece } from '~/fit/types'
import type { Step } from '~/ideas/types'
import { DetailPanel } from './DetailPanel'
import { drawingPolygons, isometricDrawing } from './drawing'
import { hasMesh, useSelection } from './selection'
import { hasWebGL } from './webgl'

const Viewer = lazy(() => import('./Viewer'))

/** Phone: the spacer reserves the pinned canvas, so the sheet content starts under it. */
const PLACEHOLDER = (
  <>
    <div aria-hidden className="h-[45svh] md:hidden" />
    <div aria-hidden className="md:m-4 md:mb-0 md:min-h-0 md:flex-1 md:rounded-xl md:bg-neutral-100" />
  </>
)

/** Renders `children` only after hydration, so prerendered HTML carries `fallback`. */
function ClientOnly({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return mounted ? <>{children}</> : <>{fallback}</>
}

const FALLBACK_FRAME = { width: 800, height: 600, padding: 32 }

/** The current Fit as an isometric drawing, for browsers without a WebGL context. */
function DrawingFallback({ pieces }: { pieces: FitPiece[] }) {
  const drawing = useMemo(() => isometricDrawing(pieces, FALLBACK_FRAME), [pieces])

  return (
    <div className="relative z-10 rounded-t-2xl bg-white p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] md:static md:z-auto md:m-4 md:mb-0 md:flex md:min-h-0 md:flex-1 md:flex-col md:rounded-xl md:bg-neutral-100 md:shadow-none">
      <p className="text-sm text-neutral-600">Perangkat ini tidak mendukung tampilan 3D.</p>
      <svg
        role="img"
        aria-label="Gambar rakitan"
        viewBox={`0 0 ${drawing.width} ${drawing.height}`}
        className="mt-3 h-[45svh] w-full md:h-auto md:min-h-0 md:flex-1"
        dangerouslySetInnerHTML={{ __html: drawingPolygons(drawing) }}
      />
    </div>
  )
}

/** The Canvas, or an isometric drawing when this browser cannot create a WebGL context. */
function ViewerSurface({ pieces, steps }: { pieces: FitPiece[]; steps: Step[] }) {
  const [webgl] = useState(hasWebGL)

  if (!webgl) return <DrawingFallback pieces={pieces} />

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
    // From 768 px this fills the viewer column and stacks the canvas above the scrubs.
    <div className="relative md:flex md:min-h-0 md:flex-1 md:flex-col">
      <ClientOnly fallback={PLACEHOLDER}>
        <ViewerSurface pieces={pieces} steps={steps} />
        <StalePartPrune pieces={pieces} />
        <DetailPanel pieces={pieces} />
      </ClientOnly>
    </div>
  )
}
