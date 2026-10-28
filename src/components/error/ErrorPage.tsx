import type { ReactNode } from 'react'
import { ErrorArt } from './ErrorArt'

type ErrorPageProps = {
  /** Short eyebrow above the title: the status code, or "Ups" for a runtime failure. */
  code: string
  title: string
  message: string
  /** One or two actions: a Link or a retry button. */
  children: ReactNode
}

/**
 * The one error page behind the root not-found, the root error boundary and an unknown
 * Idea: illustration, status code, big title, a line of text and the way out.
 */
export function ErrorPage({ code, title, message, children }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-2xl flex-col items-center justify-center px-6 py-10 text-center">
      <ErrorArt />
      <p aria-hidden className="mt-1 text-sm font-bold tracking-[0.35em] text-brand-600 uppercase">
        {code}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink text-balance sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 max-w-md text-ink-soft text-pretty">{message}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
    </main>
  )
}
