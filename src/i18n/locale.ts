export type Locale = 'id' | 'en'

export type Localized<T> = Record<Locale, T>

/** Every locale the site serves, in switch order. */
export const LOCALES: readonly Locale[] = ['id', 'en']

/** Indonesian is served at the unprefixed URLs and is the fallback for unknown paths. */
export const DEFAULT_LOCALE: Locale = 'id'

/** The home route path for each locale. */
export const HOME_PATH = { id: '/', en: '/en' } as const

/** The Idea route template for each locale. */
export const IDEA_PATH = { id: '/ideas/$slug', en: '/en/ideas/$slug' } as const

/** The locale a pathname is served in: `/en` and `/en/…` are English, everything else Indonesian. */
export function localeOfPath(pathname: string): Locale {
  return pathname === HOME_PATH.en || pathname.startsWith(`${HOME_PATH.en}/`) ? 'en' : DEFAULT_LOCALE
}

/** The same page in `locale`: the URL alone decides the language. */
export function localePath(pathname: string, locale: Locale): string {
  if (localeOfPath(pathname) === locale) return pathname
  if (locale === 'en') return pathname === HOME_PATH.id ? HOME_PATH.en : `${HOME_PATH.en}${pathname}`
  const rest = pathname.slice(HOME_PATH.en.length)
  return rest === '' || rest === '/' ? HOME_PATH.id : rest
}
