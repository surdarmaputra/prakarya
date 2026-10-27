import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, ItemColor, Joint, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
const LIP_MM = 20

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
  const ll = w - 4 * INSET_MM - 2 * thickness
  const lz = d / 2 - INSET_MM - (3 * thickness) / 2
  const lq = Math.round(ll / 4)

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
      ],
    },
    {
      id: 'wall',
      label: 'Dinding panjang',
      size: [wl, ih, thickness],
      qty: 2,
      step: 2,
      placements: SIGNS.map((sign) => transform([0, 2 * thickness + ih / 2, sign * wz], [0, 0, sign * EXPLODE_MM])),
      features: [
        ...SIGNS.map((sign) =>
          tab('wall-base', [sign * xq, -ih / 2 - thickness, 0], [TAB_MM, 2 * thickness, thickness]),
        ),
        ...SIGNS.map((sign) => slot('end-wall', [sign * ex, ih / 2 - ct / 2, 0], [thickness, ct, thickness])),
      ],
    },
    {
      id: 'end',
      label: 'Dinding ujung',
      size: [thickness, ih, ed],
      qty: 2,
      step: 3,
      placements: SIGNS.map((sign) => transform([sign * ex, 2 * thickness + ih / 2, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        tab('end-base', [0, -ih / 2 - thickness, 0], [thickness, 2 * thickness, TAB_MM]),
        ...SIGNS.map((sign) =>
          tab('end-wall', [0, ih / 2 - ct / 2, sign * (ed / 2 + thickness / 2)], [thickness, ct, thickness]),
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

const FOLDER_MM: Vec3 = [310, 230, 15]
const FOLDER_COLORS: ItemColor[] = ['brand', 'leaf', 'sun']

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const ih = h - 2 * thickness
  const innerWidth = w - 4 * INSET_MM - 2 * thickness
  const innerDepth = d - 2 * INSET_MM - 2 * thickness
  const topY = 2 * thickness

  const width = Math.round(Math.min(FOLDER_MM[0], innerWidth))
  const height = Math.round(Math.min(FOLDER_MM[1], ih))
  const depth = Math.round(Math.min(FOLDER_MM[2], innerDepth))
  const band = innerDepth / 3

  return {
    openings: [
      { parts: ['lid', 'lip'], path: [[0, 80, 0], [0, 80, -(d + 60)], [0, LIP_MM - h, -(d + 60)]] },
    ],
    items: [0, 1, 2].map((slot) => ({
      id: `folder-${slot + 1}`,
      shape: 'box',
      size: [width, height, depth],
      at: { pos: [0, topY + height / 2, -innerDepth / 2 + (slot + 0.5) * band], rot: [0, 0, 0] },
      color: FOLDER_COLORS[slot],
    })),
  }
}

const joints: Joint[] = [
  {
    id: 'wall-base',
    method: 'tab-slot',
    a: 'wall',
    b: 'base',
    step: 2,
    text: 'Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat. Beri setitik lem pada lidah bila kotak sering diangkat dalam keadaan penuh.',
  },
  {
    id: 'end-base',
    method: 'tab-slot',
    a: 'end',
    b: 'base',
    step: 3,
    text: 'Lidah di tepi bawah Dinding ujung masuk ke celah di tengah Alas.',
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
  loadRatingKg: 3,
  params: [
    { key: 'w', label: 'Panjang', min: 340, max: 460, default: 400 },
    { key: 'd', label: 'Lebar', min: 120, max: 300, default: 160 },
    { key: 'h', label: 'Tinggi', min: 150, max: 300, default: 240 },
  ],
  parts,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan alas',
      text: 'Rekatkan dua lapis kardus untuk Alas dan tunggu kering, lalu potong celah untuk dinding. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang dinding panjang',
      text: 'Potong kedua Dinding panjang lengkap dengan lidah di tepi bawah dan takik di tepi atas, lalu tancapkan ke Alas.',
    },
    {
      n: 3,
      title: 'Pasang dinding ujung',
      text: 'Turunkan tiap Dinding ujung dari atas di antara kedua Dinding panjang sampai lidahnya masuk ke takik dinding dan celah Alas.',
    },
    {
      n: 4,
      title: 'Buat tutup',
      text: 'Pasang kedua Bibir tutup di bawah Tutup. Saat Tutup dipasang, bibirnya masuk ke dalam kotak dan menahan Tutup agar tidak bergeser.',
    },
  ],
  usage,
}
