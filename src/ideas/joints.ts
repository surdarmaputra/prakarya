import type { Joint, JointMethod } from './types'

/** The UI name of each Joint method. */
export const JOINT_METHOD_LABELS: Record<JointMethod, string> = {
  'tab-slot': 'Lidah dan celah',
  'slot-lock': 'Celah silang',
  glue: 'Lem',
  tie: 'Ikat',
}

export type JointTermKey = JointMethod | 'layers' | 'splice'

export type JointTerm = {
  label: string
  picture: string
  definition: (overlapMm: number) => string
}

/** Every term a Visitor meets, with its generic picture and its one-line definition. */
export const JOINT_TERMS: Record<JointTermKey, JointTerm> = {
  'tab-slot': {
    label: JOINT_METHOD_LABELS['tab-slot'],
    picture: '/joints/tab-slot.svg',
    definition: () =>
      'Lidah di tepi satu bagian masuk ke celah di bagian lain dan menahannya tanpa lem.',
  },
  'slot-lock': {
    label: JOINT_METHOD_LABELS['slot-lock'],
    picture: '/joints/slot-lock.svg',
    definition: () =>
      'Kedua bagian diberi takik sampai tengah, lalu disisipkan bersilang hingga terkunci.',
  },
  glue: {
    label: JOINT_METHOD_LABELS.glue,
    picture: '/joints/glue.svg',
    definition: () => 'Permukaan yang bertemu direkatkan dengan lem. Dipakai bila kunci kardus tidak cukup.',
  },
  tie: {
    label: JOINT_METHOD_LABELS.tie,
    picture: '/joints/tie.svg',
    definition: () => 'Tali dimasukkan ke lubang di kedua bagian lalu diikat.',
  },
  layers: {
    label: 'Lapis',
    picture: '/joints/layers.svg',
    definition: () =>
      'Beberapa lembar kardus direkatkan rata dengan lem agar bagian lebih tebal dan kuat.',
  },
  splice: {
    label: 'Sambungan tumpang',
    picture: '/joints/splice.svg',
    definition: (overlapMm) =>
      `Bagian yang lebih besar dari kardusmu dipotong, lalu ujung potongannya ditumpuk ${overlapMm} mm dan direkatkan.`,
  },
}

/** The Joints made in Step `n`, in Idea order. */
export function jointsOfStep(joints: Joint[], n: number): Joint[] {
  return joints.filter((joint) => joint.step === n)
}

/** The Joint methods this Idea uses, unique, in first-use order. */
export function jointMethodsOf(joints: Joint[]): JointMethod[] {
  return [...new Set(joints.map((joint) => joint.method))]
}
