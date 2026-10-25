import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useRef, useState } from 'react'
import { Drawer } from 'vaul'
import { useMediaQuery } from '~/lib/useMediaQuery'
import { copyLink } from './copyLink'

type CopyState = 'idle' | 'copied' | 'manual'

/** How long "Tautan disalin" stays up. */
const COPIED_MS = 2000

const TITLE = 'Bagikan tautan'
const DESCRIPTION = 'Penerima melihat ukuran dan bagian yang sama dengan kardusnya sendiri.'

/**
 * "Bagikan": opens a share dialog holding the page URL so the recipient sees the same
 * Params and selected piece. The URL is read when the dialog opens, never during render,
 * so the page still prerenders. The Clipboard API gets that same URL; when it is missing
 * or refuses, the input is selected for a manual copy.
 */
export function ShareLink() {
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
    <button
      type="button"
      className="min-h-11 rounded-md border border-neutral-300 bg-white px-3 font-medium text-neutral-900"
    >
      Bagikan
    </button>
  )

  const body = (
    <div className="mt-4">
      <input
        ref={input}
        readOnly
        aria-label="Tautan halaman"
        value={href}
        className="min-h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void copy()}
          className="min-h-11 rounded-md border border-neutral-300 bg-white px-3 font-medium text-neutral-900"
        >
          Salin tautan
        </button>
        {state !== 'idle' && (
          <p role="status" className="text-sm text-neutral-600">
            {state === 'copied' ? 'Tautan disalin' : 'Salin manual dari kolom di atas'}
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
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-base font-semibold text-neutral-900">{TITLE}</Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-neutral-600">
                    {DESCRIPTION}
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label="Tutup"
                  className="-mr-1 -mt-1 flex min-h-11 min-w-11 items-center justify-center rounded-md text-xl text-neutral-500 hover:bg-neutral-100"
                >
                  ×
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
          <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8">
            <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300" />
            <Drawer.Title className="text-base font-semibold text-neutral-900">{TITLE}</Drawer.Title>
            <Drawer.Description className="mt-1 text-sm text-neutral-600">
              {DESCRIPTION}
            </Drawer.Description>
            {body}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}
