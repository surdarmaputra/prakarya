import { createLink, useHydrated, useRouterState } from '@tanstack/react-router'
import { forwardRef, Fragment } from 'react'
import type { ComponentProps } from 'react'
import { LOCALES, localePath } from '~/i18n/locale'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'

/**
 * TanStack Link forces `aria-current="page"` on the active link. The switch contract
 * asks for `aria-current="true"`, so the host anchor maps it.
 */
const SwitchLink = createLink(
  forwardRef<HTMLAnchorElement, ComponentProps<'a'>>(function SwitchLink(
    { 'aria-current': current, ...props },
    ref,
  ) {
    return <a {...props} ref={ref} aria-current={current === 'page' ? 'true' : current} />
  }),
)

/**
 * The ID | EN switch in the header. Each link keeps the current page and, after
 * hydration, its search params; prerendered hrefs carry no query.
 */
export function LocaleSwitch() {
  const hydrated = useHydrated()
  const locale = useLocale()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const m = shellMessages[locale]

  return (
    <nav aria-label={m.languageLabel} className="flex items-center gap-1.5 text-sm font-semibold">
      {LOCALES.map((target, index) => {
        const current = target === locale
        return (
          <Fragment key={target}>
            {index > 0 ? (
              <span aria-hidden className="text-line">
                |
              </span>
            ) : null}
            <SwitchLink
              to={localePath(pathname, target)}
              hrefLang={target}
              aria-current={current ? 'true' : undefined}
              activeProps={{}}
              search={hydrated ? (prev) => prev : {}}
              className={
                current ? 'text-ink' : 'text-ink-soft transition-colors duration-150 hover:text-ink'
              }
            >
              {target.toUpperCase()}
            </SwitchLink>
          </Fragment>
        )
      })}
    </nav>
  )
}
