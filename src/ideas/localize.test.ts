import { afterEach, describe, expect, it } from 'vitest'
import { defaultParams, getIdea } from '~/ideas'
import { ENGLISH } from './en'
import { localizeIdea } from './localize'
import type { IdeaText } from './localize'
import { mejaBuku } from './meja-buku'

const SLUG = mejaBuku.slug

const text: IdeaText = {
  name: 'Book Desk',
  pitch: 'A small desk from scrap cardboard.',
  loadCase: 'Even load on Top.',
  params: { w: 'Width', d: 'Depth', h: 'Height' },
  parts: { side: 'Side', back: 'Back', top: 'Top', apron: 'Front brace' },
  joints: { 'back-side': 'Slide the tabs of Back into Side.', 'side-top': 'Press Top onto the tabs.', 'apron-top': 'Glue the brace.' },
  steps: [
    { title: 'Prepare the sides', text: 'Glue the layers.' },
    { title: 'Fit the back', text: 'Stand the sides.' },
    { title: 'Fit the top', text: 'Lower the top.' },
  ],
}

afterEach(() => {
  delete ENGLISH[SLUG]
})

describe('localizeIdea', () => {
  it('returns the same object for Indonesian', () => {
    ENGLISH[SLUG] = text
    expect(localizeIdea(mejaBuku, 'id')).toBe(mejaBuku)
  })

  it('returns the same object when the slug has no English text', () => {
    const idea = getIdea(SLUG)!
    delete ENGLISH[idea.slug]
    expect(ENGLISH[idea.slug]).toBeUndefined()
    expect(localizeIdea(idea, 'en')).toBe(idea)
  })

  it('swaps English labels and text while keeping geometry and ids unchanged', () => {
    ENGLISH[SLUG] = text
    const localized = localizeIdea(mejaBuku, 'en')
    const params = defaultParams(mejaBuku)
    const before = mejaBuku.parts(params, 5)
    const after = localized.parts(params, 5)

    expect(localized).not.toBe(mejaBuku)
    expect(localized.slug).toBe(mejaBuku.slug)
    expect(localized.targetKg).toBe(mejaBuku.targetKg)
    expect(localized.name).toBe(text.name)
    expect(localized.pitch).toBe(text.pitch)
    expect(localized.loadCase).toBe(text.loadCase)
    expect(localized.params.map((param) => [param.key, param.label])).toEqual([
      ['w', 'Width'],
      ['d', 'Depth'],
      ['h', 'Height'],
    ])
    expect(localized.params.map((param) => [param.min, param.max, param.default])).toEqual(
      mejaBuku.params.map((param) => [param.min, param.max, param.default]),
    )
    expect(localized.joints.map((joint) => joint.id)).toEqual(mejaBuku.joints.map((joint) => joint.id))
    expect(localized.joints.map((joint) => joint.text)).toEqual(mejaBuku.joints.map((joint) => text.joints[joint.id]))
    expect(localized.steps.map((step) => [step.n, step.title, step.text])).toEqual(
      text.steps.map((step, index) => [mejaBuku.steps[index].n, step.title, step.text]),
    )
    expect(localized.usage).toBe(mejaBuku.usage)
    expect(localized.structure).toBe(mejaBuku.structure)

    expect(after.map((part) => part.id)).toEqual(before.map((part) => part.id))
    expect(after.map((part) => part.label)).toEqual(before.map((part) => text.parts[part.id]))
    for (const [index, part] of after.entries()) {
      const source = before[index]
      expect(part.size).toEqual(source.size)
      expect(part.qty).toBe(source.qty)
      expect(part.step).toBe(source.step)
      expect(part.placements).toEqual(source.placements)
      expect(part.features).toEqual(source.features)
    }
  })

  it('falls back to the Indonesian text for any key English omits', () => {
    ENGLISH[SLUG] = {
      ...text,
      params: { w: 'Width' },
      parts: { side: 'Side' },
      joints: {},
      steps: [{ title: 'Prepare the sides', text: 'Glue the layers.' }],
    }
    const localized = localizeIdea(mejaBuku, 'en')
    const source = mejaBuku.parts(defaultParams(mejaBuku), 5)

    expect(localized.params.find((param) => param.key === 'd')?.label).toBe('Kedalaman')
    expect(localized.parts(defaultParams(mejaBuku), 5).find((part) => part.id === 'top')?.label).toBe(
      source.find((part) => part.id === 'top')!.label,
    )
    expect(localized.joints.find((joint) => joint.id === 'back-side')?.text).toBe(
      mejaBuku.joints.find((joint) => joint.id === 'back-side')!.text,
    )
    expect(localized.steps[1]).toEqual(mejaBuku.steps[1])
  })
})
