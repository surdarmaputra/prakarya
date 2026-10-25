import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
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

test('prerenders the idea page head with social, canonical and HowTo tags', () => {
  const html = readPage('ideas/meja-buku/index.html')

  expect(html).toMatch(/<title>Meja Buku — Prakarya<\/title>/)
  expect(metaContent(html, 'name', 'description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:title')).toBe('Meja Buku — Prakarya')
  expect(metaContent(html, 'property', 'og:description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:type')).toBe('article')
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
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  expect(scripts).toHaveLength(1)

  const jsonLd = JSON.parse(scripts[0][1]) as { '@type': string; step: unknown[] }
  expect(jsonLd['@type']).toBe('HowTo')
  expect(jsonLd.step.length).toBeGreaterThanOrEqual(3)
})

test('prerenders the home page head with canonical and social tags', () => {
  const html = readPage('index.html')

  expect(html).toMatch(/<title>Prakarya<\/title>/)
  expect(metaContent(html, 'name', 'description')).not.toBe('')
  expect(metaContent(html, 'property', 'og:title')).toBe('Prakarya')
  expect(metaContent(html, 'property', 'og:url')).toBe(`${SITE_URL}/`)
  expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_URL}/og/default.png`)
  expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image')
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/"/>`)
})

test('ships a 1200x630 default OG image', () => {
  const png = readFileSync(join(DIST_DIR, 'og/default.png'))
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(1200)
  expect(png.readUInt32BE(20)).toBe(630)
})

test('ships a 1200x630 og image per idea', () => {
  const png = readFileSync(join(DIST_DIR, 'og/meja-buku.png'))
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(1200)
  expect(png.readUInt32BE(20)).toBe(630)
})
