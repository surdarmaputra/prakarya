import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { defaultParams, getIdea } from './index'
import { kotakPerkakas } from './kotak-perkakas'

const parts = kotakPerkakas.parts(defaultParams(kotakPerkakas), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

describe('kotakPerkakas', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('end').size).toEqual([10, 240, 200])
    expect(part('base').size).toEqual([380, 10, 200])
    expect(part('wall').size).toEqual([380, 90, 5])
    expect(part('handle').size).toEqual([380, 40, 10])
  })

  it('keeps every size an integer millimetre', () => {
    const odd = kotakPerkakas.parts({ w: 401.4, d: 151.6, h: 119.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('end').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-195, 120, 0],
      [195, 120, 0],
    ])
    expect(part('base').placements[0].assembled.pos).toEqual([0, 25, 0])
    expect(part('wall').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 75, -77.5],
      [0, 75, 77.5],
    ])
    expect(part('handle').placements[0].assembled.pos).toEqual([0, 200, 0])
  })

  it('gives each end wall the base, long wall and grip slots', () => {
    expect(part('end').features).toEqual([
      { kind: 'slot', joint: 'base-end', at: [0, -95, -50], size: [10, 10, 40] },
      { kind: 'slot', joint: 'base-end', at: [0, -95, 50], size: [10, 10, 40] },
      { kind: 'slot', joint: 'wall-end', at: [0, -45, -77.5], size: [10, 45, 5] },
      { kind: 'slot', joint: 'wall-end', at: [0, -45, 77.5], size: [10, 45, 5] },
      { kind: 'slot', joint: 'handle-end', at: [0, 80, 0], size: [10, 20, 10] },
    ])
  })

  it('gives the base its four end-wall tabs', () => {
    expect(part('base').features).toEqual([
      { kind: 'tab', joint: 'base-end', at: [-195, 0, -50], size: [10, 10, 40] },
      { kind: 'tab', joint: 'base-end', at: [-195, 0, 50], size: [10, 10, 40] },
      { kind: 'tab', joint: 'base-end', at: [195, 0, -50], size: [10, 10, 40] },
      { kind: 'tab', joint: 'base-end', at: [195, 0, 50], size: [10, 10, 40] },
    ])
  })

  it('gives every long wall and the grip two end-wall tabs', () => {
    expect(part('wall').features).toEqual([
      { kind: 'tab', joint: 'wall-end', at: [-195, 0, 0], size: [10, 45, 5] },
      { kind: 'tab', joint: 'wall-end', at: [195, 0, 0], size: [10, 45, 5] },
    ])
    expect(part('handle').features).toEqual([
      { kind: 'tab', joint: 'handle-end', at: [-195, 0, 0], size: [10, 20, 10] },
      { kind: 'tab', joint: 'handle-end', at: [195, 0, 0], size: [10, 20, 10] },
    ])
  })

  it('locks the base, then the walls, then the grip on the end walls', () => {
    expect(kotakPerkakas.joints).toEqual([
      {
        id: 'base-end',
        method: 'tab-slot',
        a: 'base',
        b: 'end',
        step: 2,
        text: 'Lidah di kedua ujung Alas masuk ke celah Dinding ujung. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
      },
      {
        id: 'wall-end',
        method: 'tab-slot',
        a: 'wall',
        b: 'end',
        step: 3,
        text: 'Lidah di kedua ujung Dinding panjang masuk ke celah Dinding ujung dan menahan isi kotak agar tidak keluar.',
      },
      {
        id: 'handle-end',
        method: 'tab-slot',
        a: 'handle',
        b: 'end',
        step: 4,
        text: 'Lidah di kedua ujung Gagang masuk ke celah teratas Dinding ujung. Gagang menyatukan kedua Dinding ujung; beri setitik lem pada lidahnya bila kotak sering dibawa dalam keadaan penuh.',
      },
    ])
  })

  it('hangs the base above the floor and explodes every other piece at least 150 mm', () => {
    expect(part('base').placements[0].assembled.pos[1]).toBe(25)
    for (const item of parts) {
      for (const { assembled, exploded } of item.placements) {
        const distance = Math.hypot(
          exploded.pos[0] - assembled.pos[0],
          exploded.pos[1] - assembled.pos[1],
          exploded.pos[2] - assembled.pos[2],
        )
        if (item.id === 'base') expect(distance).toBe(0)
        else expect(distance).toBeGreaterThanOrEqual(150)
      }
    }
  })

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(kotakPerkakas, defaultParams(kotakPerkakas), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    expect(result.pieces.map((piece) => [piece.partId, piece.cutSize, piece.layers])).toEqual([
      ['end', [10, 240, 200], 2],
      ['base', [400, 10, 200], 2],
      ['wall', [400, 90, 5], 1],
      ['handle', [400, 40, 10], 2],
    ])
  })
})

describe('ideas registry', () => {
  it('registers kotak-perkakas as a draft', () => {
    expect(getIdea('kotak-perkakas')).toBe(kotakPerkakas)
  })
})
