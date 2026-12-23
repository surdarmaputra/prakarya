import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useMemo } from 'react'
import { IdeaDock } from '~/components/dock/IdeaDock'
import { ErrorPage } from '~/components/error/ErrorPage'
import { HOME_PATH } from '~/i18n/locale'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'
import { getIdea } from '~/ideas'
import { localizeIdea } from '~/ideas/localize'
import { parseIdeaSearch } from '~/ideas/search'
import type { IdeaSearch } from '~/ideas/search'
import { IdeaPage } from './IdeaPage'

/** The Idea page body shared by `/ideas/$slug` and `/en/ideas/$slug`. */
export function IdeaRoutePage({ slug, search }: { slug: string; search: IdeaSearch }) {
  const locale = useLocale()
  const navigate = useNavigate()
  // Stable per slug and locale: a new Idea object per render would recompute the Fit.
  const idea = useMemo(() => localizeIdea(getIdea(slug)!, locale), [slug, locale])

  return (
    <>
      {/* The key remounts the page per Idea, so explode, Step and camera start fresh. */}
      <IdeaPage
        key={slug}
        idea={idea}
        search={parseIdeaSearch(idea, search)}
        onParamChange={(key, value) =>
          navigate({
            to: '.',
            search: (prev) => ({ ...prev, [key]: value }),
            replace: true,
            // A search-only change must not scroll the page back to the top: the
            // visitor releases a slider in "Ukuran" and keeps reading there.
            resetScroll: false,
          })
        }
        onClearThickness={() =>
          navigate({
            to: '.',
            search: (prev) => ({ ...prev, t: undefined }),
            replace: true,
            resetScroll: false,
          })
        }
      />
      <IdeaDock />
    </>
  )
}

export function IdeaNotFound() {
  const locale = useLocale()
  const m = shellMessages[locale]

  return (
    <ErrorPage code="404" title={m.ideaNotFoundTitle} message={m.ideaNotFoundMessage}>
      <Link to={HOME_PATH[locale]} className="btn btn-primary">
        <ArrowLeft size={18} />
        {m.backToIdeas}
      </Link>
    </ErrorPage>
  )
}
