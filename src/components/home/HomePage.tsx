import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { IDEA_PATH } from '~/i18n/locale'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'
import { ideas } from '~/ideas'
import { localizeIdea } from '~/ideas/localize'

/** The home page body shared by `/` and `/en`; links keep the current locale. */
export function HomePage() {
  const locale = useLocale()
  const m = shellMessages[locale]

  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Prakarya</h1>
      <p className="mt-3 text-ink-soft">{m.homeTagline}</p>
      <ul className="mt-8 grid gap-4">
        {ideas.map((raw) => {
          const idea = localizeIdea(raw, locale)
          return (
            <li key={idea.slug}>
              <Link
                to={IDEA_PATH[locale]}
                params={{ slug: idea.slug }}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-4 shadow-card transition-[translate,border-color] duration-200 ease-soft hover:-translate-y-0.5 hover:border-kraft-300"
              >
                <div>
                  <h2 className="text-lg font-semibold text-ink">{idea.name}</h2>
                  <p className="mt-1 text-sm text-ink-soft">{idea.pitch}</p>
                </div>
                <ArrowRight
                  size={18}
                  className="shrink-0 text-brand-600 transition-[translate] duration-200 ease-soft group-hover:translate-x-1"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
