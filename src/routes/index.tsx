import { createFileRoute, Link } from '@tanstack/react-router'
import { ideas } from '~/ideas'
import { homeMeta } from '~/lib/seo'

export const Route = createFileRoute('/')({
  head: () => homeMeta(),
  component: Home,
})

function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Prakarya</h1>
      <p className="mt-3 text-neutral-700">Panduan kerajinan kardus bekas buatan sendiri.</p>
      <ul className="mt-8 grid gap-4">
        {ideas.map((idea) => (
          <li key={idea.slug}>
            <Link
              to="/ideas/$slug"
              params={{ slug: idea.slug }}
              className="block rounded-lg border border-neutral-200 p-4 hover:border-neutral-400"
            >
              <h2 className="text-lg font-semibold text-neutral-900">{idea.name}</h2>
              <p className="mt-1 text-sm text-neutral-700">{idea.pitch}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
