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
