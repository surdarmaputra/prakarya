import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { IdeaDock } from '~/components/dock/IdeaDock'
import { ErrorPage } from '~/components/error/ErrorPage'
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
    <ErrorPage
      code="404"
      title="Ide tidak ditemukan"
      message="Ide yang kamu cari belum ada di Prakarya. Lihat ide lain yang sudah siap dibuat."
    >
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={18} />
        Kembali ke daftar ide
      </Link>
    </ErrorPage>
  )
}
