import { describe, expect, it } from 'vitest'
import type { Locale } from '~/i18n/locale'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { cutNotes } from './cutNotes'
import { fit } from './fit'
import type { FitPiece, Stock } from './types'

const stock: Stock = { minSheet: [300, 200], maxSheet: [800, 600], thickness: 5 }

function notesOf(partId: string, locale: Locale): string[] {
  const piece = fit(mejaBuku, defaultParams(mejaBuku), stock).pieces.find(
    (candidate) => candidate.partId === partId,
  )
  if (!piece) throw new Error(`no piece for ${partId}`)
  return cutNotes(piece, locale)
}

function piece(overrides: Partial<FitPiece>): FitPiece {
  return {
    id: 'p',
    partId: 'p',
    label: 'P',
    size: [300, 5, 200],
    cutSize: [300, 5, 200],
    features: [],
    layers: 1,
    qty: 1,
    step: 1,
    placements: [],
    offset: [0, 0, 0],
    index: 0,
    of: 1,
    needsLargeSheet: false,
    ...overrides,
  }
}

describe('cutNotes', () => {
  it('names the tabs and the slots of a side', () => {
    expect(notesOf('side', 'id')).toEqual([
      '2 lidah 40 × 10 mm di tepi atas, 55 mm dari tepi belakang/depan',
      '2 celah 40 × 5 mm, 52 mm dari tepi bawah/atas dan 20 mm dari tepi belakang',
    ])
    expect(notesOf('side', 'en')).toEqual([
      '2 tabs 40 × 10 mm on the top edge, 55 mm from the back/front edge',
      '2 slots 40 × 5 mm, 52 mm from the bottom/top edge and 20 mm from the back edge',
    ])
  })

  it('groups the top slots by their edge distances', () => {
    expect(notesOf('top', 'id')).toEqual([
      '4 celah 10 × 40 mm, 20 mm dari tepi kiri/kanan dan 55 mm dari tepi belakang/depan',
    ])
    expect(notesOf('top', 'en')).toEqual([
      '4 slots 10 × 40 mm, 20 mm from the left/right edge and 55 mm from the back/front edge',
    ])
  })

  it('measures a tab along the edge it sits on', () => {
    expect(notesOf('back', 'id')).toEqual([
      '4 lidah 40 × 10 mm di tepi kiri/kanan, 52 mm dari tepi bawah/atas',
    ])
    expect(notesOf('back', 'en')).toEqual([
      '4 tabs 40 × 10 mm on the left/right edge, 52 mm from the bottom/top edge',
    ])
  })

  it('names a slot that touches an edge a takik', () => {
    const pieceWithNotch = piece({
      features: [{ kind: 'slot', joint: 'j', at: [0, 0, 90], size: [40, 5, 20] }],
    })

    expect(cutNotes(pieceWithNotch, 'id')).toEqual([
      '1 takik 40 × 20 mm di tepi depan, 130 mm dari tepi kiri',
    ])
    expect(cutNotes(pieceWithNotch, 'en')).toEqual([
      '1 notch 40 × 20 mm on the front edge, 130 mm from the left edge',
    ])
  })

  it('uses singular words for one feature in English', () => {
    const singleTab = piece({
      features: [{ kind: 'tab', joint: 'j', at: [0, 0, 100], size: [40, 5, 20] }],
    })
    const singleSlot = piece({
      features: [{ kind: 'slot', joint: 'j', at: [0, 0, 0], size: [40, 5, 20] }],
    })
    const cornerNotch = piece({
      features: [{ kind: 'slot', joint: 'j', at: [130, 0, 90], size: [40, 5, 20] }],
    })

    expect(cutNotes(singleTab, 'en')).toEqual([
      '1 tab 40 × 20 mm on the front edge, 130 mm from the left edge',
    ])
    expect(cutNotes(singleSlot, 'en')).toEqual([
      '1 slot 40 × 20 mm, 130 mm from the left edge and 90 mm from the back edge',
    ])
    expect(cutNotes(cornerNotch, 'en')).toEqual([
      '1 notch 40 × 20 mm on the right edge and the front edge',
    ])
  })
})
