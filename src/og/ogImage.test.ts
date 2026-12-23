import { describe, expect, it } from 'vitest'
import { localizeIdea } from '~/ideas/localize'
import { mejaBuku } from '~/ideas/meja-buku'
import { ogImageSvg, renderOgImage } from './ogImage'

describe('renderOgImage', () => {
  it('renders a 1200x630 PNG', () => {
    const png = renderOgImage(mejaBuku)
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)
  })

  it('renders the same bytes twice', () => {
    expect(renderOgImage(mejaBuku).equals(renderOgImage(mejaBuku))).toBe(true)
  })

  it('renders the English localized Idea as a 1200x630 PNG with its name', () => {
    const english = localizeIdea(mejaBuku, 'en')
    const png = renderOgImage(english)
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)
    expect(ogImageSvg(english)).toContain(english.name)
  })

  it('draws the Idea name, so a different English name changes the image bytes', () => {
    expect(renderOgImage({ ...mejaBuku, name: 'Book Desk' }).equals(renderOgImage(mejaBuku))).toBe(false)
  })
})

describe('ogImageSvg', () => {
  it('shows the idea name and the brand', () => {
    const svg = ogImageSvg(mejaBuku)
    expect(svg).toContain('Meja Buku')
    expect(svg).toContain('Prakarya')
  })

  it('escapes markup characters in the name', () => {
    expect(ogImageSvg({ ...mejaBuku, name: 'A & B' })).toContain('A &amp; B')
  })
})
