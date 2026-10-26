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
    expect(part('base').size).toEqual([400, 10, 160])
    expect(part('wall').size).toEqual([360, 230, 5])
    expect(part('end').size).toEqual([5, 230, 110])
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
    expect(part('base').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 5, 0]])
    expect(part('wall').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 125, -57.5],
      [0, 125, 57.5],
    ])
    expect(part('end').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-157.5, 125, 0],
      [157.5, 125, 0],
    ])
    expect(part('lid').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 242.5, 0]])
    expect(part('lip').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 230, -52.5],
      [0, 230, 52.5],
    ])
  })

  it('gives the base the wall slots and the end slots', () => {
    expect(part('base').features).toEqual([
      { kind: 'slot', joint: 'wall-base', at: [-90, 0, -57.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [-90, 0, 57.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [90, 0, -57.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'wall-base', at: [90, 0, 57.5], size: [40, 10, 5] },
      { kind: 'slot', joint: 'end-base', at: [-157.5, 0, 0], size: [5, 10, 40] },
      { kind: 'slot', joint: 'end-base', at: [157.5, 0, 0], size: [5, 10, 40] },
    ])
  })

  it('gives the long walls their base tabs and the end notches', () => {
    expect(part('wall').features).toEqual([
      { kind: 'tab', joint: 'wall-base', at: [-90, -120, 0], size: [40, 10, 5] },
      { kind: 'tab', joint: 'wall-base', at: [90, -120, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'end-wall', at: [-157.5, 57.5, 0], size: [5, 115, 5] },
      { kind: 'slot', joint: 'end-wall', at: [157.5, 57.5, 0], size: [5, 115, 5] },
    ])
  })

  it('gives the end walls their base tab and both wall tabs', () => {
    expect(part('end').features).toEqual([
      { kind: 'tab', joint: 'end-base', at: [0, -120, 0], size: [5, 10, 40] },
      { kind: 'tab', joint: 'end-wall', at: [0, 57.5, -57.5], size: [5, 115, 5] },
      { kind: 'tab', joint: 'end-wall', at: [0, 57.5, 57.5], size: [5, 115, 5] },
    ])
  })

  it('gives the lid four lip slots and every lip two lid tabs', () => {
    expect(part('lid').features).toEqual([
      { kind: 'slot', joint: 'lip-lid', at: [-78, 0, -52.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [-78, 0, 52.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [78, 0, -52.5], size: [40, 5, 5] },
      { kind: 'slot', joint: 'lip-lid', at: [78, 0, 52.5], size: [40, 5, 5] },
    ])
    expect(part('lip').features).toEqual([
      { kind: 'tab', joint: 'lip-lid', at: [-78, 12.5, 0], size: [40, 5, 5] },
      { kind: 'tab', joint: 'lip-lid', at: [78, 12.5, 0], size: [40, 5, 5] },
    ])
  })

  it('locks the walls on the base, then the ends, then the lips on the lid', () => {
    expect(kotakDokumen.joints).toEqual([
      {
        id: 'wall-base',
        method: 'tab-slot',
        a: 'wall',
        b: 'base',
        step: 2,
        text: 'Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat. Beri setitik lem pada lidah bila kotak sering diangkat dalam keadaan penuh.',
      },
      {
        id: 'end-base',
        method: 'tab-slot',
        a: 'end',
        b: 'base',
        step: 3,
        text: 'Lidah di tepi bawah Dinding ujung masuk ke celah di tengah Alas.',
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

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(kotakDokumen, defaultParams(kotakDokumen), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    const piece = (id: string) => result.pieces.find((candidate) => candidate.partId === id)
    expect(piece('base')?.cutSize).toEqual([400, 10, 160])
    expect(piece('base')?.layers).toBe(2)
    expect(piece('wall')?.cutSize).toEqual([360, 240, 5])
    expect(piece('wall')?.layers).toBe(1)
    expect(piece('end')?.cutSize).toEqual([5, 240, 120])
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
