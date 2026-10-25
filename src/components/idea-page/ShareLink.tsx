import { useEffect, useRef, useState } from 'react'
import { copyLink } from './copyLink'

type CopyState = 'idle' | 'copied' | 'manual'

/** How long "Tautan disalin" stays up. */
const COPIED_MS = 2000

/**
 * "Salin tautan": copies the page URL so the recipient sees the same Params and
 * selected piece. The URL is read on click, never during render, so the page still
 * prerenders. When the Clipboard API is missing or refuses, the URL appears in a
 * read-only input instead, selected for a manual copy.
 */
export function ShareLink() {
  const [state, setState] = useState<CopyState>('idle')
  const [href, setHref] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  // A click's copy can settle after a newer click; only the latest one may win.
  const latest = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The input is the whole manual-copy affordance, so it must be ready to type over.
  useEffect(() => {
    if (state !== 'manual') return
    input.current?.focus()
    input.current?.select()
  }, [state])

  const onClick = async () => {
    const page = window.location.href
    const click = ++latest.current

    window.clearTimeout(timer.current)
    timer.current = undefined
    setState('idle')

    const result = await copyLink(page, navigator.clipboard)
    if (click !== latest.current) return

    if (result === 'manual') {
      setHref(page)
      setState('manual')
      return
    }

    setState('copied')
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setState('idle')
    }, COPIED_MS)
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void onClick()}
          className="min-h-11 rounded-md border border-neutral-300 bg-white px-3 font-medium text-neutral-900"
        >
          Salin tautan
        </button>
        {state === 'copied' && (
          <p role="status" className="text-sm text-neutral-600">
            Tautan disalin
          </p>
        )}
      </div>
      {state === 'manual' && (
        <input
          ref={input}
          readOnly
          aria-label="Tautan halaman"
          value={href}
          className="mt-3 min-h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900"
        />
      )}
    </div>
  )
}
