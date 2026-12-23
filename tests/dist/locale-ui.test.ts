import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { ideas } from '../../src/ideas/index'
import { localizeIdea } from '../../src/ideas/localize'
import { DIST_DIR } from './paths'

function readPage(path: string): string {
  return readFileSync(join(DIST_DIR, path), 'utf8')
}

test('renders the English home with the tagline and English Idea links', () => {
  const html = readPage('en/index.html')

  expect(html).toContain('DIY guides for making things from used cardboard.')
  expect(html).not.toContain('Panduan kerajinan kardus bekas buatan sendiri.')
  for (const idea of ideas) {
    expect(html).toContain(`href="/en/ideas/${idea.slug}"`)
    expect(html).toContain(localizeIdea(idea, 'en').name)
  }
  expect(html).not.toContain('href="/ideas/')
})

test('renders the English dock with locale links and only the current Idea marked', () => {
  const html = readPage('en/ideas/meja-buku/index.html')
  const start = html.indexOf('<nav aria-label="Ideas"')
  expect(start).toBeGreaterThan(-1)
  const dock = html.slice(start, html.indexOf('</nav>', start))
  const tags = dock.match(/<a\b[^>]*>/g) ?? []

  const home = tags.filter((tag) => tag.includes('href="/en"'))
  expect(home).toHaveLength(1)
  expect(home[0]).not.toContain('aria-current')
  for (const idea of ideas) {
    expect(tags.some((tag) => tag.includes(`href="/en/ideas/${idea.slug}"`))).toBe(true)
  }
  const current = tags.filter((tag) => tag.includes('aria-current="page"'))
  expect(current).toHaveLength(1)
  expect(current[0]).toContain('href="/en/ideas/meja-buku"')
  expect(dock).not.toContain('href="/ideas/')
  expect(dock).not.toContain('href="/"')
})

test('renders the English stock trigger, share trigger and viewer loading copy on an Idea page', () => {
  const html = readPage('en/ideas/meja-buku/index.html')

  expect(html).toContain('My cardboard')
  expect(html).toContain('Loading 3D model')
  expect(html).toContain('Share')
  expect(html).not.toContain('Kardus saya')
  expect(html).not.toContain('Memuat model 3D')
  expect(html).not.toContain('Bagikan')
})
