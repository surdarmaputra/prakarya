import { describe, expect, it } from 'vitest'
import { defaultParams, getIdea } from './index'
import { mejaBuku } from './meja-buku'

const parts = mejaBuku.parts(defaultParams(mejaBuku), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

describe('mejaBuku', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('top').size).toEqual([600, 10, 300])
    expect(part('side').size).toEqual([10, 290, 300])
    expect(part('back').size).toEqual([580, 290, 5])
  })

  it('keeps every size an integer millimetre', () => {
    const odd = mejaBuku.parts({ w: 601.4, d: 301.6, h: 299.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('top').placements[0].assembled.pos).toEqual([0, 295, 0])
    expect(part('side').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-295, 145, 0],
      [295, 145, 0],
    ])
    expect(part('back').placements[0].assembled.pos).toEqual([0, 145, -147.5])
  })

  it('explodes every piece at least 150 mm outward', () => {
    for (const item of parts) {
      for (const { assembled, exploded } of item.placements) {
        const distance = Math.hypot(
          exploded.pos[0] - assembled.pos[0],
          exploded.pos[1] - assembled.pos[1],
          exploded.pos[2] - assembled.pos[2],
        )
        expect(distance).toBeGreaterThanOrEqual(150)
      }
    }
  })
})

describe('ideas registry', () => {
  it('finds meja-buku by slug', () => {
    expect(getIdea('meja-buku')).toBe(mejaBuku)
  })

  it('returns undefined for an unknown slug', () => {
    expect(getIdea('nope')).toBeUndefined()
  })
})
