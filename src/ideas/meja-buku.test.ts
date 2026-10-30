import { describe, expect, it } from 'vitest'
import { layerCount } from '~/fit/fit'
import { rate } from '~/structure/rate'
import { defaultParams, getIdea } from './index'
import { mejaBuku } from './meja-buku'

const parts = mejaBuku.parts(defaultParams(mejaBuku), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

function layersAt(thickness: number) {
  const list = mejaBuku.parts(defaultParams(mejaBuku), thickness)
  const count = (id: string) => {
    const found = list.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`missing part ${id}`)
    return layerCount(found, thickness)
  }
  return { side: count('side'), top: count('top'), apron: count('apron'), back: count('back') }
}

describe('mejaBuku', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('top').size).toEqual([600, 10, 300])
    expect(part('side').size).toEqual([10, 290, 300])
    expect(part('back').size).toEqual([540, 290, 5])
  })

  it('adds layers on thin cardboard and keeps them on 5 mm', () => {
    expect(layersAt(2)).toEqual({ side: 2, top: 4, apron: 3, back: 2 })
    expect(layersAt(5)).toEqual({ side: 2, top: 2, apron: 2, back: 1 })
  })

  it('holds 5 kg at the defaults on every cardboard from 2 to 15 mm', () => {
    const params = defaultParams(mejaBuku)
    for (let thickness = 2; thickness <= 15; thickness++) {
      expect(rate(mejaBuku, params, thickness).kg, `${thickness} mm`).toBeGreaterThanOrEqual(5)
    }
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
      [-275, 145, 0],
      [275, 145, 0],
    ])
    expect(part('back').placements[0].assembled.pos).toEqual([0, 145, -127.5])
  })

  it('gives the sides their top tabs and back slots', () => {
    expect(part('side').features).toEqual([
      { kind: 'tab', joint: 'side-top', at: [0, 150, -75], size: [10, 10, 40] },
      { kind: 'tab', joint: 'side-top', at: [0, 150, 75], size: [10, 10, 40] },
      { kind: 'slot', joint: 'back-side', at: [0, -73, -127.5], size: [10, 40, 5] },
      { kind: 'slot', joint: 'back-side', at: [0, 73, -127.5], size: [10, 40, 5] },
    ])
  })

  it('gives the back its four side tabs', () => {
    expect(part('back').features).toEqual([
      { kind: 'tab', joint: 'back-side', at: [-275, -73, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [-275, 73, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [275, -73, 0], size: [10, 40, 5] },
      { kind: 'tab', joint: 'back-side', at: [275, 73, 0], size: [10, 40, 5] },
    ])
  })

  it('gives the top its four side slots', () => {
    expect(part('top').features).toEqual([
      { kind: 'slot', joint: 'side-top', at: [-275, 0, -75], size: [10, 10, 40] },
      { kind: 'slot', joint: 'side-top', at: [-275, 0, 75], size: [10, 10, 40] },
      { kind: 'slot', joint: 'side-top', at: [275, 0, -75], size: [10, 10, 40] },
      { kind: 'slot', joint: 'side-top', at: [275, 0, 75], size: [10, 10, 40] },
    ])
  })

  it('locks the back on the sides, then the top on the sides', () => {
    expect(mejaBuku.joints).toEqual([
      {
        id: 'back-side',
        method: 'tab-slot',
        a: 'back',
        b: 'side',
        step: 2,
        text: 'Masukkan lidah di ujung kiri dan kanan Belakang ke celah pada tiap Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem.',
      },
      {
        id: 'side-top',
        method: 'tab-slot',
        a: 'side',
        b: 'top',
        step: 3,
        text: 'Tekan Atas ke bawah sampai lidah kedua Sisi masuk ke celahnya dan rata dengan permukaan Atas. Sambungan ini mengunci rangka tanpa lem; beri setitik lem pada lidah bila ingin permanen.',
      },
      {
        id: 'apron-top',
        method: 'glue',
        a: 'apron',
        b: 'top',
        step: 3,
        text: 'Rekatkan Penguat depan rata di bawah tepi depan Atas dengan lem sepanjang tepinya dan tunggu kering sebelum Atas dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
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
})

describe('ideas registry', () => {
  it('finds meja-buku by slug', () => {
    expect(getIdea('meja-buku')).toBe(mejaBuku)
  })

  it('returns undefined for an unknown slug', () => {
    expect(getIdea('nope')).toBeUndefined()
  })
})
