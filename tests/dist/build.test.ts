import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { DIST_DIR } from './paths'

test('prerenders index.html with lang="id"', () => {
  const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  expect(html).toContain('lang="id"')
})
