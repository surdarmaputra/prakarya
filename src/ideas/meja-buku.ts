import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Joint, Part, ParamValues, Usage, Vec3 } from './types'

const OVERHANG_MM = 20
const BACK_INSET_MM = 20
const TAB_MM = 40

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const innerHeight = h - 2 * thickness
  const zt = Math.round(d / 4)
  const yb = Math.round(innerHeight / 4)
  const backWidth = w - 2 * OVERHANG_MM - 4 * thickness
  const backZ = -(d / 2 - BACK_INSET_MM - thickness / 2)
  const sideX = w / 2 - OVERHANG_MM - thickness

  return [
    {
      id: 'side',
      label: 'Sisi',
      size: [2 * thickness, innerHeight, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) =>
        transform([sign * sideX, innerHeight / 2, 0], [sign * EXPLODE_MM, 0, 0]),
      ),
      features: [
        ...SIGNS.map((sign) =>
          tab('side-top', [0, innerHeight / 2 + thickness, sign * zt], [2 * thickness, 2 * thickness, TAB_MM]),
        ),
        ...SIGNS.map((sign) =>
          slot('back-side', [0, sign * yb, backZ], [2 * thickness, TAB_MM, thickness]),
        ),
      ],
    },
    {
      id: 'back',
      label: 'Belakang',
      size: [backWidth, innerHeight, thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, innerHeight / 2, backZ], [0, 0, -EXPLODE_MM])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((y) =>
          tab('back-side', [x * (backWidth / 2 + thickness), y * yb, 0], [2 * thickness, TAB_MM, thickness]),
        ),
      ),
    },
    {
      id: 'top',
      label: 'Atas',
      size: [w, 2 * thickness, d],
      qty: 1,
      step: 3,
      placements: [transform([0, h - thickness, 0], [0, EXPLODE_MM, 0])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((z) =>
          slot('side-top', [x * sideX, 0, z * zt], [2 * thickness, 2 * thickness, TAB_MM]),
        ),
      ),
    },
  ]
}

const BOOK_MM: Vec3 = [210, 30, 150]
const MUG_MM: Vec3 = [80, 95, 80]
const ITEM_GAP_MM = 20
const ITEM_EDGE_MM = 20

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)

  const roomX = w - 2 * ITEM_EDGE_MM
  const roomZ = d - 2 * ITEM_EDGE_MM
  const needX = 2 * BOOK_MM[0] + MUG_MM[0] + 2 * ITEM_GAP_MM
  const scale = Math.min(1, roomX / needX, roomZ / BOOK_MM[2])

  const book: Vec3 = [Math.round(BOOK_MM[0] * scale), Math.round(BOOK_MM[1] * scale), Math.round(BOOK_MM[2] * scale)]
  const mug: Vec3 = [Math.round(MUG_MM[0] * scale), Math.round(MUG_MM[1] * scale), Math.round(MUG_MM[2] * scale)]
  const gap = Math.round(ITEM_GAP_MM * scale)
  const topY = h

  const firstX = -(2 * book[0] + mug[0] + 2 * gap) / 2 + book[0] / 2
  const mugX = firstX + book[0] / 2 + gap + mug[0] / 2
  const secondX = mugX + mug[0] / 2 + gap + book[0] / 2

  return {
    openings: [],
    items: [
      { id: 'book-1', shape: 'box', size: book, at: { pos: [firstX, topY + book[1] / 2, 0], rot: [0, 0, 0] }, color: 'leaf' },
      { id: 'mug', shape: 'cylinder', size: mug, at: { pos: [mugX, topY + mug[1] / 2, 0], rot: [0, 0, 0] }, color: 'sun' },
      { id: 'book-2', shape: 'box', size: book, at: { pos: [secondX, topY + book[1] / 2, 0], rot: [0, 0, 0] }, color: 'brand' },
    ],
  }
}

const joints: Joint[] = [
  {
    id: 'back-side',
    method: 'tab-slot',
    a: 'back',
    b: 'side',
    step: 2,
    text: 'Masukkan lidah di ujung kiri dan kanan Belakang ke celah pada tiap Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem.',
  },
  {
    id: 'side-top',
    method: 'tab-slot',
    a: 'side',
    b: 'top',
    step: 3,
    text: 'Tekan Atas ke bawah sampai lidah kedua Sisi masuk ke celahnya dan rata dengan permukaan Atas. Sambungan ini mengunci rangka tanpa lem; beri setitik lem pada lidah bila ingin permanen.',
  },
]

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
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan sisi',
      text: 'Untuk tiap Sisi, rekatkan lapisan kardus dengan lem dan tunggu kering. Potong bentuknya lengkap dengan lidah di tepi atas, lalu potong celah untuk Belakang. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang belakang',
      text: 'Potong Belakang lengkap dengan lidah di kedua ujungnya. Berdirikan kedua Sisi, lalu pasang Belakang di antaranya.',
    },
    {
      n: 3,
      title: 'Pasang atas',
      text: 'Rekatkan lapisan Atas dan tunggu kering, lalu potong celahnya tepat pada garis agar sambungan rapat. Letakkan Atas di atas rangka.',
    },
  ],
  usage,
}
