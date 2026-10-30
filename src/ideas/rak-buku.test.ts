import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import { layerCount } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { rate } from '~/structure/rate'
import { defaultParams, getIdea } from './index'
import { rakBuku } from './rak-buku'

const parts = rakBuku.parts(defaultParams(rakBuku), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

function layersAt(thickness: number) {
  const list = rakBuku.parts(defaultParams(rakBuku), thickness)
  const count = (id: string) => {
    const found = list.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`missing part ${id}`)
    return layerCount(found, thickness)
  }
  return { side: count('side'), lip: count('lip'), shelf: count('shelf'), back: count('back') }
}

describe('rakBuku', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('side').size).toEqual([10, 700, 250])
    expect(part('back').size).toEqual([580, 700, 5])
    expect(part('shelf').size).toEqual([580, 10, 225])
    expect(part('lip').size).toEqual([580, 60, 5])
  })

  it('adds layers on thin cardboard and keeps them on 5 mm', () => {
    expect(layersAt(2)).toEqual({ side: 3, lip: 2, shelf: 3, back: 2 })
    expect(layersAt(5)).toEqual({ side: 2, lip: 1, shelf: 2, back: 1 })
  })

  it('holds 6 kg at the defaults on every cardboard from 2 to 15 mm', () => {
    const params = defaultParams(rakBuku)
    for (let thickness = 2; thickness <= 15; thickness++) {
      expect(rate(rakBuku, params, thickness).kg, `${thickness} mm`).toBeGreaterThanOrEqual(6)
    }
  })

  it('keeps every size an integer millimetre', () => {
    const odd = rakBuku.parts({ w: 601.4, d: 251.6, h: 699.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('side').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-295, 350, 0],
      [295, 350, 0],
    ])
    expect(part('back').placements[0].assembled.pos).toEqual([0, 350, -102.5])
    expect(part('shelf').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 65, 12.5],
      [0, 350, 12.5],
      [0, 675, 12.5],
    ])
    expect(part('lip').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 30, 122.5],
      [0, 315, 122.5],
      [0, 640, 122.5],
    ])
  })

  it('gives each side the back slots and one closed slot per shelf end', () => {
    expect(part('side').features).toEqual([
      { kind: 'slot', joint: 'back-side', at: [0, -175, -102.5], size: [10, 40, 5] },
      { kind: 'slot', joint: 'back-side', at: [0, 175, -102.5], size: [10, 40, 5] },
      { kind: 'slot', joint: 'shelf-side', at: [0, -285, -43.5], size: [10, 10, 40] },
      { kind: 'slot', joint: 'shelf-side', at: [0, -285, 68.5], size: [10, 10, 40] },
      { kind: 'slot', joint: 'shelf-side', at: [0, 0, -43.5], size: [10, 10, 40] },
      { kind: 'slot', joint: 'shelf-side', at: [0, 0, 68.5], size: [10, 10, 40] },
      { kind: 'slot', joint: 'shelf-side', at: [0, 325, -43.5], size: [10, 10, 40] },
      { kind: 'slot', joint: 'shelf-side', at: [0, 325, 68.5], size: [10, 10, 40] },
    ])
  })

  it('gives the back its four side tabs and a slot for every shelf tab', () => {
    expect(part('back').features).toEqual([
      { kind: 'tab', joint: 'back-side', at: [-295, -175, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [-295, 175, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [295, -175, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [295, 175, 0], size: [10, 40, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [0, -285, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [580 / 3, -285, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [-580 / 3, -285, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [0, 0, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [580 / 3, 0, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [-580 / 3, 0, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [0, 325, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [580 / 3, 325, 0], size: [40, 10, 5] },
      { kind: 'slot', joint: 'shelf-back', at: [-580 / 3, 325, 0], size: [40, 10, 5] },
    ])
  })

  it('gives every shelf four side tabs and three back tabs', () => {
    expect(part('shelf').features).toEqual([
      { kind: 'tab', joint: 'shelf-side', at: [-295, 0, -56], size: [10, 10, 40] },
      { kind: 'tab', joint: 'shelf-side', at: [-295, 0, 56], size: [10, 10, 40] },
      { kind: 'tab', joint: 'shelf-side', at: [295, 0, -56], size: [10, 10, 40] },
      { kind: 'tab', joint: 'shelf-side', at: [295, 0, 56], size: [10, 10, 40] },
      { kind: 'tab', joint: 'shelf-back', at: [0, 0, -115], size: [40, 10, 5] },
      { kind: 'tab', joint: 'shelf-back', at: [580 / 3, 0, -115], size: [40, 10, 5] },
      { kind: 'tab', joint: 'shelf-back', at: [-580 / 3, 0, -115], size: [40, 10, 5] },
    ])
  })

  it('locks the back on the sides, then every shelf on the sides and the back, and glues its lip', () => {
    expect(rakBuku.joints).toEqual([
      {
        id: 'back-side',
        method: 'tab-slot',
        a: 'back',
        b: 'side',
        step: 2,
        text: 'Masukkan keempat lidah Belakang ke celah pada kedua Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem.',
      },
      {
        id: 'shelf-side',
        method: 'tab-slot',
        a: 'shelf',
        b: 'side',
        step: 3,
        text: 'Masukkan lidah di kedua ujung tiap Papan rak ke celah pada Sisi. Celah menahan papan sehingga tidak turun saat diberi buku, tanpa lem.',
      },
      {
        id: 'lip-shelf',
        method: 'glue',
        a: 'lip',
        b: 'shelf',
        step: 3,
        text: 'Rekatkan Penguat rak rata di bawah tepi depan tiap Papan rak dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
      },
      {
        id: 'shelf-back',
        method: 'tab-slot',
        a: 'shelf',
        b: 'back',
        step: 3,
        text: 'Masukkan ketiga lidah di tepi belakang tiap Papan rak ke celah pada Belakang sampai ujungnya rata dengan sisi luar. Celah menahan tepi belakang papan sehingga tidak turun, tanpa lem.',
      },
    ])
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

  it('fits the default kardus with the documented cut sizes and layers', () => {
    const result = fit(rakBuku, defaultParams(rakBuku), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    const piece = (id: string) => result.pieces.find((candidate) => candidate.partId === id)
    expect(piece('side')?.cutSize).toEqual([10, 700, 250])
    expect(piece('side')?.layers).toBe(2)
    expect(piece('back')?.cutSize).toEqual([600, 700, 5])
    expect(piece('back')?.layers).toBe(1)
    expect(piece('shelf')?.cutSize).toEqual([600, 10, 230])
    expect(piece('shelf')?.layers).toBe(2)
    expect(piece('lip')?.cutSize).toEqual([580, 60, 5])
    expect(piece('lip')?.layers).toBe(1)
  })
})

describe('ideas registry', () => {
  it('registers rak-buku as a draft', () => {
    expect(getIdea('rak-buku')).toBe(rakBuku)
  })
})
