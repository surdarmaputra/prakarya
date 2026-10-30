import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, ItemColor, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
/** The end walls' locating tab into the base; narrower so the base keeps cardboard at the smallest depth. */
const END_TAB_MM = 20
const LIP_MM = 20
/** Flat tabs per long edge of the base, into the long walls (structure.md → task 7). */
const BASE_TABS = 2
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 3

/**
 * The layers of each Part (LOAD-RATING → Layers), shared by `parts()`, `structure()` and
 * `usage()`. The wall count needs the base's tabs at one layer, so it settles before the base.
 */
function layers(p: ParamValues, t: number): { wall: number; base: number } {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const wl = w - 2 * INSET_MM
  const wall = layersFor(
    TARGET_KG,
    (n) =>
      Math.min(
        capacityKg(
          { kind: 'rib', part: 'wall', height: h, span: wl, load: 'uniform', share: 0.5 },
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
          { a: 1, b: n },
          thickness,
        ),
      ),
    1,
  )

  const base = layersFor(
    TARGET_KG,
    (n) =>
      capacityKg(
        {
          kind: 'plate',
          part: 'base',
          span: d - 2 * INSET_MM - 2 * wall * thickness,
          width: wl,
          share: 1,
        },
        n,
        thickness,
      ),
    1,
  )

  return { wall, base }
}

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { wall: nW, base: nB } = layers(p, t)

  const wl = w - 2 * INSET_MM
  const baseDepth = d - 2 * INSET_MM - 2 * nW * thickness
  const baseY = INSET_MM + (nB * thickness) / 2
  const baseTabZ = baseDepth / 2 + (nW * thickness) / 2
  const wz = d / 2 - INSET_MM - (nW * thickness) / 2
  const ex = w / 2 - 2 * INSET_MM - thickness / 2
  const eh = h - INSET_MM - nB * thickness
  const endY = INSET_MM + nB * thickness + eh / 2
  const ct = Math.round(eh / 2)
  const xq = Math.round(wl / 4)
  const ll = w - 4 * INSET_MM - 2 * thickness
  const lz = d / 2 - INSET_MM - nW * thickness - thickness / 2
  const lq = Math.round(ll / 4)

  return [
    {
      id: 'base',
      label: 'Alas',
      size: [wl, nB * thickness, baseDepth],
      qty: 1,
      step: 1,
      placements: [transform([0, baseY, 0], [0, 0, 0])],
      features: [
        ...SIGNS.flatMap((z) =>
          SIGNS.map((x) => tab('base-wall', [x * xq, 0, z * baseTabZ], [TAB_MM, nB * thickness, nW * thickness])),
        ),
        ...SIGNS.map((x) => slot('end-base', [x * ex, 0, 0], [thickness, nB * thickness, END_TAB_MM])),
      ],
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [wl, h, nW * thickness],
      qty: 2,
      step: 2,
      placements: SIGNS.map((sign) => transform([0, h / 2, sign * wz], [0, 0, sign * EXPLODE_MM])),
      features: [
        ...SIGNS.map((x) =>
          slot('base-wall', [x * xq, baseY - h / 2, 0], [TAB_MM, nB * thickness, nW * thickness]),
        ),
        ...SIGNS.map((x) => slot('end-wall', [x * ex, h / 2 - ct / 2, 0], [thickness, ct, nW * thickness])),
      ],
    },
    {
      id: 'end',
      label: 'Dinding ujung',
      size: [thickness, eh, baseDepth],
      qty: 2,
      step: 3,
      placements: SIGNS.map((sign) => transform([sign * ex, endY, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        tab('end-base', [0, -eh / 2 - (nB * thickness) / 2, 0], [thickness, nB * thickness, END_TAB_MM]),
        ...SIGNS.map((sign) =>
          tab(
            'end-wall',
            [0, eh / 2 - ct / 2, sign * (baseDepth / 2 + (nW * thickness) / 2)],
            [thickness, ct, nW * thickness],
          ),
        ),
      ],
    },
    {
      id: 'lid',
      label: 'Tutup',
      size: [w, thickness, d],
      qty: 1,
      step: 4,
      placements: [transform([0, h + thickness / 2, 0], [0, EXPLODE_MM, 0])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((z) => slot('lip-lid', [x * lq, 0, z * lz], [TAB_MM, thickness, thickness])),
      ),
    },
    {
      id: 'lip',
      label: 'Bibir tutup',
      size: [ll, LIP_MM, thickness],
      qty: 2,
      step: 4,
      placements: SIGNS.map((sign) => transform([0, h - LIP_MM / 2, sign * lz], [0, EXPLODE_MM, 0])),
      features: SIGNS.map((sign) =>
        tab('lip-lid', [sign * lq, LIP_MM / 2 + thickness / 2, 0], [TAB_MM, thickness, thickness]),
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
  const { wall: nW } = layers(p, t)

  const wl = w - 2 * INSET_MM

  return [
    { kind: 'plate', part: 'base', span: d - 2 * INSET_MM - 2 * nW * thickness, width: wl, share: 1 },
    { kind: 'tabs', joint: 'base-wall', bearing: 'flat', count: 2 * BASE_TABS, width: TAB_MM, share: 1 },
    { kind: 'rib', part: 'wall', height: h, span: wl, load: 'uniform', share: 0.5 },
  ]
}

const FOLDER_MM: Vec3 = [310, 230, 15]
const FOLDER_COLORS: ItemColor[] = ['brand', 'leaf', 'sun', 'plum', 'kraft']
const MAX_FOLDERS = 5
const FOLDER_GAP_MM = 1

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { wall: nW, base: nB } = layers(p, t)

  const innerWidth = w - 4 * INSET_MM - 2 * thickness
  const innerDepth = d - 2 * INSET_MM - 2 * nW * thickness
  const topY = INSET_MM + nB * thickness

  const width = Math.max(1, Math.round(Math.min(FOLDER_MM[0], innerWidth)))
  const height = Math.max(1, Math.round(Math.min(FOLDER_MM[1], h - topY)))
  const depth = Math.max(1, Math.round(Math.min(FOLDER_MM[2], innerDepth)))
  const count = Math.min(
    MAX_FOLDERS,
    Math.floor((innerDepth - 2 + FOLDER_GAP_MM) / (depth + FOLDER_GAP_MM)),
  )
  const start = -(count * depth + (count - 1) * FOLDER_GAP_MM) / 2 + depth / 2

  return {
    openings: [
      { parts: ['lid', 'lip'], path: [[0, 80, 0], [0, 80, -(d + 60)], [0, LIP_MM - h, -(d + 60)]] },
    ],
    items: Array.from({ length: count }, (_, index) => ({
      id: `folder-${index + 1}`,
      kind: 'folder' as const,
      size: [width, height, depth] as Vec3,
      at: {
        pos: [0, topY + height / 2, start + index * (depth + FOLDER_GAP_MM)] as Vec3,
        rot: [0, 0, 0] as Vec3,
      },
      color: FOLDER_COLORS[index],
      path: [[0, h + 40 - topY, 0]] as Vec3[],
    })),
  }
}

const joints: Joint[] = [
  {
    id: 'base-wall',
    method: 'tab-slot',
    a: 'base',
    b: 'wall',
    step: 2,
    text: 'Lidah di kedua tepi panjang Alas masuk ke celah tertutup di bagian bawah Dinding panjang. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas.',
  },
  {
    id: 'end-base',
    method: 'tab-slot',
    a: 'end',
    b: 'base',
    step: 3,
    text: 'Lidah di tepi bawah Dinding ujung masuk ke celah Alas, sehingga dinding ujung berdiri di atas Alas.',
  },
  {
    id: 'end-wall',
    method: 'tab-slot',
    a: 'end',
    b: 'wall',
    step: 3,
    text: 'Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci.',
  },
  {
    id: 'lip-lid',
    method: 'tab-slot',
    a: 'lip',
    b: 'lid',
    step: 4,
    text: 'Tancapkan lidah Bibir tutup ke celah Tutup sampai rata dengan permukaan atasnya. Beri setitik lem agar bibir tidak lepas saat tutup sering dibuka.',
  },
]

export const kotakDokumen: Idea = {
  slug: 'kotak-dokumen',
  name: 'Kotak Dokumen',
  pitch: 'Kotak bertutup dari kardus bekas untuk menyimpan kertas dan map.',
  loadCase: 'Isi kotak, diangkat dengan dua tangan di bawah kedua ujungnya.',
  targetKg: TARGET_KG,
  params: [
    { key: 'w', label: 'Panjang', min: 340, max: 460, default: 400 },
    { key: 'd', label: 'Lebar', min: 120, max: 300, default: 160 },
    { key: 'h', label: 'Tinggi', min: 150, max: 300, default: 240 },
  ],
  parts,
  structure,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan alas',
      text: 'Rekatkan lapisan kardus untuk Alas dan tunggu kering, lalu potong lengkap dengan lidah di kedua tepi panjangnya dan celah untuk Dinding ujung. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang dinding panjang',
      text: 'Potong kedua Dinding panjang lengkap dengan celah Alas di bagian bawah dan takik di tepi atas. Baringkan satu Dinding panjang dengan celah menghadap ke atas, tancapkan lidah Alas ke celahnya, lalu berdirikan keduanya bersama Alas.',
    },
    {
      n: 3,
      title: 'Pasang dinding ujung',
      text: 'Turunkan tiap Dinding ujung dari atas di antara kedua Dinding panjang sampai lidah sampingnya masuk ke takik dinding, lidah bawahnya masuk ke celah Alas, dan ujungnya duduk di atas Alas.',
    },
    {
      n: 4,
      title: 'Buat tutup',
      text: 'Pasang kedua Bibir tutup di bawah Tutup. Saat Tutup dipasang, bibirnya masuk ke dalam kotak dan menahan Tutup agar tidak bergeser.',
    },
  ],
  usage,
}
