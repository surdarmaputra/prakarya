import { Link } from '@tanstack/react-router'
import { House } from 'lucide-react'
import { Tooltip } from '~/components/ui/Tooltip'
import { HOME_PATH, IDEA_PATH } from '~/i18n/locale'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'
import { ideas } from '~/ideas'
import { localizeIdea } from '~/ideas/localize'
import { IDEA_ICONS } from './ideaIcons'

/** A macOS-Dock-style bar on every Idea page: Home or any published Idea in one tap. */
export function IdeaDock() {
  const locale = useLocale()
  const m = shellMessages[locale]

  return (
    <nav
      aria-label={m.dockLabel}
      className="idea-dock fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-end gap-1 rounded-2xl border border-line bg-card p-1.5 shadow-pop"
    >
      <Tooltip label={m.home}>
        <Link to={HOME_PATH[locale]} aria-label={m.home} activeOptions={{ exact: true }} className="dock-tile group">
          <House size={22} />
        </Link>
      </Tooltip>

      <span aria-hidden className="mx-0.5 h-8 w-px self-center bg-line" />

      {ideas.map((raw) => {
        const idea = localizeIdea(raw, locale)
        const Icon = IDEA_ICONS[idea.slug]
        return (
          <Tooltip key={idea.slug} label={idea.name}>
            <Link
              to={IDEA_PATH[locale]}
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
