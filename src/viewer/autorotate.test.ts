import { describe, expect, it } from 'vitest'
import { AUTOROTATE_IDLE_MS, shouldAutorotate } from './autorotate'
import type { AutorotateState } from './autorotate'

const base: AutorotateState = { idleMs: AUTOROTATE_IDLE_MS, selected: false, hidden: false, reducedMotion: false }

describe('shouldAutorotate', () => {
  it('turns once the idle time is reached', () => {
    expect(shouldAutorotate(base)).toBe(true)
  })

  it('waits while the Visitor is still active', () => {
    expect(shouldAutorotate({ ...base, idleMs: AUTOROTATE_IDLE_MS - 1 })).toBe(false)
  })

  it('does not turn while a piece is selected', () => {
    expect(shouldAutorotate({ ...base, selected: true })).toBe(false)
  })

  it('does not turn while the tab is hidden', () => {
    expect(shouldAutorotate({ ...base, hidden: true })).toBe(false)
  })

  it('does not turn when the Visitor prefers reduced motion', () => {
    expect(shouldAutorotate({ ...base, reducedMotion: true })).toBe(false)
  })
})
