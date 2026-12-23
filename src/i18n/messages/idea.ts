import type { Localized } from '../locale'

const id = {
  size: 'Ukuran',
  partsList: 'Daftar bagian',
  assembly: 'Cara merakit',
  terms: 'Istilah',
  part: 'Bagian',
  quantity: 'Jumlah',
  sizeMm: 'Ukuran (mm)',
  needsLargeCardboard: 'perlu kardus besar',
  layers: (n: number) => `${n} lapis`,
  layer: 'Lapisan',
  step: 'Langkah',
  adjustedTo: (mm: number) => `Disesuaikan ke ${mm} mm agar muat di kardusmu`,
  thicknessFromLink: (mm: number) => `Ketebalan dari tautan: ${mm} mm`,
  useMyCardboard: 'Pakai kardusku',
  spliceCount: (n: number) => `${n} sambungan tumpang`,
  fitStatus: {
    fits: 'Pas',
    'fits-with-splices': 'Pas dengan sambungan tumpang',
    'too-large': 'Terlalu besar',
  },
  maximumLoad: (kg: string) => `Beban maksimal: ${kg}`,
  howCalculated: 'Cara menghitung',
  check: (subject: string, mode: string, kg: string) => `${subject}: ${mode} pada ${kg}`,
  tabsFrom: (a: string, b: string) => `Lidah ${a} ke ${b}`,
  limitingSuffix: ' (penentu)',
  belowTarget: (targetKg: number) =>
    `Di bawah target ${targetKg} kg untuk ukuran dan tebal kardus ini. Pakai kardus lebih tebal atau kecilkan ukurannya.`,
  calculatedFor: (mm: number) =>
    `Dihitung untuk kardus ${mm} mm dari kekuatan kardus gelombang, dengan memperhitungkan udara lembap, beban yang dibiarkan berbulan-bulan dan faktor aman 1,5.`,
  cutTab: (count: number, along: number, out: number, edge: string, gap: number, gapEdge: string) =>
    `${count} lidah ${along} × ${out} mm di tepi ${edge}, ${gap} mm dari tepi ${gapEdge}`,
  cutSlot: (
    count: number,
    a: number,
    b: number,
    firstGap: number,
    firstEdge: string,
    secondGap: number,
    secondEdge: string,
  ) =>
    `${count} celah ${a} × ${b} mm, ${firstGap} mm dari tepi ${firstEdge} dan ${secondGap} mm dari tepi ${secondEdge}`,
  cutNotchOnEdge: (count: number, a: number, b: number, edge: string, gap: number, gapEdge: string) =>
    `${count} takik ${a} × ${b} mm di tepi ${edge}, ${gap} mm dari tepi ${gapEdge}`,
  cutNotchBetweenEdges: (count: number, a: number, b: number, edge: string, otherEdge: string) =>
    `${count} takik ${a} × ${b} mm di tepi ${edge} dan tepi ${otherEdge}`,
  partDetails: 'Detail bagian',
  closePartDetails: 'Tutup detail bagian',
  partDetailsDescription: 'Ukuran dan langkah pemasangan bagian ini.',
  joinedWithOverlap: (mm: number) => `Disambung dengan tumpang ${mm} mm`,
  joints: 'Sambungan',
  jointLine: (method: string, other: string, step: number) => `${method} dengan ${other} · Langkah ${step}`,
}

const en: typeof id = {
  size: 'Size',
  partsList: 'Parts list',
  assembly: 'Assembly',
  terms: 'Terms',
  part: 'Part',
  quantity: 'Quantity',
  sizeMm: 'Size (mm)',
  needsLargeCardboard: 'needs large cardboard',
  layers: (n: number) => `${n} layers`,
  layer: 'Layers',
  step: 'Step',
  adjustedTo: (mm: number) => `Adjusted to ${mm} mm to fit your cardboard`,
  thicknessFromLink: (mm: number) => `Thickness from link: ${mm} mm`,
  useMyCardboard: 'Use my cardboard',
  spliceCount: (n: number) => `${n} overlap ${n === 1 ? 'splice' : 'splices'}`,
  fitStatus: {
    fits: 'Fits',
    'fits-with-splices': 'Fits with overlap splices',
    'too-large': 'Too large',
  },
  maximumLoad: (kg: string) => `Maximum load: ${kg}`,
  howCalculated: "How it's calculated",
  check: (subject: string, mode: string, kg: string) => `${subject}: ${mode} at ${kg}`,
  tabsFrom: (a: string, b: string) => `Tabs from ${a} to ${b}`,
  limitingSuffix: ' (limiting)',
  belowTarget: (targetKg: number) =>
    `Below the ${targetKg} kg target for this size and cardboard thickness. Use thicker cardboard or reduce the size.`,
  calculatedFor: (mm: number) =>
    `Calculated for ${mm} mm cardboard from the strength of corrugated cardboard, allowing for humid air, loads left in place for months and a safety factor of 1.5.`,
  cutTab: (count: number, along: number, out: number, edge: string, gap: number, gapEdge: string) =>
    `${count} ${count === 1 ? 'tab' : 'tabs'} ${along} × ${out} mm on the ${edge} edge, ${gap} mm from the ${gapEdge} edge`,
  cutSlot: (
    count: number,
    a: number,
    b: number,
    firstGap: number,
    firstEdge: string,
    secondGap: number,
    secondEdge: string,
  ) =>
    `${count} ${count === 1 ? 'slot' : 'slots'} ${a} × ${b} mm, ${firstGap} mm from the ${firstEdge} edge and ${secondGap} mm from the ${secondEdge} edge`,
  cutNotchOnEdge: (count: number, a: number, b: number, edge: string, gap: number, gapEdge: string) =>
    `${count} ${count === 1 ? 'notch' : 'notches'} ${a} × ${b} mm on the ${edge} edge, ${gap} mm from the ${gapEdge} edge`,
  cutNotchBetweenEdges: (count: number, a: number, b: number, edge: string, otherEdge: string) =>
    `${count} ${count === 1 ? 'notch' : 'notches'} ${a} × ${b} mm on the ${edge} edge and the ${otherEdge} edge`,
  partDetails: 'Part details',
  closePartDetails: 'Close part details',
  partDetailsDescription: "This part's size and assembly step.",
  joinedWithOverlap: (mm: number) => `Joined with a ${mm} mm overlap`,
  joints: 'Joints',
  jointLine: (method: string, other: string, step: number) => `${method} with ${other} · Step ${step}`,
}

export const ideaMessages: Localized<typeof id> = { id, en }
