import { describe, expect, it } from 'vitest'
import { catalog, defaultParams } from '../index'
import { ENGLISH } from './index'

const PARTS_THICKNESS_MM = 5
const INDONESIAN_WORDS = /\b(lidah|celah|takik|lem|sisi|tepi|kardus|dinding|papan|alas|atas|belakang)\b/i

describe.each(catalog)('$slug English text', (idea) => {
  it('has the same params, parts, joints and step count as the Idea', () => {
    const text = ENGLISH[idea.slug]
    expect(text).toBeDefined()
    const parts = idea.parts(defaultParams(idea), PARTS_THICKNESS_MM)

    expect(Object.keys(text.params).sort()).toEqual(idea.params.map((param) => param.key).sort())
    expect(Object.keys(text.parts).sort()).toEqual(parts.map((part) => part.id).sort())
    expect(Object.keys(text.joints).sort()).toEqual(idea.joints.map((joint) => joint.id).sort())
    expect(text.steps).toHaveLength(idea.steps.length)
  })

  it('has no empty text', () => {
    const text = ENGLISH[idea.slug]
    const values = [
      text.name,
      text.pitch,
      text.loadCase,
      ...Object.values(text.params),
      ...Object.values(text.parts),
      ...Object.values(text.joints),
      ...text.steps.flatMap((step) => [step.title, step.text]),
    ]
    for (const value of values) expect(value.trim()).not.toBe('')
  })

  it('uses no Indonesian sentence from the source', () => {
    const text = ENGLISH[idea.slug]
    expect(text.pitch).not.toBe(idea.pitch)
    expect(text.loadCase).not.toBe(idea.loadCase)
    for (const joint of idea.joints) expect(text.joints[joint.id]).not.toBe(joint.text)
    idea.steps.forEach((step, index) => {
      expect(text.steps[index].title).not.toBe(step.title)
      expect(text.steps[index].text).not.toBe(step.text)
    })
  })

  it('uses no Indonesian words', () => {
    const text = ENGLISH[idea.slug]
    const values = [
      text.name,
      text.pitch,
      text.loadCase,
      ...Object.values(text.params),
      ...Object.values(text.parts),
      ...Object.values(text.joints),
      ...text.steps.flatMap((step) => [step.title, step.text]),
    ]
    for (const value of values) expect(value).not.toMatch(INDONESIAN_WORDS)
  })
})
