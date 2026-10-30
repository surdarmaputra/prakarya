import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, ItemColor, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 1

/** The layers of each Part (LOAD-RATING → Layers), shared by `parts()` and `usage()`. */
function layers(p: ParamValues, t: number): { base: number } {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const thickness = Math.round(t)

  const base = layersFor(
    TARGET_KG,
    (n) =>
      capacityKg({ kind: 'plate', part: 'base', span: w - 2 * INSET_MM, width: d, share: 1 }, n, thickness),
    2,
  )

  return { base }
}

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { base: nB } = layers(p, t)

  const baseHeight = nB * thickness
  const ih = h - baseHeight
  const wallY = baseHeight + ih / 2
  const wl = w - 2 * INSET_MM
  const wz = d / 2 - INSET_MM - thickness / 2
  const ex = w / 2 - 2 * INSET_MM - thickness / 2
  const ed = d - 2 * INSET_MM - 2 * thickness
  const ct = Math.round(ih / 2)
  const xq = Math.round(wl / 4)
  const dx = (w - 4 * INSET_MM - 4 * thickness) / 6 + thickness / 2
  const footY = -ih / 2 - baseHeight / 2

  return [
    {
      id: 'base',
      label: 'Alas',
      size: [w, baseHeight, d],
      qty: 1,
      step: 1,
      placements: [transform([0, baseHeight / 2, 0], [0, 0, 0])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) => slot('wall-base', [x * xq, 0, z * wz], [TAB_MM, baseHeight, thickness])),
        ),
        ...SIGNS.map((x) => slot('end-base', [x * ex, 0, 0], [thickness, baseHeight, TAB_MM])),
        ...SIGNS.map((x) => slot('divider-base', [x * dx, 0, 0], [thickness, baseHeight, TAB_MM])),
      ],
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [wl, ih, thickness],
      qty: 2,
      step: 2,
      placements: SIGNS.map((z) => transform([0, wallY, z * wz], [0, 0, z * EXPLODE_MM])),
      features: [
        ...SIGNS.map((x) => tab('wall-base', [x * xq, -ih / 2 - baseHeight / 2, 0], [TAB_MM, baseHeight, thickness])),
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
      placements: SIGNS.map((x) => transform([x * ex, wallY, 0], [x * EXPLODE_MM, 0, 0])),
      features: [
        tab('end-base', [0, footY, 0], [thickness, baseHeight, TAB_MM]),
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
      placements: SIGNS.map((x) => transform([x * dx, wallY, 0], [0, EXPLODE_MM, 0])),
      features: [
        tab('divider-base', [0, footY, 0], [thickness, baseHeight, TAB_MM]),
        ...SIGNS.map((z) =>
          tab('divider-wall', [0, ih / 2 - ct / 2, z * (ed / 2 + thickness / 2)], [thickness, ct, thickness]),
        ),
      ],
    },
  ]
}

/** The loaded Members of `parts()` at these Params and thickness (LOAD-RATING → How to rate). */
function structure(p: ParamValues, t: number): Member[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)

  return [{ kind: 'plate', part: 'base', span: w - 2 * INSET_MM, width: d, share: 1 }]
}

const BAG_MM: Vec3 = [70, 100, 30]
const COOKIE_MM: Vec3 = [50, 12, 50]
const COOKIES_PER_STACK = 3
const SNACK_GAP_MM = 10
const BAG_COLORS: ItemColor[] = ['sun', 'leaf', 'brand']

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { base: nB } = layers(p, t)

  const innerHalfX = w / 2 - 2 * INSET_MM - thickness
  const innerDepth = d - 2 * INSET_MM - 2 * thickness
  const dx = (w - 4 * INSET_MM - 4 * thickness) / 6 + thickness / 2
  const topY = nB * thickness
  const needDepth = BAG_MM[2] + SNACK_GAP_MM + COOKIE_MM[2]

  const compartments = [
    { center: -(innerHalfX + dx + thickness / 2) / 2, width: innerHalfX - dx - thickness / 2 },
    { center: 0, width: 2 * dx - thickness },
    { center: (innerHalfX + dx + thickness / 2) / 2, width: innerHalfX - dx - thickness / 2 },
  ]

  return {
    openings: [],
    items: compartments.flatMap((compartment, index) => {
      const scale = Math.min(1, (compartment.width - 2) / BAG_MM[0], (innerDepth - 2) / needDepth)
      const bag = BAG_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
      const cookie = COOKIE_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
      const gap = Math.round(SNACK_GAP_MM * scale)
      const start = -(bag[2] + gap + cookie[2]) / 2

      return [
        {
          id: `bag-${index + 1}`,
          kind: 'snack-bag' as const,
          size: bag,
          at: {
            pos: [compartment.center, topY + bag[1] / 2, start + bag[2] / 2] as Vec3,
            rot: [0, 0, 0] as Vec3,
          },
          color: BAG_COLORS[index],
          path: [[0, h + 40 - topY, 0]] as Vec3[],
        },
        ...Array.from({ length: COOKIES_PER_STACK }, (_, level) => {
          const bottom = topY + level * cookie[1]
          return {
            id: `cookie-${index + 1}-${level + 1}`,
            kind: 'cookie' as const,
            size: cookie,
            at: {
              pos: [compartment.center, bottom + cookie[1] / 2, start + bag[2] + gap + cookie[2] / 2] as Vec3,
              rot: [0, 0, 0] as Vec3,
            },
            color: 'kraft' as const,
            path: [[0, h + 40 - bottom, 0]] as Vec3[],
          }
        }),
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
  loadCase: 'Isi nampan, diangkat dengan dua tangan di bawah kedua ujungnya.',
  targetKg: TARGET_KG,
  params: [
    { key: 'w', label: 'Panjang', min: 200, max: 400, default: 300 },
    { key: 'd', label: 'Lebar', min: 120, max: 250, default: 180 },
    { key: 'h', label: 'Tinggi', min: 50, max: 120, default: 80 },
  ],
  parts,
  structure,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan alas',
      text: 'Rekatkan lapisan kardus untuk Alas dan tunggu kering, lalu potong celah untuk dinding dan sekat. Ukuran dan letaknya ada di Daftar bagian.',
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
