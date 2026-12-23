import { createFileRoute, notFound } from '@tanstack/react-router'
import { IdeaNotFound, IdeaRoutePage } from '~/components/idea-page/IdeaRoutePage'
import { getIdea } from '~/ideas'
import { localizeIdea } from '~/ideas/localize'
import { validateIdeaSearch } from '~/ideas/search'
import { ideaMeta } from '~/lib/seo'

export const Route = createFileRoute('/en/ideas/$slug')({
  validateSearch: validateIdeaSearch,
  head: ({ params }) => {
    const idea = getIdea(params.slug)
    return idea ? ideaMeta(localizeIdea(idea, 'en'), 'en') : {}
  },
  // Only the slug is returned: an Idea holds a `parts` function and cannot be serialized.
  loader: ({ params }) => {
    const idea = getIdea(params.slug)
    if (!idea) throw notFound()
    return { slug: idea.slug }
  },
  notFoundComponent: IdeaNotFound,
  component: IdeaRoute,
})

function IdeaRoute() {
  const { slug } = Route.useParams()
  const search = Route.useSearch()

  return <IdeaRoutePage slug={slug} search={search} />
}
