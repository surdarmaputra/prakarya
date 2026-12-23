import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LOCALE,
  HOME_PATH,
  IDEA_PATH,
  LOCALES,
  localeOfPath,
  localePath,
} from './locale'

describe('localeOfPath', () => {
  it('treats /en and /en/… as English', () => {
    expect(localeOfPath('/en')).toBe('en')
    expect(localeOfPath('/en/')).toBe('en')
    expect(localeOfPath('/en/ideas/meja-buku')).toBe('en')
  })

  it('keeps every other path Indonesian, including lookalikes', () => {
    expect(localeOfPath('/')).toBe('id')
    expect(localeOfPath('/ideas/meja-buku')).toBe('id')
    expect(localeOfPath('/enak')).toBe('id')
    expect(localeOfPath('/en-ideas')).toBe('id')
  })

  it('exports the Indonesian default and both locales in switch order', () => {
    expect(DEFAULT_LOCALE).toBe('id')
    expect(LOCALES).toEqual(['id', 'en'])
    expect(HOME_PATH).toEqual({ id: '/', en: '/en' })
    expect(IDEA_PATH).toEqual({ id: '/ideas/$slug', en: '/en/ideas/$slug' })
  })
})

describe('localePath', () => {
  it('switches the home and Idea paths both ways', () => {
    expect(localePath('/', 'en')).toBe('/en')
    expect(localePath('/en', 'id')).toBe('/')
    expect(localePath('/ideas/meja-buku', 'en')).toBe('/en/ideas/meja-buku')
    expect(localePath('/en/ideas/meja-buku', 'id')).toBe('/ideas/meja-buku')
  })

  it('keeps a path already in the requested locale unchanged', () => {
    expect(localePath('/', 'id')).toBe('/')
    expect(localePath('/ideas/meja-buku', 'id')).toBe('/ideas/meja-buku')
    expect(localePath('/en', 'en')).toBe('/en')
    expect(localePath('/en/ideas/meja-buku', 'en')).toBe('/en/ideas/meja-buku')
  })

  it('round-trips an English path through Indonesian and back', () => {
    const path = '/en/ideas/meja-buku'
    expect(localePath(localePath(path, 'id'), 'en')).toBe(path)
  })

  it('prefixes unknown paths so the 404 keeps its language', () => {
    expect(localePath('/en/nope', 'id')).toBe('/nope')
    expect(localePath('/nope', 'en')).toBe('/en/nope')
  })
})
