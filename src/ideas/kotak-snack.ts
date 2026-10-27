import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, ItemColor, Joint, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const ih = h - 2 * thickness
  const wl = w - 2 * INSET_MM
  const wz = d / 2 - INSET_MM - thickness / 2
  const ex = w / 2 - 2 * INSET_MM - thickness / 2
  const ed = d - 2 * INSET_MM - 2 * thickness
  const ct = Math.round(ih / 2)
  const xq = Math.round(wl / 4)
  const dx = (w - 4 * INSET_MM - 4 * thickness) / 6 + thickness / 2

  return [
    {
      id: 'base',
      label: 'Alas',
      size: [w, 2 * thickness, d],
      qty: 1,
      step: 1,
      placements: [transform([0, thickness, 0], [0, 0, 0])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) => slot('wall-base', [x * xq, 0, z * wz], [TAB_MM, 2 * thickness, thickness])),
        ),
        ...SIGNS.map((x) => slot('end-base', [x * ex, 0, 0], [thickness, 2 * thickness, TAB_MM])),
        ...SIGNS.map((x) => slot('divider-base', [x * dx, 0, 0], [thickness, 2 * thickness, TAB_MM])),
      ],
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [wl, ih, thickness],
      qty: 2,
      step: 2,
      placements: SIGNS.map((z) => transform([0, 2 * thickness + ih / 2, z * wz], [0, 0, z * EXPLODE_MM])),
      features: [
        ...SIGNS.map((x) => tab('wall-base', [x * xq, -ih / 2 - thickness, 0], [TAB_MM, 2 * thickness, thickness])),
        ...SIGNS.map((x) => slot('end-wall', [x * ex, ih / 2 - ct / 2, 0], [thickness, ct, thickness])),
        ...SIGNS.map((x) => slot('divider-wall', [x * dx, ih / 2 - ct / 2, 0], [thickness, ct, thickness])),
      ],
    },
    {
      id: 'end',
      label: 'Dinding ujung',
      size: [thickness, ih, ed],
      qty: 2,
      step: 2,
      placements: SIGNS.map((x) => transform([x * ex, 2 * thickness + ih / 2, 0], [x * EXPLODE_MM, 0, 0])),
      features: [
        tab('end-base', [0, -ih / 2 - thickness, 0], [thickness, 2 * thickness, TAB_MM]),
        ...SIGNS.map((z) =>
          tab('end-wall', [0, ih / 2 - ct / 2, z * (ed / 2 + thickness / 2)], [thickness, ct, thickness]),
        ),
      ],
    },
    {
      id: 'divider',
      label: 'Sekat',
      size: [thickness, ih, ed],
      qty: 2,
      step: 3,
      placements: SIGNS.map((x) => transform([x * dx, 2 * thickness + ih / 2, 0], [0, EXPLODE_MM, 0])),
      features: [
        tab('divider-base', [0, -ih / 2 - thickness, 0], [thickness, 2 * thickness, TAB_MM]),
        ...SIGNS.map((z) =>
          tab('divider-wall', [0, ih / 2 - ct / 2, z * (ed / 2 + thickness / 2)], [thickness, ct, thickness]),
        ),
      ],
    },
  ]
}

