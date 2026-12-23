import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { defaultParams, ideas } from '../../src/ideas/index'
import { mejaBuku } from '../../src/ideas/meja-buku'
import { formatKg } from '../../src/lib/format'
import { rate } from '../../src/structure/rate'
import { DIST_DIR } from './paths'

test('prerenders the meja-buku idea page with name, load rating and parts', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  expect(html).toContain('Meja Buku')
  expect(html).toContain(`Beban maksimal: ${formatKg(rate(mejaBuku, defaultParams(mejaBuku), 5).kg, 'id')}`)
  expect(html).toContain('600 × 300 × 10')
})

test('explains the load rating and names the check that limits it', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  expect(html).toContain('Beban merata di atas Atas.')
  expect(html).toContain('Cara menghitung')
  expect(html).toContain('(penentu)')
})

test('lists the cut size, layers and tabs and slots of each piece', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  const parts = html.slice(html.indexOf('Daftar bagian'), html.indexOf('Cara merakit'))

  expect(parts).toContain('300 × 300 × 10')
  expect(parts).toContain('2 lapis')
  expect(parts).toContain(
    '4 celah 10 × 40 mm, 20 mm dari tepi kiri/kanan dan 55 mm dari tepi belakang/depan',
  )
})

test('prerenders the idea page copy in English under /en', () => {
  const html = readFileSync(join(DIST_DIR, 'en/ideas/meja-buku/index.html'), 'utf8')

  expect(html).toContain('Parts list')
  expect(html).toContain('Maximum load:')
  expect(html).toContain(
    '4 slots 10 × 40 mm, 20 mm from the left/right edge and 55 mm from the back/front edge',
  )
})

test('links every published idea from index.html', () => {
  const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8')
  for (const idea of ideas) expect(html).toContain(`href="/ideas/${idea.slug}"`)
})

test('prerenders the Joints each Step makes with a picture per method', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  const assembly = html.slice(html.indexOf('Cara merakit'))

  expect(assembly).toContain('Istilah')
  expect(assembly).toContain('src="/joints/tab-slot.svg"')
  expect(assembly).toContain('alt="Lidah dan celah"')
  expect(assembly).toContain('src="/joints/layers.svg"')
  expect(assembly).toContain('alt="Lapis"')
  expect(assembly).toContain('src="/joints/glue.svg"')
  expect(assembly).toContain('alt="Lem"')
  expect(assembly).toContain(
    'Lidah di tepi satu bagian masuk ke celah di bagian lain dan menahannya tanpa lem.',
  )
  expect(assembly).toContain(
    'Tekan Atas ke bawah sampai lidah kedua Sisi masuk ke celahnya dan rata dengan permukaan Atas.',
  )
  expect(assembly.match(/<li/g)).toHaveLength(3)
  for (const picture of ['slot-lock', 'tie']) {
    expect(assembly).not.toContain(`/joints/${picture}.svg`)
  }
})

test('renders the idea dock with a link to Home and every published idea', () => {
  const html = readFileSync(join(DIST_DIR, 'ideas/meja-buku/index.html'), 'utf8')
  const start = html.indexOf('<nav aria-label="Ide"')
  expect(start).toBeGreaterThan(-1)
  const dock = html.slice(start, html.indexOf('</nav>', start))
  const tags = dock.match(/<a\b[^>]*>/g) ?? []

  expect(tags.some((tag) => tag.includes('href="/"'))).toBe(true)
  for (const idea of ideas) {
    expect(tags.some((tag) => tag.includes(`href="/ideas/${idea.slug}"`))).toBe(true)
  }
  expect(tags.find((tag) => tag.includes('href="/ideas/meja-buku"'))).toContain('aria-current="page"')
  expect(tags.find((tag) => tag.includes('href="/"'))).not.toContain('aria-current')
})
