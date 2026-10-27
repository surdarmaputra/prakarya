import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Joint, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
const RISE_MM = 120
const GRIP_MM = 40
const GRIP_TAB_MM = 20

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const eh = h + RISE_MM
  const iw = w - 4 * thickness
  const tx = iw / 2 + thickness
  const zq = Math.round(d / 4)
  const by = INSET_MM + thickness
  const ih = h - INSET_MM - 2 * thickness
  const wy = INSET_MM + 2 * thickness + ih / 2
  const wz = d / 2 - INSET_MM - thickness / 2
  const wt = Math.round(ih / 2)
  const gy = eh - INSET_MM - GRIP_MM / 2

  return [
    {
      id: 'end',
      label: 'Dinding ujung',
      size: [2 * thickness, eh, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) => transform([sign * (w / 2 - thickness), eh / 2, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        ...SIGNS.map((sign) => slot('base-end', [0, by - eh / 2, sign * zq], [2 * thickness, 2 * thickness, TAB_MM])),
        ...SIGNS.map((sign) => slot('wall-end', [0, wy - eh / 2, sign * wz], [2 * thickness, wt, thickness])),
        slot('handle-end', [0, gy - eh / 2, 0], [2 * thickness, GRIP_TAB_MM, 2 * thickness]),
      ],
    },
    {
      id: 'base',
      label: 'Alas',
      size: [iw, 2 * thickness, d],
      qty: 1,
      step: 2,
      placements: [transform([0, by, 0], [0, 0, 0])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((z) => tab('base-end', [x * tx, 0, z * zq], [2 * thickness, 2 * thickness, TAB_MM])),
      ),
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [iw, ih, thickness],
      qty: 2,
      step: 3,
      placements: SIGNS.map((z) => transform([0, wy, z * wz], [0, 0, z * EXPLODE_MM])),
      features: SIGNS.map((x) => tab('wall-end', [x * tx, 0, 0], [2 * thickness, wt, thickness])),
    },
    {
      id: 'handle',
      label: 'Gagang',
      size: [iw, GRIP_MM, 2 * thickness],
      qty: 1,
      step: 4,
      placements: [transform([0, gy, 0], [0, EXPLODE_MM, 0])],
      features: SIGNS.map((x) => tab('handle-end', [x * tx, 0, 0], [2 * thickness, GRIP_TAB_MM, 2 * thickness])),
    },
  ]
}

const SCREWDRIVER_MM: Vec3 = [25, 180, 25]
const TAPE_MM: Vec3 = [65, 35, 65]
const PLIERS_MM: Vec3 = [160, 20, 50]
const TOOL_GAP_MM = 20
const TOOL_EDGE_MM = 20

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const iw = w - 4 * thickness
  const innerDepth = d - 2 * INSET_MM - 2 * thickness
  const topY = INSET_MM + 2 * thickness
  const handleBottom = h + RISE_MM - INSET_MM - GRIP_MM

  const rowLength = PLIERS_MM[0] + TAPE_MM[0] + TOOL_GAP_MM
  const rowDepth = SCREWDRIVER_MM[0] + TAPE_MM[2] + TOOL_GAP_MM
  const scale = Math.min(
    1,
    (iw - 2 * TOOL_EDGE_MM) / rowLength,
    (innerDepth - 2) / rowDepth,
    (handleBottom - topY - 1) / TAPE_MM[1],
  )

  const driverSide = Math.max(1, Math.round(SCREWDRIVER_MM[0] * scale))
  const driverLength = Math.max(1, Math.round(SCREWDRIVER_MM[1] * scale))
  const tape: Vec3 = [
    Math.max(1, Math.round(TAPE_MM[0] * scale)),
    Math.max(1, Math.round(TAPE_MM[1] * scale)),
    Math.max(1, Math.round(TAPE_MM[2] * scale)),
  ]
  const pliers: Vec3 = [
    Math.max(1, Math.round(PLIERS_MM[0] * scale)),
    Math.max(1, Math.round(PLIERS_MM[1] * scale)),
    Math.max(1, Math.round(PLIERS_MM[2] * scale)),
  ]
  const gap = Math.max(1, Math.round(TOOL_GAP_MM * scale))

  const depth = driverSide + tape[2] + gap
  const driverZ = -depth / 2 + driverSide / 2
  const rowZ = -depth / 2 + driverSide + gap + tape[2] / 2
  const start = -(tape[0] + gap + pliers[0]) / 2

  return {
    openings: [],
    items: [
      {
        id: 'screwdriver',
        shape: 'cylinder',
        size: [driverSide, driverLength, driverSide],
        at: { pos: [0, topY + driverSide / 2, driverZ], rot: [0, 0, -Math.PI / 2] },
        color: 'brand',
      },
      {
        id: 'tape-measure',
        shape: 'box',
        size: tape,
        at: { pos: [start + tape[0] / 2, topY + tape[1] / 2, rowZ], rot: [0, 0, 0] },
        color: 'sun',
      },
      {
        id: 'pliers',
        shape: 'box',
        size: pliers,
        at: { pos: [start + tape[0] + gap + pliers[0] / 2, topY + pliers[1] / 2, rowZ], rot: [0, 0, 0] },
        color: 'plum',
      },
    ],
  }
}

const joints: Joint[] = [
  {
    id: 'base-end',
    method: 'tab-slot',
    a: 'base',
    b: 'end',
    step: 2,
    text: 'Lidah di kedua ujung Alas masuk ke celah Dinding ujung. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
  },
  {
    id: 'wall-end',
    method: 'tab-slot',
    a: 'wall',
    b: 'end',
    step: 3,
    text: 'Lidah di kedua ujung Dinding panjang masuk ke celah Dinding ujung dan menahan isi kotak agar tidak keluar.',
  },
  {
    id: 'handle-end',
    method: 'tab-slot',
    a: 'handle',
    b: 'end',
    step: 4,
    text: 'Lidah di kedua ujung Gagang masuk ke celah teratas Dinding ujung. Gagang menyatukan kedua Dinding ujung; beri setitik lem pada lidahnya bila kotak sering dibawa dalam keadaan penuh.',
  },
]

export const kotakPerkakas: Idea = {
  slug: 'kotak-perkakas',
  name: 'Kotak Perkakas',
  pitch: 'Kotak bergagang dari kardus bekas untuk membawa perkakas kecil.',
  loadRatingKg: 3,
  params: [
    { key: 'w', label: 'Panjang', min: 300, max: 500, default: 400 },
    { key: 'd', label: 'Lebar', min: 150, max: 300, default: 200 },
    { key: 'h', label: 'Tinggi dinding', min: 80, max: 200, default: 120 },
  ],
  parts,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan dinding ujung',
      text: 'Untuk tiap Dinding ujung, rekatkan dua lapis kardus dan tunggu kering, lalu potong celah untuk Alas, Dinding panjang dan Gagang. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang alas',
      text: 'Rekatkan lapisan Alas lalu potong lengkap dengan lidahnya. Baringkan satu Dinding ujung dengan celah menghadap ke atas dan tancapkan lidah Alas ke celahnya.',
    },
    {
      n: 3,
      title: 'Pasang dinding panjang',
      text: 'Tancapkan lidah kedua Dinding panjang ke celah Dinding ujung yang berbaring, tepat di atas Alas.',
    },
    {
      n: 4,
      title: 'Pasang gagang',
      text: 'Rekatkan lapisan Gagang lalu tancapkan ke celah teratas. Tekan Dinding ujung kedua dari atas sampai semua lidah masuk, lalu berdirikan kotak.',
    },
  ],
  usage,
}
