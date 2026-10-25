import { mejaBuku } from './meja-buku'
import type { Idea, ParamValues } from './types'

export const ideas: Idea[] = [mejaBuku]

export function getIdea(slug: string): Idea | undefined {
  return ideas.find((idea) => idea.slug === slug)
}

export function defaultParams(idea: Idea): ParamValues {
  return Object.fromEntries(idea.params.map((param) => [param.key, param.default]))
}
