import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { ideas } from '../../src/ideas/index'
import { SITE_URL } from '../../src/lib/site'
import { DIST_DIR } from './paths'

test('sitemap lists the home page and every idea page as absolute urls', () => {
  const xml = readFileSync(join(DIST_DIR, 'sitemap.xml'), 'utf8')
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])

  const expected = [
    `${SITE_URL}/`,
    `${SITE_URL}/en`,
    `${SITE_URL}/en/`,
    ...ideas.flatMap((idea) => [
      `${SITE_URL}/ideas/${idea.slug}`,
      `${SITE_URL}/en/ideas/${idea.slug}`,
    ]),
  ]
  expect(locs.sort()).toEqual(expected.sort())
  for (const loc of locs) {
    expect(loc.startsWith('https://')).toBe(true)
    expect(loc).not.toContain('?')
  }
})

test('robots.txt allows every crawler and points at the sitemap', () => {
  const lines = readFileSync(join(DIST_DIR, 'robots.txt'), 'utf8').split('\n')

  expect(lines).toContain('User-agent: *')
  expect(lines.filter((line) => line.trim() !== '').at(-1)).toBe(`Sitemap: ${SITE_URL}/sitemap.xml`)
})
