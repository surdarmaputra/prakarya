import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import type { Stock } from '~/fit/types'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { drawingToSvg, isometricDrawing, type Drawing } from './drawing'
import { toMeshes } from './layout'

const stock = (overrides: Partial<Stock> = {}): Stock => ({
  minSheet: [300, 200],
  maxSheet: [800, 600],
  thickness: 5,
  ...overrides,
})

const defaults = defaultParams(mejaBuku)
const pieces = fit(mejaBuku, defaults, stock()).pieces

const frame = { width: 1200, height: 630, padding: 40 }

/** Every projected point of a drawing, as [x, y] pairs in SVG units. */
function points(drawing: Drawing): [number, number][] {
  return drawing.faces.flatMap((face) =>
    face.points.split(' ').map((point) => {
      const [x, y] = point.split(',')
      return [Number(x), Number(y)] as [number, number]
    }),
  )
}

function bounds(drawing: Drawing) {
  const all = points(drawing)
  return {
    minX: Math.min(...all.map(([x]) => x)),
    maxX: Math.max(...all.map(([x]) => x)),
    minY: Math.min(...all.map(([, y]) => y)),
    maxY: Math.max(...all.map(([, y]) => y)),
  }
}

describe('isometricDrawing', () => {
  it('draws three visible faces per mesh', () => {
    const drawing = isometricDrawing(pieces, frame)

    expect(drawing.width).toBe(frame.width)
    expect(drawing.height).toBe(frame.height)
    expect(drawing.faces).toHaveLength(3 * toMeshes(pieces).length)
  })

  it('keeps every point inside the padded frame', () => {
    const { minX, maxX, minY, maxY } = bounds(isometricDrawing(pieces, frame))

    expect(minX).toBeGreaterThanOrEqual(frame.padding - 0.01)
    expect(maxX).toBeLessThanOrEqual(frame.width - frame.padding + 0.01)
    expect(minY).toBeGreaterThanOrEqual(frame.padding - 0.01)
    expect(maxY).toBeLessThanOrEqual(frame.height - frame.padding + 0.01)
  })

  it('draws wider in a wider frame', () => {
    const wide = bounds(isometricDrawing(pieces, { ...frame, width: 800 }))
    const narrow = bounds(isometricDrawing(pieces, { ...frame, width: 600 }))

    expect(wide.maxX - wide.minX).toBeGreaterThan(narrow.maxX - narrow.minX)
  })

  it('serialises equal input to an equal string', () => {
    expect(drawingToSvg(isometricDrawing(pieces, frame))).toBe(drawingToSvg(isometricDrawing(pieces, frame)))
  })

  it('draws three faces per mesh of a split fit', () => {
    const split = fit(mejaBuku, defaults, stock({ maxSheet: [300, 300] })).pieces

    expect(toMeshes(split).length).toBeGreaterThan(toMeshes(pieces).length)
    expect(isometricDrawing(split, frame).faces).toHaveLength(3 * toMeshes(split).length)
  })
})
