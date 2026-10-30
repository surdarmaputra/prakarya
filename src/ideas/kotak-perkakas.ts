import { MAX_LAYERS } from '../structure/board'
import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Joint, Member, ParamValues, Part, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
const RISE_MM = 120
const GRIP_MM = 80
const GRIP_TAB_MM = 20
/** Flat tabs per long edge of the base, into the long walls (structure.md → task 6). */
const BASE_TABS = 3
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 3

/**
 * The layers of each Part (LOAD-RATING → Layers), shared by `parts()`, `structure()` and
 * `usage()`. `end` and `handle` share one count, `iw` feeds the counts and the counts feed
 * `iw`, so settle them before returning.
 */
function layers(p: ParamValues, t: number): { handle: number; end: number; wall: number; base: number } {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  let counts = { handle: 2, end: 2, wall: 1, base: 1 }
  for (let pass = 0; pass < MAX_LAYERS; pass++) {
    const innerWidth = w - 2 * counts.end * thickness
    const span = innerWidth + counts.end * thickness

    const handle = layersFor(
      TARGET_KG,
      (n) =>
        Math.min(
          capacityKg(
            { kind: 'rib', part: 'handle', height: GRIP_MM, span, load: 'point', share: 1 },
            n,
            thickness,
          ),
          capacityKg(
            { kind: 'tabs', joint: 'handle-end', bearing: 'edge', count: 2, share: 1 },
            { a: n, b: n },
            thickness,
          ),
        ),
      2,
    )

    const wall = layersFor(
      TARGET_KG,
      (n) =>
        Math.min(
          capacityKg(
            {
              kind: 'rib',
              part: 'wall',
              height: h - INSET_MM,
              span: innerWidth + counts.end * thickness,
              load: 'uniform',
              share: 0.5,
            },
            n,
            thickness,
          ),
          capacityKg(
            { kind: 'tabs', joint: 'wall-end', bearing: 'edge', count: 4, share: 1 },
            { a: n, b: counts.end },
            thickness,
          ),
        ),
      1,
    )

    const baseDepth = d - 2 * INSET_MM - 2 * wall * thickness
    const base = layersFor(
      TARGET_KG,
      (n) =>
        Math.min(
          capacityKg(
            { kind: 'plate', part: 'base', span: baseDepth, width: innerWidth, share: 1 },
            n,
            thickness,
          ),
          capacityKg(
            {
              kind: 'tabs',
              joint: 'base-wall',
              bearing: 'flat',
              count: 2 * BASE_TABS,
              width: TAB_MM,
              share: 1,
            },
            { a: n, b: wall },
            thickness,
          ),
        ),
      1,
    )

    const next = { handle, end: handle, wall, base }
    if (
      next.handle === counts.handle &&
      next.end === counts.end &&
      next.wall === counts.wall &&
      next.base === counts.base
    ) {
      return next
    }
    counts = next
  }
  return counts
}

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { handle: nH, end: nE, wall: nW, base: nB } = layers(p, t)

  const eh = h + RISE_MM
  const wallHeight = h - INSET_MM
  const iw = w - 2 * nE * thickness
  const baseDepth = d - 2 * INSET_MM - 2 * nW * thickness
  const wz = d / 2 - INSET_MM - (nW * thickness) / 2
  const wallY = INSET_MM + wallHeight / 2
  const baseY = INSET_MM + (nB * thickness) / 2
  const tabZ = baseDepth / 2 + (nW * thickness) / 2
  const xq = Math.round(iw / 3)
  const wt = Math.round(wallHeight / 2)
  const gy = eh - INSET_MM - GRIP_MM / 2
  const xs = [0, -xq, xq]

  return [
    {
      id: 'end',
      label: 'Dinding ujung',
      size: [nE * thickness, eh, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) =>
        transform([sign * (w / 2 - (nE * thickness) / 2), eh / 2, 0], [sign * EXPLODE_MM, 0, 0]),
      ),
      features: [
        ...SIGNS.map((sign) =>
          slot(
            'wall-end',
            [0, wallY - eh / 2, sign * wz],
            [nE * thickness, wt, nW * thickness],
          ),
        ),
        slot('handle-end', [0, gy - eh / 2, 0], [nE * thickness, GRIP_TAB_MM, nH * thickness]),
      ],
    },
    {
      id: 'base',
      label: 'Alas',
      size: [iw, nB * thickness, baseDepth],
      qty: 1,
      step: 3,
      placements: [transform([0, baseY, 0], [0, 0, 0])],
      features: xs.flatMap((x) =>
        SIGNS.map((z) =>
          tab('base-wall', [x, 0, z * tabZ], [TAB_MM, nB * thickness, nW * thickness]),
        ),
      ),
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [iw, wallHeight, nW * thickness],
      qty: 2,
      step: 2,
      placements: SIGNS.map((z) => transform([0, wallY, z * wz], [0, 0, z * EXPLODE_MM])),
      features: [
        ...xs.map((x) =>
          slot('base-wall', [x, baseY - wallY, 0], [TAB_MM, nB * thickness, nW * thickness]),
        ),
        ...SIGNS.map((x) =>
          tab('wall-end', [x * (iw / 2 + (nE * thickness) / 2), 0, 0], [nE * thickness, wt, nW * thickness]),
        ),
      ],
    },
    {
      id: 'handle',
      label: 'Gagang',
      size: [iw, GRIP_MM, nH * thickness],
      qty: 1,
      step: 4,
      placements: [transform([0, gy, 0], [0, EXPLODE_MM, 0])],
      features: SIGNS.map((x) =>
        tab('handle-end', [x * (iw / 2 + (nE * thickness) / 2), 0, 0], [nE * thickness, GRIP_TAB_MM, nH * thickness]),
      ),
    },
  ]
}

