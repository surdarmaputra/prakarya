import { describe, expect, it } from 'vitest'
import { catalog } from '~/ideas'
import { IDEA_ICONS } from './ideaIcons'

describe('IDEA_ICONS', () => {
  it('has an icon for every Idea in the catalog', () => {
    for (const idea of catalog) expect(IDEA_ICONS[idea.slug], idea.slug).toBeDefined()
  })
})
