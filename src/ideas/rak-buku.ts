import { MAX_LAYERS } from '../structure/board'
import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Item, ItemColor, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
const LIP_MM = 60
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 6

/**
 * The layers of each Part (LOAD-RATING → Layers), shared by `parts()`, `structure()` and
 * `usage()`. The counts feed `iw`, `sd` and the spans, so settle them from the minimums
 * before returning.
 */
function layers(p: ParamValues, t: number): { side: number; lip: number; shelf: number; back: number } {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const target = TARGET_KG

  let counts = { side: 2, lip: 1, shelf: 2, back: 1 }
  for (let pass = 0; pass < MAX_LAYERS; pass++) {
    const iw = w - 2 * counts.side * thickness
    const next = {
      side: layersFor(
        target,
        (n) => capacityKg({ kind: 'panel', part: 'side', height: h / 2, width: d, share: 0.5 }, n, thickness),
        2,
      ),
      lip: layersFor(
        target,
        (n) =>
          capacityKg(
            {
              kind: 'rib',
              part: 'lip',
              height: LIP_MM,
              span: iw + counts.side * thickness,
              load: 'uniform',
              share: 1 / 6,
            },
            n,
            thickness,
          ),
        1,
      ),
      shelf: layersFor(
        target,
        (n) =>
          capacityKg(
            {
              kind: 'plate',
              part: 'shelf',
              span: d - INSET_MM - counts.back * thickness - counts.lip * thickness,
              width: iw,
              share: 1 / 3,
            },
            n,
            thickness,
          ),
        2,
      ),
      back: layersFor(
        target,
        (n) => capacityKg({ kind: 'panel', part: 'back', height: h / 2, width: iw, share: 0.5 }, n, thickness),
        1,
      ),
    }
    if (
      next.side === counts.side &&
      next.lip === counts.lip &&
      next.shelf === counts.shelf &&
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
  const { side: nS, lip: nL, shelf: nP, back: nB } = layers(p, t)

  const iw = w - 2 * nS * thickness
  const yb = Math.round(h / 4)
  const bz = -(d / 2 - INSET_MM - nB * thickness / 2)
  const sd = d - INSET_MM - nB * thickness
  const sz = (INSET_MM + nB * thickness) / 2
  const zq = Math.round(sd / 4)
  const ys = [LIP_MM + nP * thickness / 2, h / 2, h - INSET_MM - nP * thickness / 2]
  const lipZ = d / 2 - nL * thickness / 2

  const sideX = w / 2 - nS * thickness / 2
  const backTabX = [0, iw / 3, -iw / 3]

  return [
    {
      id: 'side',
      label: 'Sisi',
      size: [nS * thickness, h, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) => transform([sign * sideX, h / 2, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        ...SIGNS.map((sign) =>
          slot('back-side', [0, sign * yb, bz], [nS * thickness, TAB_MM, nB * thickness]),
        ),
        ...ys.flatMap((y) =>
          SIGNS.map((sign) =>
            slot('shelf-side', [0, y - h / 2, sz + sign * zq], [nS * thickness, nP * thickness, TAB_MM]),
          ),
        ),
      ],
    },
    {
      id: 'back',
      label: 'Belakang',
      size: [iw, h, nB * thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, h / 2, bz], [0, 0, -EXPLODE_MM])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((y) =>
            tab('back-side', [x * (iw / 2 + nS * thickness / 2), y * yb, 0], [nS * thickness, TAB_MM, nB * thickness]),
          ),
        ),
        ...ys.flatMap((y) =>
          backTabX.map((x) =>
            slot('shelf-back', [x, y - h / 2, 0], [TAB_MM, nP * thickness, nB * thickness]),
          ),
        ),
      ],
    },
    {
      id: 'shelf',
      label: 'Papan rak',
      size: [iw, nP * thickness, sd],
      qty: 3,
      step: 3,
      placements: ys.map((y) => transform([0, y, sz], [0, 0, EXPLODE_MM])),
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) =>
            tab('shelf-side', [x * (iw / 2 + nS * thickness / 2), 0, z * zq], [nS * thickness, nP * thickness, TAB_MM]),
          ),
        ),
        ...backTabX.map((x) =>
          tab('shelf-back', [x, 0, -sd / 2 - nB * thickness / 2], [TAB_MM, nP * thickness, nB * thickness]),
        ),
      ],
    },
    {
      id: 'lip',
      label: 'Penguat rak',
      size: [iw, LIP_MM, nL * thickness],
      qty: 3,
      step: 3,
      placements: ys.map((y) =>
        transform([0, y - nP * thickness / 2 - LIP_MM / 2, lipZ], [0, 0, EXPLODE_MM]),
      ),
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
  const { side: nS, lip: nL, back: nB } = layers(p, t)

  const iw = w - 2 * nS * thickness
  const sd = d - INSET_MM - nB * thickness

  return [
    { kind: 'plate', part: 'shelf', span: sd - nL * thickness, width: iw, share: 1 / 3 },
    {
      kind: 'rib',
      part: 'lip',
      height: LIP_MM,
      span: iw + nS * thickness,
      load: 'uniform',
      share: 1 / 6,
    },
    { kind: 'tabs', joint: 'shelf-side', bearing: 'flat', count: 4, width: TAB_MM, share: 1 / 3 },
    { kind: 'tabs', joint: 'shelf-back', bearing: 'flat', count: 3, width: TAB_MM, share: 1 / 6 },
    { kind: 'panel', part: 'side', height: h / 2, width: d, share: 0.5 },
    { kind: 'panel', part: 'back', height: h / 2, width: iw, share: 0.5 },
  ]
}

