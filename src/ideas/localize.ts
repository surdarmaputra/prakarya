import type { Locale } from '../i18n/locale'
import { ENGLISH } from './en'
import type { Idea } from './types'

export type IdeaText = {
  name: string
  pitch: string
  loadCase: string
  params: Record<string, string>
  parts: Record<string, string>
  joints: Record<string, string>
  steps: { title: string; text: string }[]
}

/**
 * The Idea in `locale`. Indonesian, or an Idea with no English text yet, is the same
 * object. English swaps the text keys it has and wraps `parts()` to swap Part labels,
 * leaving every geometry value, id and function untouched.
 */
export function localizeIdea(idea: Idea, locale: Locale): Idea {
  if (locale === 'id') return idea
  const text = ENGLISH[idea.slug]
  if (!text) return idea

  return {
    ...idea,
    name: text.name,
    pitch: text.pitch,
    loadCase: text.loadCase,
    params: idea.params.map((param) => ({
      ...param,
      label: text.params[param.key] ?? param.label,
    })),
    parts: (p, t) =>
      idea.parts(p, t).map((part) => ({
        ...part,
        label: text.parts[part.id] ?? part.label,
      })),
    joints: idea.joints.map((joint) => ({
      ...joint,
      text: text.joints[joint.id] ?? joint.text,
    })),
    steps: idea.steps.map((step, index) => ({
      ...step,
      title: text.steps[index]?.title ?? step.title,
      text: text.steps[index]?.text ?? step.text,
    })),
  }
}
