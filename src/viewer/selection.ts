import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback } from 'react'
import type { FitPiece } from '~/fit/types'

/**
 * The mesh the visitor tapped, by `MeshInstance` key, read from and written to
 * the `part` search param so a reload or a shared link focuses the same piece.
 * `replace` keeps one history entry: one tap is not one navigation step.
 * Works on both the Indonesian and English Idea routes.
 */
export function useSelection(): { selectedKey: string | null; select: (key: string | null) => void } {
  const search = useSearch({ strict: false })
  const navigate = useNavigate()

  const part = search.part
  const selectedKey = typeof part === 'string' && part.length > 0 ? part : null
  const select = useCallback(
    (key: string | null) =>
      void navigate({
        to: '.',
        search: (prev) => ({ ...prev, part: key ?? undefined }),
        replace: true,
        // The router restores scroll on navigation; a tap must not jump the page.
        resetScroll: false,
      }),
    [navigate],
  )

  return { selectedKey, select }
}

/**
 * The Fit piece behind a mesh key: `top-2.1` is the second placement of piece
 * `top-2`. The panel and the stale-key prune both work at piece level.
 */
export function pieceIdOf(key: string): string {
  const dot = key.lastIndexOf('.')
  return dot === -1 ? key : key.slice(0, dot)
}

/**
 * Whether `key` still names a mesh of this Fit: `<piece id>.<i>` for a piece in
 * `pieces`, with `i` a placement index. A Stock change can split a piece, which
 * turns the selected `top.0` into `top-1`/`top-2` and leaves the key stale.
 */
export function hasMesh(pieces: FitPiece[], key: string): boolean {
  const match = /^(.+)\.(\d+)$/.exec(key)
  if (!match) return false

  const piece = pieces.find((candidate) => candidate.id === match[1])
  const index = Number(match[2])
  return piece !== undefined && index < piece.placements.length
}
