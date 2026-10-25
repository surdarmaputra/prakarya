// Dynamic import is required: these tests swap `localStorage` before the store
// module initialises its persist storage.
import { afterEach, expect, test, vi } from 'vitest'
import type { Stock } from '~/fit/types'

const savedLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

afterEach(() => {
  if (savedLocalStorage) Object.defineProperty(globalThis, 'localStorage', savedLocalStorage)
  else Reflect.deleteProperty(globalThis, 'localStorage')
  vi.restoreAllMocks()
  vi.resetModules()
})

function blockLocalStorage() {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('storage blocked')
    },
  })
}

class MemoryStorage {
  private readonly data = new Map<string, string>()

  getItem(key: string) {
    return this.data.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.data.set(key, value)
  }

  removeItem(key: string) {
    this.data.delete(key)
  }
}

test('blocked localStorage falls back to the default stock without console noise', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  blockLocalStorage()
  vi.resetModules()

  const { DEFAULT_STOCK, useStock } = await import('./store')
  await useStock.persist.rehydrate()

  expect(useStock.getState().stock).toEqual(DEFAULT_STOCK)
  expect(DEFAULT_STOCK).toEqual({ minSheet: [300, 200], maxSheet: [800, 600], thickness: 5 })
  expect(errorSpy).not.toHaveBeenCalled()
})

test('blocked localStorage still accepts a new stock in memory', async () => {
  blockLocalStorage()
  vi.resetModules()

  const { useStock } = await import('./store')
  const next: Stock = { minSheet: [250, 180], maxSheet: [700, 500], thickness: 3 }

  expect(() => useStock.getState().setStock(next)).not.toThrow()
  expect(useStock.getState().stock).toEqual(next)
})

test('hydration replaces the defaults with the stored stock', async () => {
  const stored: Stock = { minSheet: [400, 250], maxSheet: [700, 500], thickness: 8 }
  const storage = new MemoryStorage()
  storage.setItem('prakarya.stock.v1', JSON.stringify({ state: { stock: stored }, version: 0 }))
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  vi.resetModules()

  const { DEFAULT_STOCK, useStock } = await import('./store')

  expect(useStock.getState().stock).toEqual(DEFAULT_STOCK)
  await useStock.persist.rehydrate()
  expect(useStock.getState().stock).toEqual(stored)
})
