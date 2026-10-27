import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { IdeaDock } from '~/components/dock/IdeaDock'
import { IdeaPage } from '~/components/idea-page/IdeaPage'
import { getIdea } from '~/ideas'
import { parseIdeaSearch, validateIdeaSearch } from '~/ideas/search'
import { ideaMeta } from '~/lib/seo'

export const Route = createFileRoute('/ideas/$slug')({
  validateSearch: validateIdeaSearch,
  head: ({ params }) => {
    const idea = getIdea(params.slug)
    return idea ? ideaMeta(idea) : {}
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
  const navigate = Route.useNavigate()
  const idea = getIdea(slug)!

  return (
    <>
      {/* The key remounts the page per Idea, so explode, Step and camera start fresh. */}
      <IdeaPage
        key={slug}
        idea={idea}
        search={parseIdeaSearch(idea, search)}
        onParamChange={(key, value) =>
          navigate({
            search: (prev) => ({ ...prev, [key]: value }),
            replace: true,
            // A search-only change must not scroll the page back to the top: the
            // visitor releases a slider in "Ukuran" and keeps reading there.
            resetScroll: false,
          })
        }
        onClearThickness={() =>
          navigate({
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

function IdeaNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold text-neutral-900">Ide tidak ditemukan</h1>
      <p className="mt-3 text-neutral-700">
        Ide yang kamu cari belum ada di Prakarya.
      </p>
      <Link to="/" className="mt-4 inline-block font-medium text-emerald-700 underline">
        Kembali ke daftar ide
      </Link>
    </main>
  )
}
