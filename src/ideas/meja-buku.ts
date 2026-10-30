import { MAX_LAYERS } from '../structure/board'
import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Item, ItemColor, Joint, Member, ParamValues, Part, Usage, Vec3 } from './types'

const OVERHANG_MM = 20
const BACK_INSET_MM = 20
const APRON_MM = 80
const TAB_MM = 40
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 5

/**
 * The layers of each Part (LOAD-RATING → Layers), shared by `parts()`, `structure()` and
 * `usage()`. `bw` and `ih` feed the counts and the counts feed `bw` and `ih`, so settle them
 * from the minimums before returning.
 */
function layers(p: ParamValues, t: number): { side: number; top: number; apron: number; back: number } {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const target = TARGET_KG

  let counts = { side: 2, top: 2, apron: 1, back: 1 }
  for (let pass = 0; pass < MAX_LAYERS; pass++) {
    const bw = w - 2 * OVERHANG_MM - 2 * counts.side * thickness
    const ih = h - counts.top * thickness
    const next = {
      side: layersFor(
        target,
        (n) => capacityKg({ kind: 'panel', part: 'side', height: ih, width: d, share: 0.5 }, n, thickness),
        2,
      ),
      top: layersFor(
        target,
        (n) =>
          capacityKg(
            { kind: 'plate', part: 'top', span: d - 2 * BACK_INSET_MM, width: bw, share: 1 },
            n,
            thickness,
          ),
        2,
      ),
      apron: layersFor(
        target,
        (n) =>
          capacityKg(
            {
              kind: 'rib',
              part: 'apron',
              height: APRON_MM,
              span: bw + counts.side * thickness,
              load: 'uniform',
              share: 0.5,
            },
            n,
            thickness,
          ),
        1,
      ),
      back: layersFor(
        target,
        (n) => capacityKg({ kind: 'panel', part: 'back', height: ih, width: bw, share: 0.5 }, n, thickness),
        1,
      ),
    }
    if (
      next.side === counts.side &&
      next.top === counts.top &&
      next.apron === counts.apron &&
      next.back === counts.back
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
  const { side: nS, top: nT, apron: nA, back: nB } = layers(p, t)

  const innerHeight = h - nT * thickness
  const zt = Math.round(d / 4)
  const yb = Math.round(innerHeight / 4)
  const backWidth = w - 2 * OVERHANG_MM - 2 * nS * thickness
  const backZ = -(d / 2 - BACK_INSET_MM - nB * thickness / 2)
  const sideX = w / 2 - OVERHANG_MM - nS * thickness / 2
  const apronZ = d / 2 - BACK_INSET_MM - nA * thickness / 2

  return [
    {
      id: 'side',
      label: 'Sisi',
      size: [nS * thickness, innerHeight, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) =>
        transform([sign * sideX, innerHeight / 2, 0], [sign * EXPLODE_MM, 0, 0]),
      ),
      features: [
        ...SIGNS.map((sign) =>
          tab(
            'side-top',
            [0, innerHeight / 2 + nT * thickness / 2, sign * zt],
            [nS * thickness, nT * thickness, TAB_MM],
          ),
        ),
        ...SIGNS.map((sign) =>
          slot('back-side', [0, sign * yb, backZ], [nS * thickness, TAB_MM, nB * thickness]),
        ),
      ],
    },
    {
      id: 'back',
      label: 'Belakang',
      size: [backWidth, innerHeight, nB * thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, innerHeight / 2, backZ], [0, 0, -EXPLODE_MM])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((y) =>
          tab(
            'back-side',
            [x * (backWidth / 2 + nS * thickness / 2), y * yb, 0],
            [nS * thickness, TAB_MM, nB * thickness],
          ),
        ),
      ),
    },
    {
      id: 'top',
      label: 'Atas',
      size: [w, nT * thickness, d],
      qty: 1,
      step: 3,
      placements: [transform([0, h - nT * thickness / 2, 0], [0, EXPLODE_MM, 0])],
      features: SIGNS.flatMap((x) =>
        SIGNS.map((z) =>
          slot('side-top', [x * sideX, 0, z * zt], [nS * thickness, nT * thickness, TAB_MM]),
        ),
      ),
    },
    {
      id: 'apron',
      label: 'Penguat depan',
      size: [backWidth, APRON_MM, nA * thickness],
      qty: 1,
      step: 3,
      placements: [transform([0, h - nT * thickness - APRON_MM / 2, apronZ], [0, EXPLODE_MM, 0])],
      features: [],
    },
  ]
}

/** The loaded Members of `parts()` at these Params and thickness (LOAD-RATING → How to rate). */
function structure(p: ParamValues, t: number): Member[] {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { side: nS, top: nT } = layers(p, t)

  const innerHeight = h - nT * thickness
  const backWidth = w - 2 * OVERHANG_MM - 2 * nS * thickness

  return [
    { kind: 'plate', part: 'top', span: d - 2 * BACK_INSET_MM, width: backWidth, share: 1 },
    {
      kind: 'rib',
      part: 'apron',
      height: APRON_MM,
      span: backWidth + nS * thickness,
      load: 'uniform',
      share: 0.5,
    },
    { kind: 'panel', part: 'back', height: innerHeight, width: backWidth, share: 0.5 },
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
  const thickness = Math.round(t)
  const { top: nT } = layers(p, t)
  const innerHeight = h - nT * thickness
  const topY = innerHeight + nT * thickness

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
  let bottom = topY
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
    at: { pos: [mugX, topY + mug[1] / 2, 0], rot: [0, 0, 0] },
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
  {
    id: 'apron-top',
    method: 'glue',
    a: 'apron',
    b: 'top',
    step: 3,
    text: 'Rekatkan Penguat depan rata di bawah tepi depan Atas dengan lem sepanjang tepinya dan tunggu kering sebelum Atas dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
  },
]

export const mejaBuku: Idea = {
  slug: 'meja-buku',
  name: 'Meja Buku',
  pitch: 'Meja kecil dari kardus bekas untuk membaca atau menaruh buku.',
  loadCase: 'Beban merata di atas Atas.',
  targetKg: TARGET_KG,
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
      text: 'Rekatkan lapisan Atas dan tunggu kering, lalu potong celahnya tepat pada garis agar sambungan rapat. Rekatkan Penguat depan di bawah tepi depan Atas lebih dulu, lalu letakkan Atas di atas rangka.',
    },
  ],
  usage,
}
