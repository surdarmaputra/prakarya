import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { rate } from '~/structure/rate'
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
    expect(part('end').size).toEqual([15, 240, 200])
    expect(part('base').size).toEqual([370, 5, 150])
    expect(part('wall').size).toEqual([370, 120, 5])
    expect(part('handle').size).toEqual([370, 80, 15])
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
      [-192.5, 120, 0],
      [192.5, 120, 0],
    ])
    expect(part('base').placements[0].assembled.pos).toEqual([0, 22.5, 0])
    expect(part('wall').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 60, -77.5],
      [0, 60, 77.5],
    ])
    expect(part('handle').placements[0].assembled.pos).toEqual([0, 180, 0])
  })

  it('gives each end wall the long wall and grip slots', () => {
    expect(part('end').features).toEqual([
      { kind: 'slot', joint: 'wall-end', at: [0, -60, -77.5], size: [15, 60, 5] },
      { kind: 'slot', joint: 'wall-end', at: [0, -60, 77.5], size: [15, 60, 5] },
      { kind: 'slot', joint: 'handle-end', at: [0, 60, 0], size: [15, 20, 15] },
    ])
  })

  it('gives the base three wall tabs on each long edge', () => {
    expect(part('base').features).toEqual([
      { kind: 'tab', joint: 'base-wall', at: [0, 0, -77.5], size: [40, 5, 5] },
      { kind: 'tab', joint: 'base-wall', at: [0, 0, 77.5], size: [40, 5, 5] },
      { kind: 'tab', joint: 'base-wall', at: [-123, 0, -77.5], size: [40, 5, 5] },
      { kind: 'tab', joint: 'base-wall', at: [-123, 0, 77.5], size: [40, 5, 5] },
      { kind: 'tab', joint: 'base-wall', at: [123, 0, -77.5], size: [40, 5, 5] },
      { kind: 'tab', joint: 'base-wall', at: [123, 0, 77.5], size: [40, 5, 5] },
    ])
  })

  it('gives every long wall three base slots and a tab at each end', () => {
    expect(part('wall').features).toEqual([
      { kind: 'slot', joint: 'base-wall', at: [0, -37.5, 0], size: [40, 5, 5] },
      { kind: 'slot', joint: 'base-wall', at: [-123, -37.5, 0], size: [40, 5, 5] },
      { kind: 'slot', joint: 'base-wall', at: [123, -37.5, 0], size: [40, 5, 5] },
      { kind: 'tab', joint: 'wall-end', at: [-192.5, 0, 0], size: [15, 60, 5] },
      { kind: 'tab', joint: 'wall-end', at: [192.5, 0, 0], size: [15, 60, 5] },
    ])
    expect(part('handle').features).toEqual([
      { kind: 'tab', joint: 'handle-end', at: [-192.5, 0, 0], size: [15, 20, 15] },
      { kind: 'tab', joint: 'handle-end', at: [192.5, 0, 0], size: [15, 20, 15] },
    ])
  })

  it('locks the base in the walls, then the walls on the ends, then the grip', () => {
    expect(kotakPerkakas.joints).toEqual([
      {
        id: 'base-wall',
        method: 'tab-slot',
        a: 'base',
        b: 'wall',
        step: 3,
        text: 'Lidah di kedua tepi panjang Alas masuk ke celah tertutup di bagian bawah Dinding panjang. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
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
    expect(part('base').placements[0].assembled.pos[1]).toBe(22.5)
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

  it('keeps wall material below every base-wall slot', () => {
    for (const thickness of [2, 5]) {
      const wall = kotakPerkakas
        .parts(defaultParams(kotakPerkakas), thickness)
        .find((candidate) => candidate.id === 'wall')
      if (!wall) throw new Error('missing part wall')
      const slots = wall.features.filter(
        (feature) => feature.kind === 'slot' && feature.joint === 'base-wall',
      )
      expect(slots.length).toBe(3)
      for (const { assembled } of wall.placements) {
        const wallBottom = assembled.pos[1] - wall.size[1] / 2
        for (const slot of slots) {
          const slotBottom = assembled.pos[1] + slot.at[1] - slot.size[1] / 2
          expect(slotBottom - wallBottom, `slot at ${slot.at} on ${thickness} mm`).toBeGreaterThan(0)
        }
      }
    }
  })

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(kotakPerkakas, defaultParams(kotakPerkakas), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    expect(result.pieces.map((piece) => [piece.partId, piece.cutSize, piece.layers])).toEqual([
      ['end', [15, 240, 200], 3],
      ['base', [370, 5, 160], 1],
      ['wall', [400, 120, 5], 1],
      ['handle', [400, 80, 15], 3],
    ])
  })

  it('numbers the steps ends, base, walls, handle', () => {
    expect(kotakPerkakas.steps.map((step) => [step.n, step.title])).toEqual([
      [1, 'Siapkan dinding ujung'],
      [2, 'Siapkan alas'],
      [3, 'Pasang dinding panjang'],
      [4, 'Pasang gagang'],
    ])
  })

  it('gives the handle and the ends one shared layer count, highest on thin cardboard', () => {
    for (const [thickness, layers] of [
      [2, 4],
      [5, 3],
    ] as const) {
      const pieces = fit(kotakPerkakas, defaultParams(kotakPerkakas), { ...DEFAULT_STOCK, thickness }).pieces
      const handle = pieces.find((candidate) => candidate.partId === 'handle')
      const end = pieces.find((candidate) => candidate.partId === 'end')
      expect(handle?.layers, `handle at ${thickness} mm`).toBe(layers)
      expect(end?.layers, `end at ${thickness} mm`).toBe(layers)
    }
  })

  it('holds its 3 kg target on every cardboard thickness', () => {
    for (let thickness = 2; thickness <= 15; thickness++) {
      const rating = rate(kotakPerkakas, defaultParams(kotakPerkakas), thickness)
      expect(rating.kg, `rating at ${thickness} mm`).toBeGreaterThanOrEqual(kotakPerkakas.targetKg)
    }
  })
})

describe('ideas registry', () => {
  it('registers kotak-perkakas as a draft', () => {
    expect(getIdea('kotak-perkakas')).toBe(kotakPerkakas)
  })
})
