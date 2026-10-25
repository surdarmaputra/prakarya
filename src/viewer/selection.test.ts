import { beforeEach, describe, expect, it } from 'vitest'
import { calloutText } from './Callout'
import { pieceIdOf, useSelection } from './selection'

describe('useSelection', () => {
  beforeEach(() => useSelection.getState().select(null))

  it('starts with nothing selected', () => {
    expect(useSelection.getState().selectedKey).toBeNull()
  })

  it('selects a mesh key', () => {
    useSelection.getState().select('top#0')

    expect(useSelection.getState().selectedKey).toBe('top#0')
  })

  it('replaces the selection when another mesh is tapped', () => {
    useSelection.getState().select('top#0')
    useSelection.getState().select('side#1')

    expect(useSelection.getState().selectedKey).toBe('side#1')
  })

  it('clears the selection', () => {
    useSelection.getState().select('top#0')
    useSelection.getState().select(null)

    expect(useSelection.getState().selectedKey).toBeNull()
  })
})

describe('pieceIdOf', () => {
  it('drops the placement index from a mesh key', () => {
    expect(pieceIdOf('top-2#1')).toBe('top-2')
  })
})

describe('calloutText', () => {
  it('writes a piece size longest side first, in millimetres', () => {
    expect(calloutText([10, 290, 300])).toBe('300 × 290 × 10 mm')
  })

  it('keeps the Fit size of a default meja-buku top', () => {
    expect(calloutText([600, 10, 300])).toBe('600 × 300 × 10 mm')
  })
})
