import type { Feature, Idea, Joint, Part, ParamValues, Placement, Vec3 } from './types'

const EXPLODE_MM = 150
const OVERHANG_MM = 20
const BACK_INSET_MM = 20
const TAB_MM = 40

const SIGNS = [-1, 1]

function transform(pos: Vec3, offset: Vec3): Placement {
  return {
    assembled: { pos, rot: [0, 0, 0] },
    exploded: { pos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]], rot: [0, 0, 0] },
  }
}

function tab(joint: string, at: Vec3, size: Vec3): Feature {
  return { kind: 'tab', joint, at, size }
}

function slot(joint: string, at: Vec3, size: Vec3): Feature {
  return { kind: 'slot', joint, at, size }
}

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
}
