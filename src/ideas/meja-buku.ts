import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Item, ItemColor, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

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

/** The loaded Members of `parts()` at these Params and thickness (LOAD-RATING → How to rate). */
function structure(p: ParamValues, t: number): Member[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)

  const innerHeight = h - 2 * thickness

  return [
    { kind: 'plate', part: 'top', span: w - 2 * OVERHANG_MM - 2 * thickness, width: d, share: 1 },
    { kind: 'panel', part: 'side', height: innerHeight, width: d, share: 0.5 },
  ]
}

const DESK_BOOKS: { size: Vec3; color: ItemColor }[] = [
  { size: [35, 240, 170], color: 'leaf' },
  { size: [28, 220, 155], color: 'brand' },
  { size: [32, 200, 145], color: 'plum' },
  { size: [22, 180, 130], color: 'sun' },
]
const MUG_MM: Vec3 = [105, 95, 80]
const ITEM_GAP_MM = 20
const ITEM_EDGE_MM = 20
const LIFT_MM = 250
/** A book lies flat: its own y (height) turns into the world x (length). */
const FLAT_ROT: Vec3 = [0, 0, Math.PI / 2]

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)

  const roomX = w - 2 * ITEM_EDGE_MM
  const roomZ = d - 2 * ITEM_EDGE_MM
  const needX = DESK_BOOKS[0].size[1] + ITEM_GAP_MM + MUG_MM[0]
  const scale = Math.min(1, roomX / needX, roomZ / DESK_BOOKS[0].size[2])

  const books = DESK_BOOKS.map(
    (book) => book.size.map((value) => Math.max(1, Math.round(value * scale))) as Vec3,
  )
  const mug = MUG_MM.map((value) => Math.max(1, Math.round(value * scale))) as Vec3
  const gap = Math.round(ITEM_GAP_MM * scale)
  const stackWidth = Math.max(...books.map((book) => book[1]))
  const stackDepth = Math.max(...books.map((book) => book[2]))
  const left = -(stackWidth + gap + mug[0]) / 2
  const stackX = left + stackWidth / 2
  const mugX = left + stackWidth + gap + mug[0] / 2
  const lift: Vec3[] = [[0, LIFT_MM, 0]]

  const items: Item[] = []
  let bottom = h
  DESK_BOOKS.forEach((book, index) => {
    const size = books[index]
    items.push({
      id: `book-${index + 1}`,
      kind: 'book',
      size,
      at: { pos: [stackX, bottom + size[0] / 2, stackDepth / 2 - size[2] / 2], rot: FLAT_ROT },
      color: book.color,
      path: lift,
    })
    bottom += size[0]
  })
  items.push({
    id: 'mug',
    kind: 'mug',
    size: mug,
    at: { pos: [mugX, h + mug[1] / 2, 0], rot: [0, 0, 0] },
    color: 'sun',
    path: lift,
  })

  return { openings: [], items }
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
  loadCase: 'Beban merata di atas Atas.',
  targetKg: 5,
  params: [
    { key: 'w', label: 'Lebar', min: 400, max: 900, default: 600 },
    { key: 'd', label: 'Kedalaman', min: 250, max: 400, default: 300 },
    { key: 'h', label: 'Tinggi', min: 250, max: 450, default: 300 },
  ],
  parts,
  structure,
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