const SHELF_BOOKS: { size: Vec3; color: ItemColor }[] = [
  { size: [32, 230, 160], color: 'brand' },
  { size: [24, 205, 145], color: 'ink' },
  { size: [40, 240, 170], color: 'leaf' },
  { size: [28, 215, 150], color: 'sun' },
  { size: [36, 225, 155], color: 'plum' },
  { size: [22, 195, 140], color: 'kraft' },
  { size: [44, 235, 165], color: 'leaf' },
  { size: [30, 210, 150], color: 'brand' },
  { size: [26, 220, 150], color: 'ink' },
  { size: [34, 200, 145], color: 'sun' },
]
const BOOK_GAP_MM = 1
const SPINE_INSET_MM = 5
const DEPTH_MARGIN_MM = 10
const SLIDE_CLEAR_MM = 20
const BOOK_CLEARANCE_MM = 20

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { side: nS, shelf: nP, back: nB } = layers(p, t)

  const iw = w - 2 * nS * thickness
  const sd = d - INSET_MM - nB * thickness
  const ys = [LIP_MM + nP * thickness / 2, h / 2, h - INSET_MM - nP * thickness / 2]
  const items: Item[] = []

  // A book on a lower shelf slides out under the lip hanging from the shelf above it, so
  // its height stops that far short of the lip's bottom edge.
  ys.forEach((y, shelf) => {
    const above = shelf + 1 < ys.length ? ys[shelf + 1] - nP * thickness / 2 - LIP_MM : Number.POSITIVE_INFINITY
    const headroom = above - (y + nP * thickness / 2) - BOOK_CLEARANCE_MM
    let x = -iw / 2 + BOOK_GAP_MM
    for (let n = 0; ; n++) {
      const book = SHELF_BOOKS[(3 * shelf + n) % SHELF_BOOKS.length]
      const width = Math.max(1, Math.round(book.size[0]))
      if (x + width > iw / 2 - BOOK_GAP_MM) break
      const height = Math.max(1, Math.round(Math.min(book.size[1], headroom)))
      const depth = Math.max(1, Math.round(Math.min(book.size[2], sd - DEPTH_MARGIN_MM)))
      items.push({
        id: `book-${shelf + 1}-${n + 1}`,
        kind: 'book',
        size: [width, height, depth],
        at: {
          pos: [x + width / 2, y + nP * thickness / 2 + height / 2, d / 2 - SPINE_INSET_MM - depth / 2],
          rot: [0, 0, 0],
        },
        color: book.color,
        path: [[0, 0, depth + SPINE_INSET_MM + SLIDE_CLEAR_MM]],
      })
      x += width + BOOK_GAP_MM
    }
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
  {
    id: 'lip-shelf',
    method: 'glue',
    a: 'lip',
    b: 'shelf',
    step: 3,
    text: 'Rekatkan Penguat rak rata di bawah tepi depan tiap Papan rak dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
  },
  {
    id: 'shelf-back',
    method: 'tab-slot',
    a: 'shelf',
    b: 'back',
    step: 3,
    text: 'Masukkan ketiga lidah di tepi belakang tiap Papan rak ke celah pada Belakang sampai ujungnya rata dengan sisi luar. Celah menahan tepi belakang papan sehingga tidak turun, tanpa lem.',
  },
]

export const rakBuku: Idea = {
  slug: 'rak-buku',
  name: 'Rak Buku',
  pitch: 'Rak tiga papan dari kardus bekas untuk buku dan majalah.',
  loadCase: 'Beban merata di ketiga Papan rak, sepertiganya per papan.',
  targetKg: TARGET_KG,
  params: [
    { key: 'w', label: 'Lebar', min: 400, max: 800, default: 600 },
    { key: 'd', label: 'Kedalaman', min: 200, max: 300, default: 250 },
    { key: 'h', label: 'Tinggi', min: 500, max: 900, default: 700 },
  ],
  parts,
  structure,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan sisi',
      text: 'Untuk tiap Sisi, rekatkan lapisan kardus dengan lem dan tunggu kering. Potong bentuknya, lalu potong celah untuk Belakang dan Papan rak. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang belakang',
      text: 'Potong Belakang lengkap dengan lidah di kedua ujungnya. Baringkan satu Sisi dengan celah menghadap ke atas, lalu tancapkan lidah Belakang ke celahnya.',
    },
    {
      n: 3,
      title: 'Pasang papan rak',
      text: 'Rekatkan lapisan tiap Papan rak lalu potong lengkap dengan lidahnya. Rekatkan Penguat rak di bawah tepi depan tiap papan dan tunggu kering. Tancapkan ketiga papan ke Sisi yang berbaring, tekan Sisi kedua dari atas sampai semua lidah masuk, lalu berdirikan rak.',
    },
  ],
  usage,
}
