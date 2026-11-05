import { MAX_LAYERS } from '../structure/board'
import { capacityKg, layersFor } from '../structure/rate'
import { EXPLODE_MM, SIGNS, slot, tab, transform } from './build'
import type { Idea, Item, ItemColor, Joint, Member, Part, ParamValues, Usage, Vec3 } from './types'

const INSET_MM = 20
const TAB_MM = 40
const LIP_MM = 60
const BASE_LAYERS = 2
const TOP_LAYERS = 2
/** The design load every layer count must hold (Load cases). */
const TARGET_KG = 6

type LayerCounts = { side: number; back: number; shelf: number; lip: number }

/**
 * The layers of each Part (LOAD-RATING → Layers), shared by `parts()`, `structure()` and
 * `usage()`. The counts feed `iw`, `sd` and the spans, so settle them from the minimums
 * before returning.
 */
function layers(p: ParamValues, t: number): LayerCounts {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const target = TARGET_KG
  const module = Math.round((h - BASE_LAYERS * thickness) / 2)
  const brace = module / 2

  let counts: LayerCounts = { side: 2, back: 2, shelf: 2, lip: 1 }
  for (let pass = 0; pass < MAX_LAYERS; pass++) {
    const iw = w - 2 * INSET_MM - 2 * counts.side * thickness
    const sd = d - INSET_MM - counts.back * thickness
    const next: LayerCounts = {
      side: layersFor(
        target,
        (n) =>
          Math.min(
            capacityKg({ kind: 'panel', part: 'side', height: brace, width: d, share: 0.5 }, n, thickness),
            capacityKg(
              { kind: 'tabs', joint: 'side-seam', bearing: 'edge', count: 2, share: 0.5 },
              { a: n, b: n },
              thickness,
            ),
          ),
        2,
      ),
      back: layersFor(
        target,
        (n) =>
          Math.min(
            capacityKg({ kind: 'panel', part: 'back', height: brace, width: iw, share: 0.5 }, n, thickness),
            capacityKg(
              { kind: 'tabs', joint: 'back-seam', bearing: 'edge', count: 2, share: 0.5 },
              { a: n, b: n },
              thickness,
            ),
          ),
        2,
      ),
      shelf: layersFor(
        target,
        (n) =>
          Math.min(
            capacityKg(
              { kind: 'plate', part: 'shelf', span: sd - counts.lip * thickness, width: iw, share: 1 / 3 },
              n,
              thickness,
            ),
            capacityKg(
              { kind: 'tabs', joint: 'shelf-side', bearing: 'flat', count: 4, width: TAB_MM, share: 1 / 3 },
              { a: n, b: counts.side },
              thickness,
            ),
            capacityKg(
              { kind: 'tabs', joint: 'shelf-back', bearing: 'flat', count: 3, width: TAB_MM, share: 1 / 6 },
              { a: n, b: counts.back },
              thickness,
            ),
          ),
        2,
      ),
      lip: layersFor(
        target,
        (n) =>
          capacityKg(
            { kind: 'rib', part: 'lip', height: LIP_MM, span: iw + counts.side * thickness, load: 'uniform', share: 1 / 6 },
            n,
            thickness,
          ),
        1,
      ),
    }
    if (
      next.side === counts.side &&
      next.back === counts.back &&
      next.shelf === counts.shelf &&
      next.lip === counts.lip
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
  const { side: nS, back: nB, shelf: nP, lip: nL } = layers(p, t)

  const baseT = BASE_LAYERS * thickness
  const topT = TOP_LAYERS * thickness
  const module = Math.round((h - baseT) / 2)
  const total = baseT + 2 * module
  const seamY = baseT + module
  const sideLowY = baseT + module / 2
  const sideHighY = seamY + module / 2

  const iw = w - 2 * INSET_MM - 2 * nS * thickness
  const sideX = w / 2 - INSET_MM - (nS * thickness) / 2
  const bz = -(d / 2 - INSET_MM - (nB * thickness) / 2)
  const sd = d - INSET_MM - nB * thickness
  const sz = (INSET_MM + nB * thickness) / 2
  const zq = Math.round(sd / 4)
  const zEdge = Math.round(d / 4)
  const ybL = Math.round(module / 4)
  const upperBackH = module - topT
  const upperBackY = seamY + upperBackH / 2
  const ybU = Math.round(upperBackH / 4)
  const lowerShelfY = baseT + module / 2
  const middleShelfY = seamY + nP * thickness + 10
  const upperShelfY = baseT + (3 * module) / 2
  const lipZ = d / 2 - (nL * thickness) / 2
  const topY = total - topT / 2
  const xq = Math.round(iw / 4)
  const backTabX = [0, iw / 3, -iw / 3]

  return [
    {
      id: 'side',
      label: 'Sisi bawah',
      size: [nS * thickness, module, d],
      qty: 2,
      step: 1,
      placements: SIGNS.map((sign) => transform([sign * sideX, sideLowY, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        ...SIGNS.map((sign) =>
          tab('side-base', [0, -module / 2 - baseT / 2, sign * zEdge], [nS * thickness, baseT, TAB_MM]),
        ),
        ...SIGNS.map((y) =>
          slot('back-side', [0, y * ybL, bz], [nS * thickness, TAB_MM, nB * thickness]),
        ),
        ...SIGNS.map((sign) =>
          slot('shelf-side', [0, 0, sz + sign * zq], [nS * thickness, nP * thickness, TAB_MM]),
        ),
        ...SIGNS.map((sign) =>
          slot('side-seam', [0, module / 2 - TAB_MM / 2, sign * zEdge], [nS * thickness, TAB_MM, TAB_MM]),
        ),
      ],
    },
    {
      id: 'side-upper',
      label: 'Sisi atas',
      size: [nS * thickness, module, d],
      qty: 2,
      step: 4,
      placements: SIGNS.map((sign) => transform([sign * sideX, sideHighY, 0], [sign * EXPLODE_MM, 0, 0])),
      features: [
        ...SIGNS.map((sign) =>
          tab('side-seam', [0, -module / 2 - TAB_MM / 2, sign * zEdge], [nS * thickness, TAB_MM, TAB_MM]),
        ),
        ...SIGNS.map((sign) =>
          slot('shelf-upper-side', [0, middleShelfY - sideHighY, sz + sign * zq], [nS * thickness, nP * thickness, TAB_MM]),
        ),
        ...SIGNS.map((sign) =>
          slot('shelf-upper-side', [0, upperShelfY - sideHighY, sz + sign * zq], [nS * thickness, nP * thickness, TAB_MM]),
        ),
        ...SIGNS.map((y) =>
          slot('back-upper-side', [0, y * ybU - topT / 2, bz], [nS * thickness, TAB_MM, nB * thickness]),
        ),
        ...SIGNS.map((sign) =>
          slot('top-side', [0, module / 2 - topT / 2, sign * zEdge], [nS * thickness, topT, TAB_MM]),
        ),
      ],
    },
    {
      id: 'base',
      label: 'Alas',
      size: [w, baseT, d],
      qty: 1,
      step: 1,
      placements: [transform([0, baseT / 2, 0], [0, 0, 0])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) =>
            slot('side-base', [x * sideX, 0, z * zEdge], [nS * thickness, baseT, TAB_MM]),
          ),
        ),
      ],
    },
    {
      id: 'top',
      label: 'Atas',
      size: [iw, topT, d],
      qty: 1,
      step: 5,
      placements: [transform([0, topY, 0], [0, EXPLODE_MM, 0])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) =>
            tab('top-side', [x * (iw / 2 + (nS * thickness) / 2), 0, z * zEdge], [nS * thickness, topT, TAB_MM]),
          ),
        ),
      ],
    },
    {
      id: 'back-lower',
      label: 'Belakang bawah',
      size: [iw, module, nB * thickness],
      qty: 1,
      step: 2,
      placements: [transform([0, baseT + module / 2, bz], [0, 0, -EXPLODE_MM])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((y) =>
            tab(
              'back-side',
              [x * (iw / 2 + (nS * thickness) / 2), y * ybL, 0],
              [nS * thickness, TAB_MM, nB * thickness],
            ),
          ),
        ),
        ...backTabX.map((x) =>
          slot('shelf-back', [x, 0, 0], [TAB_MM, nP * thickness, nB * thickness]),
        ),
        ...SIGNS.map((x) =>
          slot('back-seam', [x * xq, module / 2 - TAB_MM / 2, 0], [TAB_MM, TAB_MM, nB * thickness]),
        ),
      ],
    },
    {
      id: 'back-upper',
      label: 'Belakang atas',
      size: [iw, upperBackH, nB * thickness],
      qty: 1,
      step: 4,
      placements: [transform([0, upperBackY, bz], [0, 0, -EXPLODE_MM])],
      features: [
        ...SIGNS.map((x) =>
          tab('back-seam', [x * xq, -upperBackH / 2 - TAB_MM / 2, 0], [TAB_MM, TAB_MM, nB * thickness]),
        ),
        ...SIGNS.flatMap((x) =>
          SIGNS.map((y) =>
            tab(
              'back-upper-side',
              [x * (iw / 2 + (nS * thickness) / 2), y * ybU, 0],
              [nS * thickness, TAB_MM, nB * thickness],
            ),
          ),
        ),
        ...backTabX.flatMap((x) =>
          [middleShelfY, upperShelfY].map((y) =>
            slot('shelf-upper-back', [x, y - upperBackY, 0], [TAB_MM, nP * thickness, nB * thickness]),
          ),
        ),
      ],
    },
    {
      id: 'shelf',
      label: 'Papan rak bawah',
      size: [iw, nP * thickness, sd],
      qty: 1,
      step: 3,
      placements: [transform([0, lowerShelfY, sz], [0, 0, EXPLODE_MM])],
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) =>
            tab('shelf-side', [x * (iw / 2 + (nS * thickness) / 2), 0, z * zq], [nS * thickness, nP * thickness, TAB_MM]),
          ),
        ),
        ...backTabX.map((x) =>
          tab('shelf-back', [x, 0, -sd / 2 - (nB * thickness) / 2], [TAB_MM, nP * thickness, nB * thickness]),
        ),
      ],
    },
    {
      id: 'shelf-upper',
      label: 'Papan rak atas',
      size: [iw, nP * thickness, sd],
      qty: 2,
      step: 5,
      placements: [middleShelfY, upperShelfY].map((y) => transform([0, y, sz], [0, 0, EXPLODE_MM])),
      features: [
        ...SIGNS.flatMap((x) =>
          SIGNS.map((z) =>
            tab(
              'shelf-upper-side',
              [x * (iw / 2 + (nS * thickness) / 2), 0, z * zq],
              [nS * thickness, nP * thickness, TAB_MM],
            ),
          ),
        ),
        ...backTabX.map((x) =>
          tab('shelf-upper-back', [x, 0, -sd / 2 - (nB * thickness) / 2], [TAB_MM, nP * thickness, nB * thickness]),
        ),
      ],
    },
    {
      id: 'lip',
      label: 'Penguat rak bawah',
      size: [iw, LIP_MM, nL * thickness],
      qty: 1,
      step: 3,
      placements: [transform([0, lowerShelfY - (nP * thickness) / 2 - LIP_MM / 2, lipZ], [0, 0, EXPLODE_MM])],
      features: [],
    },
    {
      id: 'lip-upper',
      label: 'Penguat rak atas',
      size: [iw, LIP_MM, nL * thickness],
      qty: 2,
      step: 5,
      placements: [middleShelfY, upperShelfY].map((y) =>
        transform([0, y - (nP * thickness) / 2 - LIP_MM / 2, lipZ], [0, 0, EXPLODE_MM]),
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
  const { side: nS, back: nB, shelf: nP, lip: nL } = layers(p, t)

  const module = Math.round((h - BASE_LAYERS * thickness) / 2)
  const iw = w - 2 * INSET_MM - 2 * nS * thickness
  const sd = d - INSET_MM - nB * thickness

  return [
    { kind: 'plate', part: 'shelf', span: sd - nL * thickness, width: iw, share: 1 / 3 },
    { kind: 'plate', part: 'shelf-upper', span: sd - nL * thickness, width: iw, share: 1 / 3 },
    { kind: 'rib', part: 'lip', height: LIP_MM, span: iw + nS * thickness, load: 'uniform', share: 1 / 6 },
    { kind: 'rib', part: 'lip-upper', height: LIP_MM, span: iw + nS * thickness, load: 'uniform', share: 1 / 6 },
    { kind: 'tabs', joint: 'shelf-side', bearing: 'flat', count: 4, width: TAB_MM, share: 1 / 3 },
    { kind: 'tabs', joint: 'shelf-upper-side', bearing: 'flat', count: 4, width: TAB_MM, share: 1 / 3 },
    { kind: 'tabs', joint: 'shelf-back', bearing: 'flat', count: 3, width: TAB_MM, share: 1 / 6 },
    { kind: 'tabs', joint: 'shelf-upper-back', bearing: 'flat', count: 3, width: TAB_MM, share: 1 / 6 },
    { kind: 'tabs', joint: 'side-seam', bearing: 'edge', count: 2, share: 0.5 },
    { kind: 'tabs', joint: 'back-seam', bearing: 'edge', count: 2, share: 0.5 },
    { kind: 'panel', part: 'side', height: module / 2, width: d, share: 0.5 },
    { kind: 'panel', part: 'side-upper', height: module / 2, width: d, share: 0.5 },
    { kind: 'panel', part: 'back-lower', height: module / 2, width: iw, share: 0.5 },
    { kind: 'panel', part: 'back-upper', height: module / 2, width: iw, share: 0.5 },
  ]
}

const COLORS: ItemColor[] = ['brand', 'leaf', 'sun', 'plum', 'ink', 'kraft']
const SHIRT_HEIGHT_MM = 50
const SHIRT_STACK = 2
const SHIRT_MAX_WIDTH_MM = 260
const SHIRT_MAX_DEPTH_MM = 190
const SLIDE_CLEAR_MM = 40

function usage(p: ParamValues, t: number): Usage {
  const w = Math.round(p.w)
  const d = Math.round(p.d)
  const h = Math.round(p.h)
  const thickness = Math.round(t)
  const { side: nS, back: nB, shelf: nP } = layers(p, t)

  const baseT = BASE_LAYERS * thickness
  const module = Math.round((h - baseT) / 2)
  const iw = w - 2 * INSET_MM - 2 * nS * thickness
  const sd = d - INSET_MM - nB * thickness
  const sz = (INSET_MM + nB * thickness) / 2
  const shelfY = [baseT + module / 2, baseT + module + nP * thickness + 10, baseT + (3 * module) / 2]

  const width = Math.max(40, Math.min(SHIRT_MAX_WIDTH_MM, Math.round(iw / 2) - 20))
  const depth = Math.max(40, Math.min(SHIRT_MAX_DEPTH_MM, Math.round(sd) - 20))
  const columnX = Math.round(iw / 4)
  const slide = Math.round(d / 2 - sz + depth / 2 + SLIDE_CLEAR_MM)

  const items: Item[] = []
  shelfY.forEach((y, shelf) => {
    const top = y + (nP * thickness) / 2
    SIGNS.forEach((sign, column) => {
      for (let n = 0; n < SHIRT_STACK; n++) {
        items.push({
          id: `shirt-${shelf + 1}-${column + 1}-${n + 1}`,
          kind: 'shirt',
          size: [width, SHIRT_HEIGHT_MM, depth],
          at: {
            pos: [sign * columnX, top + (n + 0.5) * SHIRT_HEIGHT_MM, sz] as Vec3,
            rot: [0, 0, 0],
          },
          color: COLORS[(shelf * 2 * SHIRT_STACK + column * SHIRT_STACK + n) % COLORS.length],
          path: [[0, 0, slide]],
        })
      }
    })
  })

  return { openings: [], items }
}

const joints: Joint[] = [
  {
    id: 'side-base',
    method: 'tab-slot',
    a: 'side',
    b: 'base',
    step: 1,
    text: 'Tancapkan lidah di tepi bawah tiap Sisi bawah ke celah Alas sampai Sisi berdiri rapat. Beri setitik lem pada lidah bila lemari sering dipindahkan.',
  },
  {
    id: 'back-side',
    method: 'tab-slot',
    a: 'back-lower',
    b: 'side',
    step: 2,
    text: 'Masukkan keempat lidah Belakang bawah ke celah pada kedua Sisi bawah sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem.',
  },
  {
    id: 'shelf-side',
    method: 'tab-slot',
    a: 'shelf',
    b: 'side',
    step: 3,
    text: 'Masukkan lidah di kedua ujung Papan rak bawah ke celah pada Sisi bawah. Celah menahan papan sehingga tidak turun saat diberi pakaian, tanpa lem.',
  },
  {
    id: 'shelf-back',
    method: 'tab-slot',
    a: 'shelf',
    b: 'back-lower',
    step: 3,
    text: 'Masukkan ketiga lidah di tepi belakang Papan rak bawah ke celah pada Belakang bawah sampai ujungnya rata dengan sisi luar.',
  },
  {
    id: 'lip-shelf',
    method: 'glue',
    a: 'lip',
    b: 'shelf',
    step: 3,
    text: 'Rekatkan Penguat rak bawah rata di bawah tepi depan Papan rak bawah dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
  },
  {
    id: 'side-seam',
    method: 'tab-slot',
    a: 'side-upper',
    b: 'side',
    step: 4,
    text: 'Tancapkan lidah di tepi bawah tiap Sisi atas ke celah di tepi atas Sisi bawah, lalu tekan sampai kedua tepinya bertemu. Sambungan ini yang memikul tingkat atas, jadi potong celahnya pas.',
  },
  {
    id: 'back-seam',
    method: 'tab-slot',
    a: 'back-upper',
    b: 'back-lower',
    step: 4,
    text: 'Tancapkan lidah di tepi bawah Belakang atas ke celah di tepi atas Belakang bawah sampai rata dengan permukaannya.',
  },
  {
    id: 'back-upper-side',
    method: 'tab-slot',
    a: 'back-upper',
    b: 'side-upper',
    step: 4,
    text: 'Masukkan keempat lidah Belakang atas ke celah pada kedua Sisi atas sampai ujungnya rata dengan sisi luar.',
  },
  {
    id: 'shelf-upper-side',
    method: 'tab-slot',
    a: 'shelf-upper',
    b: 'side-upper',
    step: 5,
    text: 'Masukkan lidah di kedua ujung tiap Papan rak atas ke celah pada Sisi atas. Celah menahan papan sehingga tidak turun saat diberi pakaian, tanpa lem.',
  },
  {
    id: 'shelf-upper-back',
    method: 'tab-slot',
    a: 'shelf-upper',
    b: 'back-upper',
    step: 5,
    text: 'Masukkan ketiga lidah di tepi belakang tiap Papan rak atas ke celah pada Belakang atas sampai ujungnya rata dengan sisi luar.',
  },
  {
    id: 'lip-upper-shelf',
    method: 'glue',
    a: 'lip-upper',
    b: 'shelf-upper',
    step: 5,
    text: 'Rekatkan Penguat rak atas rata di bawah tepi depan tiap Papan rak atas dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem.',
  },
  {
    id: 'top-side',
    method: 'tab-slot',
    a: 'top',
    b: 'side-upper',
    step: 5,
    text: 'Tancapkan lidah Atas ke celah di tepi atas kedua Sisi atas sampai rata. Atas mengunci kedua sisi supaya lemari tidak bergoyang.',
  },
]

export const lemariPakaian: Idea = {
  slug: 'lemari-pakaian',
  name: 'Lemari Pakaian',
  pitch: 'Lemari dua tingkat dari kardus bekas untuk pakaian lipat.',
  loadCase: 'Beban merata di ketiga Papan rak, sepertiganya per papan.',
  targetKg: TARGET_KG,
  params: [
    { key: 'w', label: 'Lebar', min: 500, max: 640, default: 600 },
    { key: 'd', label: 'Kedalaman', min: 300, max: 450, default: 400 },
    { key: 'h', label: 'Tinggi', min: 1200, max: 1500, default: 1400 },
  ],
  parts,
  structure,
  joints,
  steps: [
    {
      n: 1,
      title: 'Siapkan alas dan sisi bawah',
      text: 'Rekatkan dua lapis kardus untuk Alas dan tunggu kering, lalu potong celah untuk kedua Sisi bawah. Untuk tiap Sisi bawah, rekatkan lapisannya, potong bentuknya lengkap dengan lidah di tepi bawah, lalu potong celah untuk Belakang bawah, Papan rak bawah dan Sisi atas. Ukuran dan letaknya ada di Daftar bagian.',
    },
    {
      n: 2,
      title: 'Pasang belakang bawah',
      text: 'Potong Belakang bawah lengkap dengan lidah di kedua ujungnya. Baringkan Alas, lalu tancapkan lidah kedua Sisi bawah ke celahnya dan tidurkan keduanya ke samping. Masukkan lidah Belakang bawah ke celah kedua Sisi bawah sampai rata.',
    },
    {
      n: 3,
      title: 'Pasang papan rak bawah',
      text: 'Rekatkan lapisan Papan rak bawah lalu potong lengkap dengan lidahnya. Tancapkan lidahnya ke celah Sisi bawah dan Belakang bawah, rekatkan Penguat rak bawah di bawah tepi depannya, lalu tunggu kering.',
    },
    {
      n: 4,
      title: 'Pasang sisi atas dan belakang atas',
      text: 'Rekatkan lapisan kedua Sisi atas dan potong celahnya. Tancapkan lidah di tepi bawah tiap Sisi atas ke celah di tepi atas Sisi bawah. Pasang Belakang atas dengan lidah ke celah Sisi atas dan lidah bawahnya ke tepi atas Belakang bawah.',
    },
    {
      n: 5,
      title: 'Pasang papan rak atas dan atas',
      text: 'Tancapkan kedua Papan rak atas ke celah Sisi atas dan Belakang atas, lalu rekatkan Penguat rak atas di bawah tepi depan tiap papan. Terakhir tancapkan lidah Atas ke celah tepi atas kedua Sisi atas sampai rata.',
    },
  ],
  usage,
}
