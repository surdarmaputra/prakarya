import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { StateStorage } from 'zustand/middleware'
import type { Stock } from '~/fit/types'

export const STOCK_STORAGE_KEY = 'prakarya.stock.v1'

export const DEFAULT_STOCK: Stock = {
  minSheet: [300, 200],
  maxSheet: [800, 600],
  thickness: 5,
}

type StockState = {
  stock: Stock
  setStock: (stock: Stock) => void
}

/** `localStorage` when the browser exposes it and allows access, otherwise undefined. */
function webStorage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

/**
 * Storage wrapper for zustand persist: blocked storage (private mode, disabled
 * cookies, no DOM at all) behaves like an empty storage instead of throwing.
 */
export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return webStorage()?.getItem(name) ?? null
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      webStorage()?.setItem(name, value)
    } catch {
      // Blocked storage: the in-memory store stays usable for this page view.
    }
  },
  removeItem: (name) => {
    try {
      webStorage()?.removeItem(name)
    } catch {
      // Blocked storage: nothing to remove.
    }
  },
}

export const useStock = create<StockState>()(
  persist(
    (set) => ({
      stock: DEFAULT_STOCK,
      setStock: (stock) => set({ stock }),
    }),
    {
      name: STOCK_STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ stock: state.stock }),
      skipHydration: true,
    },
  ),
)
