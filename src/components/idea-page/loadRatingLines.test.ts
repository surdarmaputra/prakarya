import { describe, expect, it } from 'vitest'
import type { Check, Joint, LoadRating, Member, Part } from '~/ideas/types'
import { belowTargetLine, checkLines } from './loadRatingLines'

const part = (id: string, label: string): Part => ({ id, label, size: [10, 10, 10], qty: 1, step: 1, placements: [], features: [] })
const joint = (id: string, a: string, b: string): Joint => ({ id, method: 'tab-slot', a, b, step: 3, text: '' })
const check = (member: Member, mode: Check['mode'], kg: number): Check => ({ member, mode, kg })
const rating = (checks: Check[]): LoadRating => ({
  kg: Math.min(...checks.map((entry) => entry.kg)),
  governing: checks[0],
  checks,
})

const plate = (id: string): Member => ({ kind: 'plate', part: id, span: 300, width: 300, share: 1 })

describe('checkLines', () => {
  it('sorts ascending and marks only the first line', () => {
    const parts = [part('top', 'Atas'), part('side', 'Sisi')]
    const lines = checkLines(
      rating([check(plate('top'), 'bend', 3), check(plate('side'), 'crush', 1), check(plate('top'), 'sag', 2)]),
      parts,
      [],
      'id',
    )

    expect(lines).toEqual([
      'Sisi: remuk pada 1 kg (penentu)',
      'Atas: melendut pada 2 kg',
      'Atas: patah pada 3 kg',
    ])
    expect(lines.filter((line) => line.includes('(penentu)'))).toHaveLength(1)
  })

  it('names both Parts a tabs Joint ties', () => {
    const tabs: Member = { kind: 'tabs', joint: 'top-side', bearing: 'flat', count: 4, width: 40, share: 1 }
    const lines = checkLines(rating([check(tabs, 'bearing', 2)]), [part('top', 'Atas'), part('side', 'Sisi')], [joint('top-side', 'top', 'side')], 'id')

    expect(lines).toEqual(['Lidah Atas ke Sisi: remuk pada 2 kg (penentu)'])
  })

  it('writes the kg value in the requested locale', () => {
    const lines = checkLines(rating([check(plate('top'), 'bend', 4.74)]), [part('top', 'Atas')], [], 'en')

    expect(lines).toEqual(['Atas: patah pada 4.5 kg (penentu)'])
  })
})

describe('belowTargetLine', () => {
  it('shows the sentence only below the target', () => {
    expect(belowTargetLine(4.9, 5)).toBe(
      'Di bawah target 5 kg untuk ukuran dan tebal kardus ini. Pakai kardus lebih tebal atau kecilkan ukurannya.',
    )
    expect(belowTargetLine(5, 5)).toBeNull()
    expect(belowTargetLine(5.5, 5)).toBeNull()
  })
})
