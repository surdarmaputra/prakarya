import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { catalog, ideas } from '../../src/ideas/index'
import { SITE_URL } from '../../src/lib/site'
import { DIST_DIR } from './paths'

const published = new Set(ideas.map((idea) => idea.slug))
const drafts = catalog.filter((idea) => !published.has(idea.slug))

// With every Idea published there is nothing to check; the test returns with the next draft.
test.runIf(drafts.length > 0)('leaves every draft out of the build', () => {
  const home = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  const enHome = readFileSync(join(DIST_DIR, 'en/index.html'), 'utf8')
  const sitemap = readFileSync(join(DIST_DIR, 'sitemap.xml'), 'utf8')

  for (const draft of drafts) {
    expect(existsSync(join(DIST_DIR, 'ideas', draft.slug, 'index.html')), `${draft.slug} page`).toBe(false)
    expect(existsSync(join(DIST_DIR, 'en', 'ideas', draft.slug, 'index.html')), `${draft.slug} en page`).toBe(false)
    expect(existsSync(join(DIST_DIR, 'og', `${draft.slug}.png`)), `${draft.slug} og image`).toBe(false)
    expect(existsSync(join(DIST_DIR, 'og', 'en', `${draft.slug}.png`)), `${draft.slug} en og image`).toBe(false)
    expect(sitemap, `${draft.slug} sitemap entry`).not.toContain(`${SITE_URL}/ideas/${draft.slug}`)
    expect(sitemap, `${draft.slug} en sitemap entry`).not.toContain(`${SITE_URL}/en/ideas/${draft.slug}`)
    expect(home, `${draft.slug} home link`).not.toContain(`href="/ideas/${draft.slug}"`)
    expect(enHome, `${draft.slug} en home link`).not.toContain(`href="/en/ideas/${draft.slug}"`)
  }
})
