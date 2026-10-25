import { create } from 'zustand'

type SelectionState = {
  selectedKey: string | null
  select: (key: string | null) => void
}

/**
 * The mesh the visitor tapped, by `MeshInstance` key. Not persisted and not in
 * the URL: the `part` search param arrives with P2's shareable state.
 */
export const useSelection = create<SelectionState>((set) => ({
  selectedKey: null,
  select: (selectedKey) => set({ selectedKey }),
}))

/**
 * The Fit piece behind a mesh key: `top-2#1` is the second placement of piece
 * `top-2`. The panel and the stale-key prune both work at piece level.
 */
export function pieceIdOf(key: string): string {
  return key.split('#')[0]
}
