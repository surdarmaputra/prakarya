import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { getIdea, ideas } from '../../src/ideas/index'
import { localizeIdea } from '../../src/ideas/localize'
import { SITE_URL } from '../../src/lib/site'
import { DIST_DIR } from './paths'

function readPage(path: string): string {
  return readFileSync(join(DIST_DIR, path), 'utf8')
}

function metaContent(html: string, attr: 'name' | 'property', key: string): string {
  const match = html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))
  expect(match, `missing meta ${attr}="${key}"`).not.toBeNull()
  return match![1]
}

function alternatesOf(html: string): { hrefLang: string; href: string }[] {
  return [...html.matchAll(/<link\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => /\brel="alternate"/.test(tag))
    .map((tag) => ({
      hrefLang: tag.match(/\bhrefLang="([^"]*)"/i)?.[1] ?? '',
      href: tag.match(/\bhref="([^"]*)"/)?.[1] ?? '',
    }))
}

function howToScript(html: string): { '@type': string; inLanguage: string; step: unknown[] } {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  expect(scripts).toHaveLength(1)
  return JSON.parse(scripts[0][1]) as { '@type': string; inLanguage: string; step: unknown[] }
}

test('prerenders the idea page head with social, canonical and HowTo tags', () => {
  const html = readPage('ideas/meja-buku/index.html')

  expect(html).toMatch(/<title>Meja Buku — Prakarya<\/title>/)
  expect(metaContent(html, 'name', 'description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:title')).toBe('Meja Buku — Prakarya')
  expect(metaContent(html, 'property', 'og:description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:type')).toBe('article')
  expect(metaContent(html, 'property', 'og:locale')).toBe('id_ID')
  expect(metaContent(html, 'property', 'og:locale:alternate')).toBe('en_US')
  expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image')

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  expect(canonical).toBe(`${SITE_URL}/ideas/meja-buku`)
  expect(metaContent(html, 'property', 'og:url')).toBe(canonical)
  expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_URL}/og/meja-buku.png`)
  expect(metaContent(html, 'property', 'og:image:width')).toBe('1200')
  expect(metaContent(html, 'property', 'og:image:height')).toBe('630')
  expect(canonical).not.toContain('?')
})

test('prerenders exactly one HowTo JSON-LD script on the idea page', () => {
  const html = readPage('ideas/meja-buku/index.html')
  const jsonLd = howToScript(html)
  expect(jsonLd['@type']).toBe('HowTo')
  expect(jsonLd.inLanguage).toBe('id')
  expect(jsonLd.step.length).toBeGreaterThanOrEqual(3)
})

test('prerenders the English idea page head with English metadata and HowTo language', () => {
  const idea = localizeIdea(getIdea('meja-buku')!, 'en')
  const html = readPage('en/ideas/meja-buku/index.html')

  expect(html).toContain(`<title>${idea.name} — Prakarya</title>`)
  expect(metaContent(html, 'name', 'description')).toBe(idea.pitch)
  expect(metaContent(html, 'property', 'og:title')).toBe(`${idea.name} — Prakarya`)
  expect(metaContent(html, 'property', 'og:description')).toBe(idea.pitch)
  expect(metaContent(html, 'property', 'og:type')).toBe('article')
  expect(metaContent(html, 'property', 'og:locale')).toBe('en_US')
  expect(metaContent(html, 'property', 'og:locale:alternate')).toBe('id_ID')
  expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image')

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  expect(canonical).toBe(`${SITE_URL}/en/ideas/meja-buku`)
  expect(metaContent(html, 'property', 'og:url')).toBe(canonical)
  expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_URL}/og/en/meja-buku.png`)
  expect(metaContent(html, 'property', 'og:image:width')).toBe('1200')
  expect(metaContent(html, 'property', 'og:image:height')).toBe('630')

  const jsonLd = howToScript(html)
  expect(jsonLd['@type']).toBe('HowTo')
  expect(jsonLd.inLanguage).toBe('en')
  expect(jsonLd.step).toHaveLength(idea.steps.length)
})

test('prerenders the home page head with canonical and social tags', () => {
  const html = readPage('index.html')

  expect(html).toMatch(/<title>Prakarya<\/title>/)
  expect(metaContent(html, 'name', 'description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:title')).toBe('Prakarya')
  expect(metaContent(html, 'property', 'og:locale')).toBe('id_ID')
  expect(metaContent(html, 'property', 'og:locale:alternate')).toBe('en_US')
  expect(metaContent(html, 'property', 'og:url')).toBe(`${SITE_URL}/`)
  expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_URL}/og/default.png`)
  expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image')
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/"/>`)
})

test('prerenders the English home page head with English description and locale', () => {
  const html = readPage('en/index.html')

  expect(html).toContain('<title>Prakarya</title>')
  expect(metaContent(html, 'name', 'description')).toBe(
    'DIY guides for used cardboard: cut sizes, steps and 3D models.',
  )
  expect(metaContent(html, 'property', 'og:title')).toBe('Prakarya')
  expect(metaContent(html, 'property', 'og:locale')).toBe('en_US')
  expect(metaContent(html, 'property', 'og:locale:alternate')).toBe('id_ID')
  expect(metaContent(html, 'property', 'og:url')).toBe(`${SITE_URL}/en`)
  expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_URL}/og/default.png`)
  expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image')
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/en"/>`)
})

test('all four pages carry the same three language alternates', () => {
  const home = [
    { hrefLang: 'id', href: `${SITE_URL}/` },
    { hrefLang: 'en', href: `${SITE_URL}/en` },
    { hrefLang: 'x-default', href: `${SITE_URL}/` },
  ]
  const ideaPage = [
    { hrefLang: 'id', href: `${SITE_URL}/ideas/meja-buku` },
    { hrefLang: 'en', href: `${SITE_URL}/en/ideas/meja-buku` },
    { hrefLang: 'x-default', href: `${SITE_URL}/ideas/meja-buku` },
  ]
  const pages = [
    { path: 'index.html', expected: home },
    { path: 'en/index.html', expected: home },
    { path: 'ideas/meja-buku/index.html', expected: ideaPage },
    { path: 'en/ideas/meja-buku/index.html', expected: ideaPage },
  ]
  for (const { path, expected } of pages) {
    const alternates = alternatesOf(readPage(path))
    expect(alternates, path).toEqual(expected)
    for (const { href } of alternates) {
      expect(href.startsWith('https://'), path).toBe(true)
      expect(href, path).not.toContain('?')
    }
  }
})

test('ships a 1200x630 default OG image', () => {
  const png = readFileSync(join(DIST_DIR, 'og/default.png'))
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(1200)
  expect(png.readUInt32BE(20)).toBe(630)
})

test('ships a 1200x630 og image per idea in both languages', () => {
  for (const idea of ideas) {
    for (const path of [`og/${idea.slug}.png`, `og/en/${idea.slug}.png`]) {
      const png = readFileSync(join(DIST_DIR, path))
      expect(png.subarray(1, 4).toString(), path).toBe('PNG')
      expect(png.readUInt32BE(16), path).toBe(1200)
      expect(png.readUInt32BE(20), path).toBe(630)
    }
  }
})
