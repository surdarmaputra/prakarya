import { afterEach, describe, expect, it, vi } from 'vitest'
import { hasWebGL } from './webgl'

/** Vitest runs in node, so `document.createElement` is stubbed with a probe canvas. */
function stubCanvas(getContext: () => unknown) {
  vi.stubGlobal('document', { createElement: () => ({ getContext }) })
}

describe('hasWebGL', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is true when the probe canvas yields a context', () => {
    stubCanvas(() => ({}))

    expect(hasWebGL()).toBe(true)
  })

  it('is false when the probe canvas yields no context', () => {
    stubCanvas(() => null)

    expect(hasWebGL()).toBe(false)
  })

  it('is false instead of throwing when creating a context throws', () => {
    stubCanvas(() => {
      throw new Error('WebGL is disabled')
    })

    expect(hasWebGL()).toBe(false)
  })
})
