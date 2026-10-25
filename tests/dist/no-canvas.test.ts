import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { DIST_DIR } from './paths'

test('prerenders the idea page without a canvas', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  expect(html).not.toContain('<canvas')
})
