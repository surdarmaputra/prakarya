import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { DIST_DIR } from './paths'

test('prerenders index.html with lang="id"', () => {
  const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  expect(html).toContain('lang="id"')
})

test('prerenders the startup loading placeholder in each locale', () => {
  const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  expect(html).toContain('class="app-loading"')
  expect(html).toContain('role="status"')
  expect(html).toContain('Menyiapkan proyek…')
  expect(html).toContain('loading-gear')
  expect(html).toContain('loading-wrench')
  expect(html).toContain('loading-hand')

  const enHtml = readFileSync(join(DIST_DIR, 'en/index.html'), 'utf8')
  expect(enHtml).toContain('class="app-loading"')
  expect(enHtml).toContain('role="status"')
  expect(enHtml).toContain('Preparing projects…')
  expect(enHtml).toContain('loading-gear')
  expect(enHtml).toContain('loading-wrench')
  expect(enHtml).toContain('loading-hand')
})
