import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, ItemColor, Joint, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40

function parts(p: ParamValues, t: number): Part[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const iw = w - 4 * thickness
  const yb = Math.round(h / 4)
  const bz = -(d / 2 - INSET_MM - thickness / 2)
  const sd = d - INSET_MM - thickness
  const sz = (INSET_MM + thickness) / 2
  const zq = Math.round(sd / 4)
  const ys = [INSET_MM + thickness, h / 2, h - INSET_MM - thickness]

  const sideX = w / 2 - thickness

  return [
    {
      id: 'side',
      label: 'Sisi',
      size: [2 * thickness, h, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) => transform([sign * sideX, h / 2, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        ...SIGNS.map((sign) => slot('back-side', [0, sign * yb, bz], [2 * thickness, TAB_MM, thickness])),
        ...ys.flatMap((y) =>
          SIGNS.map((sign) =>
            slot('shelf-side', [0, y - h / 2, sz + sign * zq], [2 * thickness, 2 * thickness, TAB_MM]),
          ),
        ),
      ],
    },
    {
      id: 'back',
      label: 'Belakang',
      size: [iw, h, thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, h / 2, bz], [0, 0, -EXPLODE_MM])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((y) =>
          tab('back-side', [x * (iw / 2 + thickness), y * yb, 0], [2 * thickness, TAB_MM, thickness]),
        ),
      ),
    },
    {
      id: 'shelf',
      label: 'Papan rak',
      size: [iw, 2 * thickness, sd],
      qty: 3,
      step: 3,
      placements: ys.map((y) => transform([0, y, sz], [0, 0, EXPLODE_MM])),
      features: SIGNS.flatMap((x) =>
        SIGNS.map((z) =>
          tab('shelf-side', [x * (iw / 2 + thickness), 0, z * zq], [2 * thickness, 2 * thickness, TAB_MM]),
        ),
      ),
    },
  ]
}

const BOOK_MM: Vec3 = [30, 220, 150]
const BOOK_CLEARANCE_MM = 20
const BOOK_EDGE_MM = 20
const BOOK_COLORS: ItemColor[] = ['brand', 'leaf', 'sun', 'plum']

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const iw = w - 4 * thickness
  const sd = d - INSET_MM - thickness
  const sz = (INSET_MM + thickness) / 2
  const ys = [INSET_MM + thickness, h / 2, h - INSET_MM - thickness]

  const band = (iw - 2 * BOOK_EDGE_MM) / 3
  const width = Math.round(Math.min(BOOK_MM[0], band))
  const depth = Math.round(Math.min(BOOK_MM[2], sd))

  return {
    openings: [],
    items: ys.flatMap((y, shelf) => {
      const above = shelf + 1 < ys.length ? ys[shelf + 1] : Number.POSITIVE_INFINITY
      const headroom = above - thickness - (y + thickness) - BOOK_CLEARANCE_MM
      const height = Math.round(Math.min(BOOK_MM[1], headroom))
      return [0, 1, 2].map((slot) => ({
        id: `book-${shelf + 1}-${slot + 1}`,
        shape: 'box' as const,
        size: [width, height, depth] as Vec3,
        at: {
          pos: [-(iw - 2 * BOOK_EDGE_MM) / 2 + (slot + 0.5) * band, y + thickness + height / 2, sz] as Vec3,
          rot: [0, 0, 0] as Vec3,
        },
        color: BOOK_COLORS[(shelf * 3 + slot) % BOOK_COLORS.length],
      }))
    }),
  }
}

const joints: Joint[] = [
  {
    id: 'back-side',
    method: 'tab-slot',
    a: 'back',
    b: 'side',
    step: 2,
    text: 'Masukkan keempat lidah Belakang ke celah pada kedua Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem.',
  },
  {
    id: 'shelf-side',
    method: 'tab-slot',
    a: 'shelf',
    b: 'side',
    step: 3,
    text: 'Masukkan lidah di kedua ujung tiap Papan rak ke celah pada Sisi. Celah menahan papan sehingga tidak turun saat diberi buku, tanpa lem.',
  },
]

export const rakBuku: Idea = {
  slug: 'rak-buku',
  name: 'Rak Buku',
  pitch: 'Rak tiga papan dari kardus bekas untuk buku dan majalah.',
  loadRatingKg: 6,
  params: [
    { key: 'w', label: 'Lebar', min: 400, max: 800, default: 600 },
    { key: 'd', label: 'Kedalaman', min: 200, max: 300, default: 250 },
    { key: 'h', label: 'Tinggi', min: 500, max: 900, default: 700 },
  ],
  parts,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan sisi',
      text: 'Untuk tiap Sisi, rekatkan dua lapis kardus dengan lem dan tunggu kering. Potong bentuknya, lalu potong celah untuk Belakang dan Papan rak. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang belakang',
      text: 'Potong Belakang lengkap dengan lidah di kedua ujungnya. Baringkan satu Sisi dengan celah menghadap ke atas, lalu tancapkan lidah Belakang ke celahnya.',
    },
    {
      n: 3,
      title: 'Pasang papan rak',
      text: 'Rekatkan lapisan tiap Papan rak lalu potong lengkap dengan lidahnya. Tancapkan ketiga papan ke Sisi yang berbaring, tekan Sisi kedua dari atas sampai semua lidah masuk, lalu berdirikan rak.',
    },
  ],
  usage,
}