/** The loaded Members of `parts()` at these Params and thickness (LOAD-RATING → How to rate). */
function structure(p: ParamValues, t: number): Member[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { end: nE, wall: nW } = layers(p, t)

  const iw = w - 2 * nE * thickness
  const span = iw + nE * thickness

  return [
    { kind: 'plate', part: 'base', span: d - 2 * INSET_MM - 2 * nW * thickness, width: iw, share: 1 },
    { kind: 'tabs', joint: 'base-wall', bearing: 'flat', count: 2 * BASE_TABS, width: TAB_MM, share: 1 },
    { kind: 'rib', part: 'wall', height: h - INSET_MM, span, load: 'uniform', share: 0.5 },
    { kind: 'tabs', joint: 'wall-end', bearing: 'edge', count: 4, share: 1 },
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
  const { handle: nH, end: nE, wall: nW, base: nB } = layers(p, t)

  const iw = w - 2 * nE * thickness
  const topY = INSET_MM + nB * thickness
  // Free depth on either side of the handle body, 1 mm clear of it and of the long wall.
  const room = d / 2 - INSET_MM - nW * thickness - (nH * thickness) / 2 - 2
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
  const rowZ = ((nH * thickness) / 2 + 1 + (d / 2 - INSET_MM - nW * thickness - 1)) / 2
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
    id: 'wall-end',
    method: 'tab-slot',
    a: 'wall',
    b: 'end',
    step: 2,
    text: 'Lidah di kedua ujung Dinding panjang masuk ke celah Dinding ujung dan menahan isi kotak agar tidak keluar.',
  },
  {
    id: 'base-wall',
    method: 'tab-slot',
    a: 'base',
    b: 'wall',
    step: 3,
    text: 'Lidah di kedua tepi panjang Alas masuk ke celah di tepi bawah Dinding panjang. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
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
  targetKg: TARGET_KG,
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
      text: 'Untuk tiap Dinding ujung, rekatkan lapisan kardus dengan lem dan tunggu kering, lalu potong celah untuk Dinding panjang dan Gagang. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang dinding panjang',
      text: 'Potong kedua Dinding panjang lengkap dengan lidah di kedua ujung dan celah Alas di tepi bawahnya, lalu tancapkan lidahnya ke celah Dinding ujung sampai keempat dinding saling mengunci.',
    },
    {
      n: 3,
      title: 'Pasang alas',
      text: 'Rekatkan lapisan Alas lalu potong lengkap dengan lidahnya. Masukkan Alas dari bawah kotak dan tancapkan lidahnya ke celah di tepi bawah kedua Dinding panjang; Alas tergantung pada lidah itu saat kotak diangkat.',
    },
    {
      n: 4,
      title: 'Pasang gagang',
      text: 'Rekatkan lapisan Gagang lalu tancapkan kedua ujungnya ke celah teratas Dinding ujung. Tekan Dinding ujung kedua dari atas sampai semua lidah masuk, lalu berdirikan kotak.',
    },
  ],
  usage,
}
