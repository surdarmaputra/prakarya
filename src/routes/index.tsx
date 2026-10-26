import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ideas } from '~/ideas'
import { homeMeta } from '~/lib/seo'

export const Route = createFileRoute('/')({
  head: () => homeMeta(),
  component: Home,
})

function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Prakarya</h1>
      <p className="mt-3 text-ink-soft">Panduan kerajinan kardus bekas buatan sendiri.</p>
      <ul className="mt-8 grid gap-4">
        {ideas.map((idea) => (
          <li key={idea.slug}>
            <Link
              to="/ideas/$slug"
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
        ))}
      </ul>
    </main>
  )
}
