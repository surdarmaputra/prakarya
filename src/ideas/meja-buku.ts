import type { Idea, Part, ParamValues, Placement, Vec3 } from './types'

const EXPLODE_MM = 150

function transform(pos: Vec3, offset: Vec3): Placement {
  return {
    assembled: { pos, rot: [0, 0, 0] },
    exploded: { pos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]], rot: [0, 0, 0] },
  }
}

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const innerHeight = h - 2 * thickness
  const sideX = w / 2 - thickness
  const backZ = -(d / 2 - thickness / 2)

  return [
    {
      id: 'side',
      label: 'Sisi',
      size: [2 * thickness, innerHeight, d],
      qty: 2,
      step: 1,
      placements: [-1, 1].map((sign) =>
        transform([sign * sideX, innerHeight / 2, 0], [sign * EXPLODE_MM, 0, 0]),
      ),
    },
    {
      id: 'back',
      label: 'Belakang',
      size: [w - 4 * thickness, innerHeight, thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, innerHeight / 2, backZ], [0, 0, -EXPLODE_MM])],
    },
    {
      id: 'top',
      label: 'Atas',
      size: [w, 2 * thickness, d],
      qty: 1,
      step: 3,
      placements: [transform([0, h - thickness, 0], [0, EXPLODE_MM, 0])],
    },
  ]
}

export const mejaBuku: Idea = {
  slug: 'meja-buku',
  name: 'Meja Buku',
  pitch: 'Meja kecil dari kardus bekas untuk membaca atau menaruh buku.',
  loadRatingKg: 5,
  params: [
    { key: 'w', label: 'Lebar', min: 400, max: 900, default: 600 },
    { key: 'd', label: 'Kedalaman', min: 250, max: 400, default: 300 },
    { key: 'h', label: 'Tinggi', min: 250, max: 450, default: 300 },
  ],
  parts,
  steps: [
    {
      n: 1,
      title: 'Pasang sisi',
      text: 'Rekatkan kedua potongan sisi pada sisi kiri dan kanan kardus belakang dengan lem.',
    },
    {
      n: 2,
      title: 'Pasang belakang',
      text: 'Pasang potongan belakang di antara kedua sisi agar rangka kokoh dan tidak goyang.',
    },
    {
      n: 3,
      title: 'Pasang atas',
      text: 'Letakkan potongan atas di atas rangka, lalu rekatkan hingga rata di semua sisi.',
    },
  ],
}
