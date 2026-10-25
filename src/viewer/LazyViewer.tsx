import { Suspense, lazy, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { FitPiece } from '~/fit/types'

const Viewer = lazy(() => import('./Viewer'))

const PLACEHOLDER = <div aria-hidden className="aspect-[4/3] w-full" />

/** Renders `children` only after hydration, so prerendered HTML carries `fallback`. */
function ClientOnly({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return mounted ? <>{children}</> : <>{fallback}</>
}

/** The 3D viewer, split into its own chunk and never rendered during prerendering. */
export function LazyViewer({ pieces }: { pieces: FitPiece[] }) {
  return (
    <ClientOnly fallback={PLACEHOLDER}>
      <Suspense fallback={PLACEHOLDER}>
        <Viewer pieces={pieces} />
      </Suspense>
    </ClientOnly>
  )
}
