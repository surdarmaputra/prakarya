import { expect, test } from 'vitest'
import { DEFAULT_SITE_URL, resolveSiteUrl } from './siteUrl'

test('resolveSiteUrl falls back to the default site url', () => {
  expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL)
})

test('resolveSiteUrl strips one trailing slash', () => {
  expect(resolveSiteUrl('https://x.test/')).toBe('https://x.test')
})
