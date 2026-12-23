import { useHydrated, useRouterState } from '@tanstack/react-router'
import { DEFAULT_LOCALE, localeOfPath } from './locale'
import type { Locale } from './locale'

/**
 * The locale for the current page. Server render and post-hydration read the pathname;
 * before hydration in the browser the document's `lang` decides, so `/en/…` served the
 * Indonesian 404 shell hydrates without a mismatch and switches to English afterwards.
 */
export function useLocale(): Locale {
  const hydrated = useHydrated()
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  if (typeof document !== 'undefined' && !hydrated) {
    return document.documentElement.lang === 'en' ? 'en' : DEFAULT_LOCALE
  }

  return localeOfPath(pathname)
}
