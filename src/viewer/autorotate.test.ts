import { describe, expect, it } from 'vitest'
import { AUTOROTATE_IDLE_MS, AUTOROTATE_START_MS, shouldAutorotate } from './autorotate'
import type { AutorotateState } from './autorotate'

const base: AutorotateState = {
  sinceFrameMs: AUTOROTATE_START_MS,
  sinceInputMs: null,
  selected: false,
  hidden: false,
  reducedMotion: false,
}

describe('shouldAutorotate', () => {
  it('waits for the model to have drawn a frame', () => {
    expect(shouldAutorotate({ ...base, sinceFrameMs: null })).toBe(false)
  })

  it('turns from two seconds after the first frame', () => {
    expect(shouldAutorotate({ ...base, sinceFrameMs: AUTOROTATE_START_MS - 1 })).toBe(false)
    expect(shouldAutorotate({ ...base, sinceFrameMs: AUTOROTATE_START_MS })).toBe(true)
  })

  it('waits five seconds after the last input, however long the frame has been up', () => {
    expect(
      shouldAutorotate({ ...base, sinceFrameMs: 60_000, sinceInputMs: AUTOROTATE_IDLE_MS - 1 }),
    ).toBe(false)
    expect(shouldAutorotate({ ...base, sinceFrameMs: 60_000, sinceInputMs: AUTOROTATE_IDLE_MS })).toBe(true)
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
