import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import { PackageOpen } from 'lucide-react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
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
  component: RootComponent,
})

function RootComponent() {
  // Persisted stock is read after hydration, so prerendered HTML always shows the defaults.
  useEffect(() => {
    void useStock.persist.rehydrate()
  }, [])

  return (
    <RootDocument>
      {/* The Idea page pins its canvas under the header, so there the header must stay put;
          the sheet's content would otherwise scroll through the 56 px band above the canvas.
          Every other page keeps the header in normal flow. */}
      <header className="flex h-14 items-center justify-between gap-4 border-b border-line px-6 [body:has(.pinned-canvas)_&]:sticky [body:has(.pinned-canvas)_&]:top-0 [body:has(.pinned-canvas)_&]:z-30 [body:has(.pinned-canvas)_&]:bg-card">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-ink"
        >
          <PackageOpen size={22} className="text-brand-600" />
          {SITE_NAME}
        </Link>
        <StockForm />
      </header>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
