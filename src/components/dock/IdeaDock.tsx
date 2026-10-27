import { Link } from '@tanstack/react-router'
import { House } from 'lucide-react'
import { Tooltip } from '~/components/ui/Tooltip'
import { ideas } from '~/ideas'
import { IDEA_ICONS } from './ideaIcons'

/** A macOS-Dock-style bar on every Idea page: Home or any published Idea in one tap. */
export function IdeaDock() {
  return (
    <nav
      aria-label="Ide"
      className="idea-dock fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-end gap-1 rounded-2xl border border-line bg-card p-1.5 shadow-pop"
    >
      <Tooltip label="Beranda">
        <Link to="/" aria-label="Beranda" activeOptions={{ exact: true }} className="dock-tile group">
          <House size={22} />
        </Link>
      </Tooltip>

      <span aria-hidden className="mx-0.5 h-8 w-px self-center bg-line" />

      {ideas.map((idea) => {
        const Icon = IDEA_ICONS[idea.slug]
        return (
          <Tooltip key={idea.slug} label={idea.name}>
            <Link
              to="/ideas/$slug"
              params={{ slug: idea.slug }}
              aria-label={idea.name}
              activeOptions={{ includeSearch: false }}
              className="dock-tile group"
            >
              <Icon size={22} />
              <span aria-hidden className="dock-dot" />
            </Link>
          </Tooltip>
        )
      })}
    </nav>
  )
}
