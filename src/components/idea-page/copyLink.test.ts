import { expect, test, vi } from 'vitest'
import { copyLink } from './copyLink'

test('returns copied and hands the href to the clipboard when writeText resolves', async () => {
  const writeText = vi.fn((_href: string) => Promise.resolve())
  const href = 'https://prakarya.test/ideas/meja-buku?w=800&part=top-2.1'

  await expect(copyLink(href, { writeText })).resolves.toBe('copied')
  expect(writeText).toHaveBeenCalledWith(href)
})

test('returns manual when writeText rejects', async () => {
  const writeText = vi.fn((_href: string) => Promise.reject(new Error('denied')))

  await expect(copyLink('https://prakarya.test/ideas/meja-buku', { writeText })).resolves.toBe(
    'manual',
  )
})

test('returns manual when the clipboard is unavailable', async () => {
  await expect(copyLink('https://prakarya.test/ideas/meja-buku', undefined)).resolves.toBe('manual')
})
