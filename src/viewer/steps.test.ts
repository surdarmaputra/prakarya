import { describe, expect, it } from 'vitest'
import { fit } from '~/fit/fit'
import type { Stock } from '~/fit/types'
import { defaultParams } from '~/ideas'
import { mejaBuku } from '~/ideas/meja-buku'
import { toMeshes } from './layout'
import { stepVisibility } from './steps'

describe('stepVisibility', () => {
  it("shows every piece at full opacity for 'all'", () => {
    expect(stepVisibility(1, 'all')).toBe('current')
    expect(stepVisibility(3, 'all')).toBe('current')
  })

  it('fades pieces of earlier Steps', () => {
    expect(stepVisibility(1, 3)).toBe('faded')
    expect(stepVisibility(2, 3)).toBe('faded')
  })

  it('shows pieces of the current Step solid', () => {
    expect(stepVisibility(3, 3)).toBe('current')
  })

  it('hides pieces of later Steps', () => {
    expect(stepVisibility(3, 1)).toBe('hidden')
    expect(stepVisibility(2, 1)).toBe('hidden')
  })
})

describe('step mode on the default meja-buku fit', () => {
  const stock: Stock = { minSheet: [300, 200], maxSheet: [800, 600], thickness: 5 }
  const meshes = toMeshes(fit(mejaBuku, defaultParams(mejaBuku), stock).pieces)

  it('draws only the two sides at Step 1', () => {
    const drawn = meshes.filter((mesh) => stepVisibility(mesh.step, 1) !== 'hidden')
    expect(drawn.map((mesh) => mesh.pieceId)).toEqual(['side', 'side'])
  })

  it('draws everything at Step 3, with the Step 3 Parts solid', () => {
    expect(meshes.every((mesh) => stepVisibility(mesh.step, 3) !== 'hidden')).toBe(true)
    expect(meshes.map((mesh) => [mesh.pieceId, stepVisibility(mesh.step, 3)]).sort()).toEqual([
      ['apron', 'current'],
      ['back', 'faded'],
      ['side', 'faded'],
      ['side', 'faded'],
      ['top', 'current'],
    ])
  })
})
