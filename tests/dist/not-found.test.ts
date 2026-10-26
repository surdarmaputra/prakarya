import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { ideas } from '../../src/ideas/index'
import { DIST_DIR } from './paths'

test('prerenders 404.html as the app shell with the client entry script', () => {
  const html = readFileSync(join(DIST_DIR, '404.html'), 'utf8')

  expect(html).toContain('lang="id"')
  const moduleScripts = [...html.matchAll(/<script\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('type="module"'))
  const srcs = moduleScripts.map((tag) => tag.match(/\bsrc="([^"]+)"/)?.[1])
  expect(srcs).toContainEqual(expect.stringMatching(/^\/assets\//))

  for (const idea of ideas) expect(html).not.toContain(idea.name)
})
