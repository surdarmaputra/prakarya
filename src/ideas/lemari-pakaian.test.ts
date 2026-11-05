import { describe, expect, it } from 'vitest'
import { fit, layerCount } from '~/fit/fit'
import { DEFAULT_STOCK } from '~/stock/store'
import { rate } from '~/structure/rate'
import { catalog, defaultParams, getIdea, ideas } from './index'
import { lemariPakaian } from './lemari-pakaian'
import type { Feature } from './types'

const parts = lemariPakaian.parts(defaultParams(lemariPakaian), 5)

function part(id: string) {
  const found = parts.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`missing part ${id}`)
  return found
}

function features(id: string, kind: Feature['kind'], joint: string) {
  return part(id).features.filter((feature) => feature.kind === kind && feature.joint === joint)
}

function layersAt(thickness: number) {
  const list = lemariPakaian.parts(defaultParams(lemariPakaian), thickness)
  const count = (id: string) => {
    const found = list.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`missing part ${id}`)
    return layerCount(found, thickness)
  }
  return { side: count('side'), back: count('back-lower'), shelf: count('shelf'), lip: count('lip') }
}

describe('lemariPakaian', () => {
  it('sizes the parts from the default params and a 5 mm cardboard', () => {
    expect(part('side').size).toEqual([10, 695, 400])
    expect(part('side-upper').size).toEqual([10, 695, 400])
    expect(part('base').size).toEqual([600, 10, 400])
    expect(part('top').size).toEqual([540, 10, 400])
    expect(part('back-lower').size).toEqual([540, 695, 10])
    expect(part('back-upper').size).toEqual([540, 685, 10])
    expect(part('shelf').size).toEqual([540, 10, 370])
    expect(part('shelf-upper').size).toEqual([540, 10, 370])
    expect(part('lip').size).toEqual([540, 60, 5])
    expect(part('lip-upper').size).toEqual([540, 60, 5])
  })

  it('places the assembled pieces at the documented coordinates', () => {
    expect(part('side').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-275, 357.5, 0],
      [275, 357.5, 0],
    ])
    expect(part('side-upper').placements.map((placement) => placement.assembled.pos)).toEqual([
      [-275, 1052.5, 0],
      [275, 1052.5, 0],
    ])
    expect(part('base').placements[0].assembled.pos).toEqual([0, 5, 0])
    expect(part('top').placements[0].assembled.pos).toEqual([0, 1395, 0])
    expect(part('back-lower').placements[0].assembled.pos).toEqual([0, 357.5, -175])
    expect(part('back-upper').placements[0].assembled.pos).toEqual([0, 1047.5, -175])
    expect(part('shelf').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 357.5, 15],
    ])
    expect(part('shelf-upper').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 725, 15],
      [0, 1052.5, 15],
    ])
    expect(part('lip').placements.map((placement) => placement.assembled.pos)).toEqual([[0, 322.5, 197.5]])
    expect(part('lip-upper').placements.map((placement) => placement.assembled.pos)).toEqual([
      [0, 690, 197.5],
      [0, 1017.5, 197.5],
    ])
  })

  it('adds layers on thin cardboard and keeps them on 5 mm', () => {
    expect(layersAt(2)).toEqual({ side: 4, back: 4, shelf: 4, lip: 2 })
    expect(layersAt(5)).toEqual({ side: 2, back: 2, shelf: 2, lip: 1 })
  })

  it('holds 6 kg at the defaults on every cardboard from 2 to 15 mm', () => {
    const params = defaultParams(lemariPakaian)
    for (let thickness = 2; thickness <= 15; thickness++) {
      expect(rate(lemariPakaian, params, thickness).kg, `${thickness} mm`).toBeGreaterThanOrEqual(6)
    }
  })

  it('keeps every size an integer millimetre', () => {
    const odd = lemariPakaian.parts({ w: 601.4, d: 401.6, h: 1401.5 }, 5)
    for (const item of odd) {
      for (const value of item.size) expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('gives every part one placement per unit', () => {
    for (const item of parts) expect(item.placements).toHaveLength(item.qty)
  })

  it('carries the load from every shelf into both side segments and both back segments', () => {
    expect(features('side', 'tab', 'side-base')).toHaveLength(2)
    expect(features('side', 'slot', 'back-side')).toHaveLength(2)
    expect(features('side', 'slot', 'shelf-side')).toHaveLength(2)
    expect(features('side', 'slot', 'side-seam')).toHaveLength(2)
    expect(features('base', 'slot', 'side-base')).toHaveLength(4)

    expect(features('back-lower', 'tab', 'back-side')).toHaveLength(4)
    expect(features('back-lower', 'slot', 'shelf-back')).toHaveLength(3)
    expect(features('back-lower', 'slot', 'back-seam')).toHaveLength(2)
    expect(features('back-upper', 'tab', 'back-seam')).toHaveLength(2)
    expect(features('back-upper', 'tab', 'back-upper-side')).toHaveLength(4)
    expect(features('back-upper', 'slot', 'shelf-upper-back')).toHaveLength(6)

    expect(features('shelf', 'tab', 'shelf-side')).toHaveLength(4)
    expect(features('shelf', 'tab', 'shelf-back')).toHaveLength(3)
    expect(features('shelf-upper', 'tab', 'shelf-upper-side')).toHaveLength(4)
    expect(features('shelf-upper', 'tab', 'shelf-upper-back')).toHaveLength(3)

    expect(features('side-upper', 'tab', 'side-seam')).toHaveLength(2)
    expect(features('side-upper', 'slot', 'shelf-upper-side')).toHaveLength(4)
    expect(features('side-upper', 'slot', 'back-upper-side')).toHaveLength(2)
    expect(features('side-upper', 'slot', 'top-side')).toHaveLength(2)
    expect(features('top', 'tab', 'top-side')).toHaveLength(4)
  })

  it('joins the upper module to the lower one and glues the shelf lips', () => {
    expect(lemariPakaian.joints.map((joint) => [joint.id, joint.method, joint.step])).toEqual([
      ['side-base', 'tab-slot', 1],
      ['back-side', 'tab-slot', 2],
      ['shelf-side', 'tab-slot', 3],
      ['shelf-back', 'tab-slot', 3],
      ['lip-shelf', 'glue', 3],
      ['side-seam', 'tab-slot', 4],
      ['back-seam', 'tab-slot', 4],
      ['back-upper-side', 'tab-slot', 4],
      ['shelf-upper-side', 'tab-slot', 5],
      ['shelf-upper-back', 'tab-slot', 5],
      ['lip-upper-shelf', 'glue', 5],
      ['top-side', 'tab-slot', 5],
    ])
    expect(lemariPakaian.steps.map((step) => step.n)).toEqual([1, 2, 3, 4, 5])
  })

  it('explodes every piece at least 150 mm outward and keeps the base in place', () => {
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
    const result = fit(lemariPakaian, defaultParams(lemariPakaian), DEFAULT_STOCK)
    expect(result.status).toBe('fits')

    const cut = Object.fromEntries(result.pieces.map((piece) => [piece.id, piece.cutSize]))
    expect(cut).toEqual({
      side: [10, 705, 400],
      'side-upper': [10, 735, 400],
      base: [600, 10, 400],
      top: [560, 10, 400],
      'back-lower': [560, 695, 10],
      'back-upper': [560, 725, 10],
      shelf: [560, 10, 380],
      'shelf-upper': [560, 10, 380],
      lip: [540, 60, 5],
      'lip-upper': [540, 60, 5],
    })
  })

  it('is a draft the dev server can open but the published pages leave out', () => {
    expect(catalog.some((idea) => idea.slug === 'lemari-pakaian')).toBe(true)
    expect(getIdea('lemari-pakaian')).toBe(lemariPakaian)
    expect(ideas.some((idea) => idea.slug === 'lemari-pakaian')).toBe(false)
  })
})
