import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'
import { DIST_DIR } from './paths'

const NETLIFY_TOML = readFileSync(
  resolve(import.meta.dirname, '../../netlify.toml'),
  'utf8'
)

test('publishes the prerendered dist/client folder', () => {
  const publish = NETLIFY_TOML.match(/^\s*publish\s*=\s*"([^"]+)"/m)?.[1]
  expect(publish).toBeDefined()
  expect(resolve(import.meta.dirname, '../..', publish!)).toBe(DIST_DIR)
})

test('caches hashed assets for a year and adds no redirects', () => {
  const assetHeaders = NETLIFY_TOML.match(
    /\[\[headers\]\][\s\S]*?for\s*=\s*"\/assets\/\*"[\s\S]*?Cache-Control\s*=\s*"([^"]+)"/
  )?.[1]
  expect(assetHeaders).toBeDefined()
  expect(assetHeaders).toContain('immutable')
  expect(assetHeaders).toContain('max-age=31536000')

  const hashed = readdirSync(resolve(DIST_DIR, 'assets')).filter((name) =>
    /-[\w-]{8}\.(js|css)$/.test(name)
  )
  expect(hashed.some((name) => name.endsWith('.js'))).toBe(true)
  expect(hashed.some((name) => name.endsWith('.css'))).toBe(true)

  expect(NETLIFY_TOML).not.toContain('[[redirects]]')
})

test('cancels every Git-triggered build, so only the manual workflow deploys', () => {
  const ignore = NETLIFY_TOML.match(/^\s*ignore\s*=\s*"([^"]+)"/m)?.[1]
  expect(ignore).toBe('exit 0')
})
