# ADR-010: Bilingual routes for English
Status: accepted
Triggers: english, en, bahasa, language, locale, bilingual, translation, i18n, switch, slug

Rule: Indonesian is the default and keeps `/` and `/ideas/<slug>`. English is `/en` and `/en/ideas/<slug>`, same slugs. The URL alone decides the language: no redirect, no storage, no i18n library. Preview images follow the page language: English Idea pages use `/og/en/<slug>.png`, Indonesian `/og/<slug>.png`; home keeps `/og/default.png` in both.

Contract:
```ts
// src/i18n/locale.ts — pure
export type Locale = 'id' | 'en'
export type Localized<T> = Record<Locale, T>
export const LOCALES: readonly Locale[]; export const DEFAULT_LOCALE: Locale // 'id'
export function localeOfPath(pathname: string): Locale              // '/en' or '/en/…' → 'en'; '/enak' → 'id'
export function localePath(pathname: string, locale: Locale): string // same page in `locale`
export const HOME_PATH = { id: '/', en: '/en' } as const
export const IDEA_PATH = { id: '/ideas/$slug', en: '/en/ideas/$slug' } as const
// src/i18n/useLocale.ts
export function useLocale(): Locale // before hydration in the browser: document.documentElement.lang; else localeOfPath(pathname)
// src/i18n/messages/<area>.ts, area = shell | idea | viewer | stock: create all four; only shell has text now
const id = { … }; const en: typeof id = { … }; export const shellMessages: Localized<typeof id> = { id, en }
// use: const m = shellMessages[useLocale()]
// src/ideas/localize.ts
export type IdeaText = { name: string; pitch: string; loadCase: string; params: Record<string, string>; parts: Record<string, string>; joints: Record<string, string>; steps: { title: string; text: string }[] }
export function localizeIdea(idea: Idea, locale: Locale): Idea // 'id' or no text → the same object; 'en' → labels swapped, parts(p, t) wrapped, geometry untouched
// src/ideas/en/index.ts
export const ENGLISH: Record<string, IdeaText> = {} // by slug; P11-03 fills it
// changed signatures (locale required)
formatKg(kg, locale); JOINT_METHOD_LABELS: Localized<Record<JointMethod, string>>; JOINT_TERMS: Localized<Record<JointTermKey, JointTerm>>
ideaMeta(idea /* already localized */, locale); homeMeta(locale) // canonical, og:url, og:locale, og:image and alternates are per-locale
```

Why: every page has one crawlable, shareable URL per language, so a link keeps its language and crawlers get English meta without JS. The header switch keeps the same page and its search params; the 404 shell stays one Indonesian document and `useLocale` follows `document.documentElement.lang` before hydration so `/en/…` hydrates without a mismatch.

Rejected: a client-only language toggle (not crawlable or linkable, needs storage, flashes Indonesian), an i18n library (a dependency and runtime for two static catalogs when the URL decides), translated slugs (breaks every shared Indonesian link and Idea identity)

Reversible: no
