import type { Localized, Locale } from '../i18n/locale'
import type { Joint, JointMethod } from './types'

/** The UI name of each Joint method. */
export const JOINT_METHOD_LABELS: Localized<Record<JointMethod, string>> = {
  id: {
    'tab-slot': 'Lidah dan celah',
    'slot-lock': 'Celah silang',
    glue: 'Lem',
    tie: 'Ikat',
  },
  en: {
    'tab-slot': 'Tab and slot',
    'slot-lock': 'Cross slot',
    glue: 'Glue',
    tie: 'Tie',
  },
}

export type JointTermKey = JointMethod | 'layers' | 'splice'

export type JointTerm = {
  label: string
  picture: string
  definition: (overlapMm: number) => string
}

function terms(locale: Locale): Record<JointTermKey, JointTerm> {
  const labels = JOINT_METHOD_LABELS[locale]
  if (locale === 'en') {
    return {
      'tab-slot': {
        label: labels['tab-slot'],
        picture: '/joints/tab-slot.svg',
        definition: () =>
          'A tab on the edge of one part goes into a slot in the other and holds it without glue.',
      },
      'slot-lock': {
        label: labels['slot-lock'],
        picture: '/joints/slot-lock.svg',
        definition: () =>
          'Both parts are notched to the middle, then slid together crosswise until they lock.',
      },
      glue: {
        label: labels.glue,
        picture: '/joints/glue.svg',
        definition: () =>
          'The surfaces that meet are glued together. Used when a cardboard lock is not enough.',
      },
      tie: {
        label: labels.tie,
        picture: '/joints/tie.svg',
        definition: () => 'String goes through holes in both parts and is tied.',
      },
      layers: {
        label: 'Layers',
        picture: '/joints/layers.svg',
        definition: () =>
          'Several sheets of cardboard are glued flat together to make the part thicker and stronger.',
      },
      splice: {
        label: 'Overlap splice',
        picture: '/joints/splice.svg',
        definition: (overlapMm) =>
          `A part larger than your cardboard is cut up, then the ends are overlapped by ${overlapMm} mm and glued.`,
      },
    }
  }
  return {
    'tab-slot': {
      label: labels['tab-slot'],
      picture: '/joints/tab-slot.svg',
      definition: () =>
        'Lidah di tepi satu bagian masuk ke celah di bagian lain dan menahannya tanpa lem.',
    },
    'slot-lock': {
      label: labels['slot-lock'],
      picture: '/joints/slot-lock.svg',
      definition: () =>
        'Kedua bagian diberi takik sampai tengah, lalu disisipkan bersilang hingga terkunci.',
    },
    glue: {
      label: labels.glue,
      picture: '/joints/glue.svg',
      definition: () => 'Permukaan yang bertemu direkatkan dengan lem. Dipakai bila kunci kardus tidak cukup.',
    },
    tie: {
      label: labels.tie,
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
}

/** Every term a Visitor meets, with its generic picture and its one-line definition. */
export const JOINT_TERMS: Localized<Record<JointTermKey, JointTerm>> = {
  id: terms('id'),
  en: terms('en'),
}

/** The Joints made in Step `n`, in Idea order. */
export function jointsOfStep(joints: Joint[], n: number): Joint[] {
  return joints.filter((joint) => joint.step === n)
}

/** The Joint methods this Idea uses, unique, in first-use order. */
export function jointMethodsOf(joints: Joint[]): JointMethod[] {
  return [...new Set(joints.map((joint) => joint.method))]
}
