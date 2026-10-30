import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { defaultParams, getIdea } from './index'
import { kotakSnack } from './kotak-snack'

const parts = kotakSnack.parts(defaultParams(kotakSnack), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

/** Coordinates to 0.01 mm, because the divider sits on a fractional `dx`. */
function rounded(id: string) {
  return part(id).features.map((feature) => ({
    ...feature,
    at: feature.at.map((value) => Math.round(value * 100) / 100),
  }))
}

describe('kotakSnack', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('base').size).toEqual([300, 10, 180])
    expect(part('wall').size).toEqual([260, 70, 5])
    expect(part('end').size).toEqual([5, 70, 130])
    expect(part('divider').size).toEqual([5, 70, 130])
  })

  it('keeps every size an integer millimetre', () => {
    const odd = kotakSnack.parts({ w: 301.4, d: 180.6, h: 79.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('base').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 5, 0]])
    expect(part('wall').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 45, -67.5],
      [0, 45, 67.5],
    ])
    expect(part('end').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-107.5, 45, 0],
      [107.5, 45, 0],
    ])

    const dividers = part('divider').placements.map((placement) => placement.assembled.pos)
    expect(dividers[0][0]).toBeCloseTo(-35.83, 2)
    expect(dividers[0][1]).toBe(45)
    expect(dividers[0][2]).toBe(0)
    expect(dividers[1][0]).toBeCloseTo(35.83, 2)
  })

  it('slots the base for the walls, the end walls and the dividers', () => {
    expect(rounded('base')).toEqual([
      { kind: 'slot', joint: 'wall-base', at: [-65, 0, -67.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [-65, 0, 67.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [65, 0, -67.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [65, 0, 67.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'end-base', at: [-107.5, 0, 0], size: [5, 10, 40] },
      { kind: 'slot', joint: 'end-base', at: [107.5, 0, 0], size: [5, 10, 40] },
      { kind: 'slot', joint: 'divider-base', at: [-35.83, 0, 0], size: [5, 10, 40] },
      { kind: 'slot', joint: 'divider-base', at: [35.83, 0, 0], size: [5, 10, 40] },
    ])
  })

  it('gives each long wall two base tabs and the notches at both top edges', () => {
    expect(rounded('wall')).toEqual([
      { kind: 'tab', joint: 'wall-base', at: [-65, -40, 0], size: [40, 10, 5] },
      { kind: 'tab', joint: 'wall-base', at: [65, -40, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'end-wall', at: [-107.5, 17.5, 0], size: [5, 35, 5] },
      { kind: 'slot', joint: 'end-wall', at: [107.5, 17.5, 0], size: [5, 35, 5] },
      { kind: 'slot', joint: 'divider-wall', at: [-35.83, 17.5, 0], size: [5, 35, 5] },
      { kind: 'slot', joint: 'divider-wall', at: [35.83, 17.5, 0], size: [5, 35, 5] },
    ])
  })

  it('gives each end wall one base tab and two wall tabs', () => {
    expect(rounded('end')).toEqual([
      { kind: 'tab', joint: 'end-base', at: [0, -40, 0], size: [5, 10, 40] },
      { kind: 'tab', joint: 'end-wall', at: [0, 17.5, -67.5], size: [5, 35, 5] },
      { kind: 'tab', joint: 'end-wall', at: [0, 17.5, 67.5], size: [5, 35, 5] },
    ])
  })

  it('gives each divider one base tab and two wall tabs', () => {
    expect(rounded('divider')).toEqual([
      { kind: 'tab', joint: 'divider-base', at: [0, -40, 0], size: [5, 10, 40] },
      { kind: 'tab', joint: 'divider-wall', at: [0, 17.5, -67.5], size: [5, 35, 5] },
      { kind: 'tab', joint: 'divider-wall', at: [0, 17.5, 67.5], size: [5, 35, 5] },
    ])
  })

  it('locks the walls on the base, then the dividers on the base and the walls', () => {
    expect(kotakSnack.joints).toEqual([
      {
        id: 'wall-base',
        method: 'tab-slot',
        a: 'wall',
        b: 'base',
        step: 2,
        text: 'Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat.',
      },
      {
        id: 'end-base',
        method: 'tab-slot',
        a: 'end',
        b: 'base',
        step: 2,
        text: 'Lidah di tepi bawah Dinding ujung masuk ke celah Alas.',
      },
      {
        id: 'end-wall',
        method: 'tab-slot',
        a: 'end',
        b: 'wall',
        step: 2,
        text: 'Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci.',
      },
      {
        id: 'divider-base',
        method: 'tab-slot',
        a: 'divider',
        b: 'base',
        step: 3,
        text: 'Lidah di tepi bawah Sekat masuk ke celah Alas.',
      },
      {
        id: 'divider-wall',
        method: 'tab-slot',
        a: 'divider',
        b: 'wall',
        step: 3,
        text: 'Lidah di kedua sisi Sekat masuk ke takik Dinding panjang, sehingga Sekat ikut menahan dinding tetap tegak.',
      },
    ])
  })

  it('explodes the base never and every other piece at least 150 mm', () => {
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

  it('gives the base more layers on thin cardboard, never fewer than two', () => {
    for (const [thickness, layers] of [
      [2, 3],
      [5, 2],
    ] as const) {
      const pieces = fit(kotakSnack, defaultParams(kotakSnack), { ...DEFAULT_STOCK, thickness }).pieces
      expect(pieces.find((candidate) => candidate.partId === 'base')?.layers, `base at ${thickness} mm`).toBe(layers)
    }
  })

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(kotakSnack, defaultParams(kotakSnack), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    const piece = (id: string) => result.pieces.find((candidate) => candidate.partId === id)
    expect(piece('base')?.cutSize).toEqual([300, 10, 180])
    expect(piece('base')?.layers).toBe(2)
    expect(piece('wall')?.cutSize).toEqual([260, 80, 5])
    expect(piece('wall')?.layers).toBe(1)
    expect(piece('end')?.cutSize).toEqual([5, 80, 140])
    expect(piece('end')?.layers).toBe(1)
    expect(piece('divider')?.cutSize).toEqual([5, 80, 140])
    expect(piece('divider')?.layers).toBe(1)
  })
})

describe('ideas registry', () => {
  it('registers kotak-snack as a draft', () => {
    expect(getIdea('kotak-snack')).toBe(kotakSnack)
  })
})