const PACK_MM: Vec3 = [60, 25, 40]
const COOKIE_MM: Vec3 = [50, 12, 50]
const SNACK_GAP_MM = 10
const PACK_COLORS: ItemColor[] = ['sun', 'leaf', 'brand']

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const ih = h - 2 * thickness
  const innerHalfX = w / 2 - 2 * INSET_MM - thickness
  const innerDepth = d - 2 * INSET_MM - 2 * thickness
  const dx = (w - 4 * INSET_MM - 4 * thickness) / 6 + thickness / 2
  const topY = 2 * thickness
  const needY = PACK_MM[2] + COOKIE_MM[2] + SNACK_GAP_MM

  const compartments = [
    { center: -(innerHalfX + dx + thickness / 2) / 2, width: innerHalfX - dx - thickness / 2 },
    { center: 0, width: 2 * dx - thickness },
    { center: (innerHalfX + dx + thickness / 2) / 2, width: innerHalfX - dx - thickness / 2 },
  ]

  return {
    openings: [],
    items: compartments.flatMap((compartment, index) => {
      const scale = Math.min(1, (compartment.width - 2) / PACK_MM[0], (innerDepth - 2) / needY, ih / PACK_MM[1])
      const pack: Vec3 = [
        Math.max(1, Math.round(PACK_MM[0] * scale)),
        Math.max(1, Math.round(PACK_MM[1] * scale)),
        Math.max(1, Math.round(PACK_MM[2] * scale)),
      ]
      const cookie: Vec3 = [
        Math.max(1, Math.round(COOKIE_MM[0] * scale)),
        Math.max(1, Math.round(COOKIE_MM[1] * scale)),
        Math.max(1, Math.round(COOKIE_MM[2] * scale)),
      ]
      const gap = Math.round(SNACK_GAP_MM * scale)
      const start = -(pack[2] + cookie[2] + gap) / 2
      return [
        {
          id: `pack-${index + 1}`,
          shape: 'box' as const,
          size: pack,
          at: { pos: [compartment.center, topY + pack[1] / 2, start + pack[2] / 2] as Vec3, rot: [0, 0, 0] as Vec3 },
          color: PACK_COLORS[index],
        },
        {
          id: `cookie-${index + 1}`,
          shape: 'cylinder' as const,
          size: cookie,
          at: {
            pos: [compartment.center, topY + cookie[1] / 2, start + pack[2] + gap + cookie[2] / 2] as Vec3,
            rot: [0, 0, 0] as Vec3,
          },
          color: 'plum' as const,
        },
      ]
    }),
  }
}

const joints: Joint[] = [
  {
    id: 'wall-base',
    method: 'tab-slot',
    a: 'wall',
    b: 'base',
    step: 2,
    text: 'Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat.',
  },
  {
    id: 'end-base',
    method: 'tab-slot',
    a: 'end',
    b: 'base',
    step: 2,
    text: 'Lidah di tepi bawah Dinding ujung masuk ke celah Alas.',
  },
  {
    id: 'end-wall',
    method: 'tab-slot',
    a: 'end',
    b: 'wall',
    step: 2,
    text: 'Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci.',
  },
  {
    id: 'divider-base',
    method: 'tab-slot',
    a: 'divider',
    b: 'base',
    step: 3,
    text: 'Lidah di tepi bawah Sekat masuk ke celah Alas.',
  },
  {
    id: 'divider-wall',
    method: 'tab-slot',
    a: 'divider',
    b: 'wall',
    step: 3,
    text: 'Lidah di kedua sisi Sekat masuk ke takik Dinding panjang, sehingga Sekat ikut menahan dinding tetap tegak.',
  },
]

export const kotakSnack: Idea = {
  slug: 'kotak-snack',
  name: 'Kotak Snack',
  pitch: 'Nampan bersekat dari kardus bekas untuk camilan.',
  loadRatingKg: 1,
  params: [
    { key: 'w', label: 'Panjang', min: 200, max: 400, default: 300 },
    { key: 'd', label: 'Lebar', min: 120, max: 250, default: 180 },
    { key: 'h', label: 'Tinggi', min: 50, max: 120, default: 80 },
  ],
  parts,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan alas',
      text: 'Rekatkan dua lapis kardus untuk Alas dan tunggu kering, lalu potong celah untuk dinding dan sekat. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang dinding',
      text: 'Tancapkan kedua Dinding panjang ke Alas, lalu turunkan kedua Dinding ujung dari atas di antara keduanya.',
    },
    {
      n: 3,
      title: 'Pasang sekat',
      text: 'Turunkan kedua Sekat dari atas ke takik dan celahnya untuk membagi nampan menjadi tiga ruang.',
    },
  ],
  usage,
}
