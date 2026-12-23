import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { defaultParams, ideas } from '../../src/ideas/index'
import { mejaBuku } from '../../src/ideas/meja-buku'
import { formatKg } from '../../src/lib/format'
import { SITE_URL } from '../../src/lib/site'
import { rate } from '../../src/structure/rate'
import { DIST_DIR } from './paths'

function readPage(path: string): string {
  return readFileSync(join(DIST_DIR, path), 'utf8')
}

function canonicalOf(html: string): string | undefined {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
}

function ogUrlOf(html: string): string | undefined {
  return html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]
}

type SwitchLink = { href: string; lang: string | undefined; current: boolean; text: string }

function switchLinks(html: string, label: 'Bahasa' | 'Language'): SwitchLink[] {
  const start = html.indexOf(`<nav aria-label="${label}"`)
  expect(start, `missing ${label} switch nav`).toBeGreaterThan(-1)
  const nav = html.slice(start, html.indexOf('</nav>', start))
  expect(nav).not.toContain('?')
  return [...nav.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map((match) => ({
    href: match[1].match(/\bhref="([^"]*)"/)?.[1] ?? '',
    lang: match[1].match(/\bhrefLang="([^"]*)"/i)?.[1],
    current: match[1].includes('aria-current="true"'),
    text: match[2],
  }))
}

test('emits English pages with lang="en" and an /en canonical', () => {
  const home = readPage('en/index.html')
  expect(home).toContain('<html lang="en"')
  expect(canonicalOf(home)).toBe(`${SITE_URL}/en`)
  expect(ogUrlOf(home)).toBe(`${SITE_URL}/en`)

  for (const idea of ideas) {
    const html = readPage(`en/ideas/${idea.slug}/index.html`)
    expect(html).toContain('<html lang="en"')
    expect(canonicalOf(html)).toBe(`${SITE_URL}/en/ideas/${idea.slug}`)
    expect(ogUrlOf(html)).toBe(`${SITE_URL}/en/ideas/${idea.slug}`)
  }
})

test('keeps Indonesian pages with lang="id" and unprefixed canonicals', () => {
  const home = readPage('index.html')
  expect(home).toContain('<html lang="id"')
  expect(canonicalOf(home)).toBe(`${SITE_URL}/`)
  expect(ogUrlOf(home)).toBe(`${SITE_URL}/`)

  for (const idea of ideas) {
    const html = readPage(`ideas/${idea.slug}/index.html`)
    expect(html).toContain('<html lang="id"')
    expect(canonicalOf(html)).toBe(`${SITE_URL}/ideas/${idea.slug}`)
    expect(ogUrlOf(html)).toBe(`${SITE_URL}/ideas/${idea.slug}`)
  }
})

test('the header switch links both ways on home and every Idea page', () => {
  const pages: { html: string; idPath: string }[] = [
    { html: readPage('index.html'), idPath: '/' },
    { html: readPage('en/index.html'), idPath: '/' },
    ...ideas.flatMap((idea) => [
      { html: readPage(`ideas/${idea.slug}/index.html`), idPath: `/ideas/${idea.slug}` },
      { html: readPage(`en/ideas/${idea.slug}/index.html`), idPath: `/ideas/${idea.slug}` },
    ]),
  ]

  for (const page of pages) {
    const enPath = page.idPath === '/' ? '/en' : `/en${page.idPath}`
    const isEnglish = page.html.includes('<html lang="en"')
    const links = switchLinks(page.html, isEnglish ? 'Language' : 'Bahasa')

    expect(links.map((link) => link.text)).toEqual(['ID', 'EN'])
    expect(links.map((link) => link.href)).toEqual([page.idPath, enPath])
    expect(links.map((link) => link.lang)).toEqual(['id', 'en'])
    expect(links.map((link) => link.current)).toEqual(!isEnglish ? [true, false] : [false, true])
  }
})

test('English Idea pages use the English shared labels and kg format', () => {
  const html = readPage('en/ideas/meja-buku/index.html')
  const kg = formatKg(rate(mejaBuku, defaultParams(mejaBuku), 5).kg, 'en')

  expect(html).toContain('Tab and slot')
  expect(html).toContain('Glue')
  expect(html).toContain(
    'A tab on the edge of one part goes into a slot in the other and holds it without glue.',
  )
  expect(html).toContain('The surfaces that meet are glued together. Used when a cardboard lock is not enough.')
  expect(html).toContain(`Beban maksimal: ${kg}`)
  expect(html).not.toContain('alt="Lidah dan celah"')
})
