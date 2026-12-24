import { ClientOnly, createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { ArrowLeft, PackageOpen, RotateCcw } from 'lucide-react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { ErrorPage } from '~/components/error/ErrorPage'
import { LocaleSwitch } from '~/components/i18n/LocaleSwitch'
import { HOME_PATH } from '~/i18n/locale'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'
import { SITE_NAME } from '~/lib/site'
import { StockForm } from '~/stock/StockForm'
import { useStock } from '~/stock/store'
import appCss from '~/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: SITE_NAME },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  // The document is a shell so a root-level notFoundComponent renders inside <html> instead of
  // replacing it: hydrateRoot(document) needs the client tree to start at the document element.
  shellComponent: RootDocument,
  component: RootComponent,
  notFoundComponent: RootNotFound,
  errorComponent: RootError,
})

function RootComponent() {
  const locale = useLocale()

  // Persisted stock is read after hydration, so prerendered HTML always shows the defaults.
  useEffect(() => {
    void useStock.persist.rehydrate()
  }, [])

  return (
    <>
      <header className="flex h-14 items-center justify-between gap-4 border-b border-line px-6">
        <Link
          to={HOME_PATH[locale]}
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-ink"
        >
          <PackageOpen size={22} className="text-brand-600" />
          {SITE_NAME}
        </Link>
        <div className="flex items-center gap-3">
          <LocaleSwitch />
          <StockForm />
        </div>
      </header>
      <Outlet />
    </>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const locale = useLocale()

  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="app-loading">
          <div className="loading-art" aria-hidden="true">
            <span className="loading-shadow" />
            <div className="loading-stage">
              <span className="loading-panel loading-panel-base" />
              <span className="loading-panel loading-panel-front" />
              <span className="loading-panel loading-panel-right" />
              <span className="loading-panel loading-panel-lid" />
            </div>
          </div>
          <p role="status" className="loading-text">
            {shellMessages[locale].startupLoading}
          </p>
        </div>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootNotFound() {
  const locale = useLocale()
  const m = shellMessages[locale]

  // The static 404 shell holds the root route only, so rendering the message during hydration
  // would mismatch it; the shell hydrates first and the page mounts right after.
  return (
    <ClientOnly>
      <ErrorPage code="404" title={m.notFoundTitle} message={m.notFoundMessage}>
        <Link to={HOME_PATH[locale]} className="btn btn-primary">
          <ArrowLeft size={18} />
          {m.backHome}
        </Link>
      </ErrorPage>
    </ClientOnly>
  )
}

/** Any runtime failure below the root route: no crash page, the same illustration and a retry. */
function RootError({ reset }: ErrorComponentProps) {
  const locale = useLocale()
  const m = shellMessages[locale]

  return (
    <ClientOnly>
      <ErrorPage code={m.errorCode} title={m.errorTitle} message={m.errorMessage}>
        <button type="button" onClick={reset} className="btn btn-primary">
          <RotateCcw size={18} />
          {m.tryAgain}
        </button>
        <Link to={HOME_PATH[locale]} className="btn btn-secondary">
          {m.backHome}
        </Link>
      </ErrorPage>
    </ClientOnly>
  )
}
