import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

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

/** The loaded Members of `parts()` at these Params and thickness (LOAD-RATING → How to rate). */
function structure(p: ParamValues, t: number): Member[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const thickness = Math.round(t)

  const span = w - 2 * thickness

  return [
    { kind: 'plate', part: 'base', span, width: d, share: 1 },
    { kind: 'tabs', joint: 'base-end', bearing: 'flat', count: 4, width: TAB_MM, share: 1 },
    { kind: 'rib', part: 'handle', height: GRIP_MM, span, load: 'point', share: 1 },
    { kind: 'tabs', joint: 'handle-end', bearing: 'edge', count: 2, share: 1 },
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
  const topY = INSET_MM + 2 * thickness
  // Free depth on either side of the handle body (z ∈ [-thickness, thickness]), 1 mm clear of it and the wall.
  const room = d / 2 - INSET_MM - 2 * thickness - 2
  const scale = Math.min(
    1,
    (iw - 2 * TOOL_EDGE_MM) / (TAPE_MM[0] + TOOL_GAP_MM + PLIERS_MM[0]),
    room / TAPE_MM[2],
  )

  const driver: Vec3 = SCREWDRIVER_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
  const tape: Vec3 = TAPE_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
  const pliers: Vec3 = PLIERS_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
  const gap = Math.max(1, Math.round(TOOL_GAP_MM * scale))

  const start = -(tape[0] + gap + pliers[0]) / 2
  const rowZ = (thickness + 1 + (d / 2 - INSET_MM - thickness - 1)) / 2
  const lift: Vec3[] = [[0, h + RISE_MM - INSET_MM + 40 - topY, 0]]

  return {
    openings: [],
    items: [
      {
        id: 'screwdriver',
        kind: 'screwdriver',
        size: driver,
        at: { pos: [0, topY + driver[0] / 2, -rowZ], rot: [0, 0, -Math.PI / 2] },
        color: 'brand',
        path: lift,
      },
      {
        id: 'tape-measure',
        kind: 'tape-measure',
        size: tape,
        at: { pos: [start + tape[0] / 2, topY + tape[1] / 2, rowZ], rot: [0, 0, 0] },
        color: 'sun',
        path: lift,
      },
      {
        id: 'pliers',
        kind: 'pliers',
        size: pliers,
        at: { pos: [start + tape[0] + gap + pliers[0] / 2, topY + pliers[1] / 2, rowZ], rot: [0, 0, 0] },
        color: 'plum',
        path: lift,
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
  loadCase: 'Isi kotak, dibawa dengan Gagang.',
  targetKg: 3,
  params: [
    { key: 'w', label: 'Panjang', min: 300, max: 500, default: 400 },
    { key: 'd', label: 'Lebar', min: 150, max: 300, default: 200 },
    { key: 'h', label: 'Tinggi dinding', min: 80, max: 200, default: 120 },
  ],
  parts,
  structure,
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
