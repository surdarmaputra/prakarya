import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { DIST_DIR } from './paths'

test('prerenders the meja-buku idea page with name, load rating and parts', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  expect(html).toContain('Meja Buku')
  expect(html).toContain('Beban maksimal: 5 kg')
  expect(html).toContain('600 × 300 × 10')
})

test('links every idea from index.html', () => {
  const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  expect(html).toContain('href="/ideas/meja-buku"')
})
