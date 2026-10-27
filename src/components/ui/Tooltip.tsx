import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactElement } from 'react'

/** A hover/focus hint above its trigger; the toolbar and the dock share it. */
export function Tooltip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <RadixTooltip.Provider delayDuration={300}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side="top"
            sideOffset={8}
            collisionPadding={8}
            className="z-50 origin-[var(--radix-tooltip-content-transform-origin)] rounded-lg border border-line bg-card px-2 py-1 text-xs font-medium text-ink shadow-pop data-[state=delayed-open]:animate-pop-in"
          >
            {label}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  )
}
