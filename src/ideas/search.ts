import { z } from 'zod'
import type { Idea, ParamValues } from './types'

/** Raw `/ideas/$slug` search params as TanStack parses them, before per-Idea validation. */
export type IdeaSearch = Record<string, unknown>

export type IdeaSearchState = { params: ParamValues; t: number | undefined }

/**
 * The route cannot know an Idea's Param keys, so it only passes the raw search
 * through. Per-key integer parsing happens in `parseIdeaSearch`, once the Idea
 * is loaded.
 */
export function validateIdeaSearch(raw: Record<string, unknown>): IdeaSearch {
  return raw
}

const THICKNESS = z.coerce.number().int().min(2).max(15)

/**
 * Param values for the Idea and the thickness `t` that overrides the Stock
 * thickness. An absent, non-integer or out-of-range value falls back to the
 * Param default (or no override for `t`); unknown keys are ignored.
 */
export function parseIdeaSearch(idea: Idea, search: IdeaSearch): IdeaSearchState {
  const params = Object.fromEntries(
    idea.params.map((param) => [
      param.key,
      z.coerce
        .number()
        .int()
        .min(param.min)
        .max(param.max)
        .catch(param.default)
        .parse(search[param.key]),
    ]),
  )

  const t = THICKNESS.safeParse(search.t)

  return { params, t: t.success ? t.data : undefined }
}
