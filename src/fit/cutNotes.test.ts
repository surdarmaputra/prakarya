import { describe, expect, it } from 'vitest'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { cutNotes } from './cutNotes'
import { fit } from './fit'
import type { FitPiece, Stock } from './types'

const stock: Stock = { minSheet: [300, 200], maxSheet: [800, 600], thickness: 5 }

function notesOf(partId: string): string[] {
  const piece = fit(mejaBuku, defaultParams(mejaBuku), stock).pieces.find(
    (candidate) => candidate.partId === partId,
  )
  if (!piece) throw new Error(`no piece for ${partId}`)
  return cutNotes(piece)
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
    expect(notesOf('side')).toEqual([
      '2 lidah 40 × 10 mm di tepi atas, 55 mm dari tepi belakang/depan',
      '2 celah 40 × 5 mm, 52 mm dari tepi bawah/atas dan 20 mm dari tepi belakang',
    ])
  })

  it('groups the top slots by their edge distances', () => {
    expect(notesOf('top')).toEqual([
      '4 celah 10 × 40 mm, 20 mm dari tepi kiri/kanan dan 55 mm dari tepi belakang/depan',
    ])
  })

  it('measures a tab along the edge it sits on', () => {
    expect(notesOf('back')).toEqual([
      '4 lidah 40 × 10 mm di tepi kiri/kanan, 52 mm dari tepi bawah/atas',
    ])
  })

  it('names a slot that touches an edge a takik', () => {
    const pieceWithNotch = piece({
      features: [{ kind: 'slot', joint: 'j', at: [0, 0, 90], size: [40, 5, 20] }],
    })

    expect(cutNotes(pieceWithNotch)).toEqual([
      '1 takik 40 × 20 mm di tepi depan, 130 mm dari tepi kiri',
    ])
  })
})
