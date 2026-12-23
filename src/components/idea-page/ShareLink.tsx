import * as Dialog from '@radix-ui/react-dialog'
import { Check, Copy, Share2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Drawer } from 'vaul'
import { shellMessages } from '~/i18n/messages/shell'
import { useLocale } from '~/i18n/useLocale'
import { useMediaQuery } from '~/lib/useMediaQuery'
import { copyLink } from './copyLink'

type CopyState = 'idle' | 'copied' | 'manual'

/** How long the copied message stays up. */
const COPIED_MS = 2000

/**
 * Share: opens a share dialog holding the page URL so the recipient sees the same
 * Params and selected piece. The URL is read when the dialog opens, never during render,
 * so the page still prerenders. The Clipboard API gets that same URL; when it is missing
 * or refuses, the input is selected for a manual copy.
 */
export function ShareLink() {
  const locale = useLocale()
  const m = shellMessages[locale]
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const [href, setHref] = useState('')
  const [state, setState] = useState<CopyState>('idle')
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  // A click's copy can settle after a newer click or a close; only the latest one may win.
  const latest = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The input is the whole manual-copy affordance, so it must be ready to type over.
  useEffect(() => {
    if (state !== 'manual') return
    input.current?.focus()
    input.current?.select()
  }, [state])

  const handleOpenChange = (next: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = undefined
    // A copy still in flight must not land in a dialog that just closed.
    latest.current += 1
    setState('idle')
    if (next) setHref(window.location.href)
    setOpen(next)
  }

  const copy = async () => {
    const click = ++latest.current

    window.clearTimeout(timer.current)
    timer.current = undefined
    setState('idle')

    const result = await copyLink(href, navigator.clipboard)
    if (click !== latest.current) return

    if (result === 'manual') {
      setState('manual')
      return
    }

    setState('copied')
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setState('idle')
    }, COPIED_MS)
  }

  const trigger = (
    <button type="button" className="btn btn-secondary">
      <Share2 size={16} />
      {m.share}
    </button>
  )

  const body = (
    <div className="mt-4">
      <input
        ref={input}
        readOnly
        aria-label={m.pageLink}
        value={href}
        className="min-h-11 w-full rounded-lg border border-line bg-card px-3 text-sm text-ink"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void copy()} className="btn btn-primary">
          {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          {m.copyLink}
        </button>
        {state !== 'idle' && (
          <p role="status" className={`text-sm ${state === 'copied' ? 'text-leaf-700' : 'text-ink-soft'}`}>
            {state === 'copied' ? m.linkCopied : m.copyManual}
          </p>
        )}
      </div>
    </div>
  )

  if (isDesktop) {
    return (
      <div className="mt-5">
        <Dialog.Root open={open} onOpenChange={handleOpenChange}>
          <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card p-5 shadow-pop data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-base font-semibold text-ink">{m.shareLink}</Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-ink-soft">
                    {m.shareDescription}
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label={m.close}
                  className="btn btn-icon -mr-2 -mt-2 text-ink-soft hover:bg-kraft-50"
                >
                  <X size={18} />
                </Dialog.Close>
              </div>
              {body}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    )
  }

  return (
    <div className="mt-5">
      <Drawer.Root open={open} onOpenChange={handleOpenChange}>
        <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="overlay" />
          <Drawer.Content className="sheet max-h-[90dvh] overflow-y-auto">
            <div aria-hidden className="grab-bar mb-3" />
            <Drawer.Title className="text-base font-semibold text-ink">{m.shareLink}</Drawer.Title>
            <Drawer.Description className="mt-1 text-sm text-ink-soft">
              {m.shareDescription}
            </Drawer.Description>
            {body}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}
