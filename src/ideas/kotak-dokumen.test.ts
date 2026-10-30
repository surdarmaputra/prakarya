import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { defaultParams, getIdea } from './index'
import { kotakDokumen } from './kotak-dokumen'

const parts = kotakDokumen.parts(defaultParams(kotakDokumen), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

describe('kotakDokumen', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('base').size).toEqual([360, 5, 100])
    expect(part('wall').size).toEqual([360, 240, 10])
    expect(part('end').size).toEqual([5, 215, 100])
    expect(part('lid').size).toEqual([400, 5, 160])
    expect(part('lip').size).toEqual([310, 20, 5])
  })

  it('keeps every size an integer millimetre', () => {
    const odd = kotakDokumen.parts({ w: 401.4, d: 159.6, h: 239.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('base').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 22.5, 0]])
    expect(part('wall').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 120, -55],
      [0, 120, 55],
    ])
    expect(part('end').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-157.5, 132.5, 0],
      [157.5, 132.5, 0],
    ])
    expect(part('lid').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 242.5, 0]])
    expect(part('lip').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 230, -47.5],
      [0, 230, 47.5],
    ])
  })

  it('gives the base its wall tabs and the end slots', () => {
    expect(part('base').features).toEqual([
      { kind: 'tab', joint: 'base-wall', at: [-90, 0, -55], size: [40, 5, 10] },
      { kind: 'tab', joint: 'base-wall', at: [90, 0, -55], size: [40, 5, 10] },
      { kind: 'tab', joint: 'base-wall', at: [-90, 0, 55], size: [40, 5, 10] },
      { kind: 'tab', joint: 'base-wall', at: [90, 0, 55], size: [40, 5, 10] },
      { kind: 'slot', joint: 'end-base', at: [-157.5, 0, 0], size: [5, 5, 20] },
      { kind: 'slot', joint: 'end-base', at: [157.5, 0, 0], size: [5, 5, 20] },
    ])
  })

  it('gives the long walls their base slots and the end notches', () => {
    expect(part('wall').features).toEqual([
      { kind: 'slot', joint: 'base-wall', at: [-90, -97.5, 0], size: [40, 5, 10] },
      { kind: 'slot', joint: 'base-wall', at: [90, -97.5, 0], size: [40, 5, 10] },
      { kind: 'slot', joint: 'end-wall', at: [-157.5, 66, 0], size: [5, 108, 10] },
      { kind: 'slot', joint: 'end-wall', at: [157.5, 66, 0], size: [5, 108, 10] },
    ])
  })

  it('gives the end walls their base tab and both wall tabs', () => {
    expect(part('end').features).toEqual([
      { kind: 'tab', joint: 'end-base', at: [0, -110, 0], size: [5, 5, 20] },
      { kind: 'tab', joint: 'end-wall', at: [0, 53.5, -55], size: [5, 108, 10] },
      { kind: 'tab', joint: 'end-wall', at: [0, 53.5, 55], size: [5, 108, 10] },
    ])
  })

  it('gives the lid four lip slots and every lip two lid tabs', () => {
    expect(part('lid').features).toEqual([
      { kind: 'slot', joint: 'lip-lid', at: [-78, 0, -47.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [-78, 0, 47.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [78, 0, -47.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [78, 0, 47.5], size: [40, 5, 5] },
    ])
    expect(part('lip').features).toEqual([
      { kind: 'tab', joint: 'lip-lid', at: [-78, 12.5, 0], size: [40, 5, 5] },
      { kind: 'tab', joint: 'lip-lid', at: [78, 12.5, 0], size: [40, 5, 5] },
    ])
  })

  it('hangs the base in the walls, then the ends on the base, then the lips on the lid', () => {
    expect(kotakDokumen.joints).toEqual([
      {
        id: 'base-wall',
        method: 'tab-slot',
        a: 'base',
        b: 'wall',
        step: 2,
        text: 'Lidah di kedua tepi panjang Alas masuk ke celah tertutup di bagian bawah Dinding panjang. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
      },
      {
        id: 'end-base',
        method: 'tab-slot',
        a: 'end',
        b: 'base',
        step: 3,
        text: 'Lidah di tepi bawah Dinding ujung masuk ke celah Alas, sehingga dinding ujung berdiri di atas Alas.',
      },
      {
        id: 'end-wall',
        method: 'tab-slot',
        a: 'end',
        b: 'wall',
        step: 3,
        text: 'Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci.',
      },
      {
        id: 'lip-lid',
        method: 'tab-slot',
        a: 'lip',
        b: 'lid',
        step: 4,
        text: 'Tancapkan lidah Bibir tutup ke celah Tutup sampai rata dengan permukaan atasnya. Beri setitik lem agar bibir tidak lepas saat tutup sering dibuka.',
      },
    ])
  })

  it('explodes every piece at least 150 mm outward and keeps the base put', () => {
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
      const wall = kotakDokumen
        .parts(defaultParams(kotakDokumen), thickness)
        .find((candidate) => candidate.id === 'wall')
      if (!wall) throw new Error('missing part wall')
      const slots = wall.features.filter(
        (feature) => feature.kind === 'slot' && feature.joint === 'base-wall',
      )
      expect(slots.length).toBe(2)
      for (const { assembled } of wall.placements) {
        const wallBottom = assembled.pos[1] - wall.size[1] / 2
        for (const slot of slots) {
          const slotBottom = assembled.pos[1] + slot.at[1] - slot.size[1] / 2
          expect(slotBottom - wallBottom, `slot at ${slot.at} on ${thickness} mm`).toBeGreaterThan(0)
        }
      }
    }
  })

  it('gives the walls and the base their layer counts, the walls highest on thin cardboard', () => {
    for (const [thickness, layers] of [
      [2, [3, 2]],
      [5, [1, 2]],
    ] as const) {
      const pieces = fit(kotakDokumen, defaultParams(kotakDokumen), { ...DEFAULT_STOCK, thickness }).pieces
      expect(pieces.find((candidate) => candidate.partId === 'base')?.layers, `base at ${thickness} mm`).toBe(layers[0])
      expect(pieces.find((candidate) => candidate.partId === 'wall')?.layers, `wall at ${thickness} mm`).toBe(layers[1])
    }
  })

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(kotakDokumen, defaultParams(kotakDokumen), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    const piece = (id: string) => result.pieces.find((candidate) => candidate.partId === id)
    expect(piece('base')?.cutSize).toEqual([360, 5, 120])
    expect(piece('base')?.layers).toBe(1)
    expect(piece('wall')?.cutSize).toEqual([360, 240, 10])
    expect(piece('wall')?.layers).toBe(2)
    expect(piece('end')?.cutSize).toEqual([5, 220, 120])
    expect(piece('end')?.layers).toBe(1)
    expect(piece('lid')?.cutSize).toEqual([400, 5, 160])
    expect(piece('lid')?.layers).toBe(1)
    expect(piece('lip')?.cutSize).toEqual([310, 25, 5])
    expect(piece('lip')?.layers).toBe(1)
  })
})

describe('ideas registry', () => {
  it('registers kotak-dokumen as a draft', () => {
    expect(getIdea('kotak-dokumen')).toBe(kotakDokumen)
  })
})
