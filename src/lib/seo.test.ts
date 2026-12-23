import { describe, expect, it } from 'vitest'
import { getIdea } from '~/ideas'
import { localizeIdea } from '~/ideas/localize'
import { SITE_URL } from './site'
import { homeMeta, ideaMeta } from './seo'
import type { HeadTags, HowTo } from './seo'

const idea = getIdea('meja-buku')!

function absoluteUrls({ meta, links }: HeadTags): string[] {
  return [
    ...meta.flatMap((tag) => ('property' in tag && tag.property === 'og:url' ? [tag.content] : [])),
    ...links.filter((link) => link.rel === 'canonical').map((link) => link.href),
  ]
}

function alternateLinks({ links }: HeadTags) {
  return links
    .filter((link) => link.rel === 'alternate')
    .map((link) => ({ hrefLang: link.hrefLang, href: link.href }))
}

describe('ideaMeta', () => {
  it('points canonical and og:url at the idea page without a query', () => {
    const urls = absoluteUrls(ideaMeta(idea, 'id'))
    expect(urls).toEqual([`${SITE_URL}/ideas/meja-buku`, `${SITE_URL}/ideas/meja-buku`])
    for (const url of urls) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url).not.toContain('?')
    }
  })

  it('has the social tags with non-empty content', () => {
    const { meta } = ideaMeta(idea, 'id')
    const byKey = (key: string) =>
      meta.find((tag) => ('property' in tag ? tag.property === key : 'name' in tag && tag.name === key))
    expect(byKey('og:title')).toEqual({ property: 'og:title', content: `${idea.name} — Prakarya` })
    expect(byKey('og:description')).toEqual({ property: 'og:description', content: idea.pitch })
    expect(byKey('og:type')).toEqual({ property: 'og:type', content: 'article' })
    expect(byKey('og:locale')).toEqual({ property: 'og:locale', content: 'id_ID' })
    expect(byKey('og:locale:alternate')).toEqual({ property: 'og:locale:alternate', content: 'en_US' })
    expect(byKey('og:image')).toEqual({ property: 'og:image', content: `${SITE_URL}/og/meja-buku.png` })
    expect(byKey('og:image:width')).toEqual({ property: 'og:image:width', content: '1200' })
    expect(byKey('og:image:height')).toEqual({ property: 'og:image:height', content: '630' })
    expect(byKey('twitter:card')).toEqual({ name: 'twitter:card', content: 'summary_large_image' })
    expect(byKey('description')).toEqual({ name: 'description', content: idea.pitch })
  })

  it('points English canonical, og:url, locale and image at the English page', () => {
    const enIdea = localizeIdea(idea, 'en')
    const tags = ideaMeta(enIdea, 'en')
    const urls = absoluteUrls(tags)
    expect(urls).toEqual([`${SITE_URL}/en/ideas/meja-buku`, `${SITE_URL}/en/ideas/meja-buku`])
    for (const url of urls) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url).not.toContain('?')
    }
    const byKey = (key: string) =>
      tags.meta.find((tag) => ('property' in tag ? tag.property === key : 'name' in tag && tag.name === key))
    expect(byKey('og:title')).toEqual({ property: 'og:title', content: `${enIdea.name} — Prakarya` })
    expect(byKey('og:description')).toEqual({ property: 'og:description', content: enIdea.pitch })
    expect(byKey('og:locale')).toEqual({ property: 'og:locale', content: 'en_US' })
    expect(byKey('og:locale:alternate')).toEqual({ property: 'og:locale:alternate', content: 'id_ID' })
    expect(byKey('og:image')).toEqual({ property: 'og:image', content: `${SITE_URL}/og/en/meja-buku.png` })
    expect(byKey('description')).toEqual({ name: 'description', content: enIdea.pitch })
  })

  it('links both languages and the Indonesian default as alternates', () => {
    const expected = [
      { hrefLang: 'id', href: `${SITE_URL}/ideas/meja-buku` },
      { hrefLang: 'en', href: `${SITE_URL}/en/ideas/meja-buku` },
      { hrefLang: 'x-default', href: `${SITE_URL}/ideas/meja-buku` },
    ]
    expect(alternateLinks(ideaMeta(idea, 'id'))).toEqual(expected)
    expect(alternateLinks(ideaMeta(idea, 'en'))).toEqual(expected)
  })

  it('names the Joints a Step makes in the HowTo text', () => {
    const jsonLd = JSON.parse(ideaMeta(idea, 'id').scripts[0].children) as HowTo
    const sideTop = idea.joints.find((joint) => joint.id === 'side-top')!
    const apronTop = idea.joints.find((joint) => joint.id === 'apron-top')!
    const step = idea.steps.find((candidate) => candidate.n === sideTop.step)!
    const jsonLdStep = jsonLd.step.find((candidate) => candidate.position === step.n)!
    expect(jsonLdStep.text).toBe(`${step.text} Lidah dan celah: ${sideTop.text} Lem: ${apronTop.text}`)
  })

  it('localizes HowTo supplies, tools and Joint labels in English', () => {
    const enIdea = localizeIdea(idea, 'en')
    const jsonLd = JSON.parse(ideaMeta(enIdea, 'en').scripts[0].children) as HowTo
    expect(jsonLd.inLanguage).toBe('en')
    expect(jsonLd.supply).toEqual([
      { '@type': 'HowToSupply', name: 'Cardboard' },
      { '@type': 'HowToSupply', name: 'Glue' },
    ])
    expect(jsonLd.tool).toEqual([
      { '@type': 'HowToTool', name: 'Utility knife' },
      { '@type': 'HowToTool', name: 'Ruler' },
    ])
    const sideTop = enIdea.joints.find((joint) => joint.id === 'side-top')!
    const apronTop = enIdea.joints.find((joint) => joint.id === 'apron-top')!
    const step = enIdea.steps.find((candidate) => candidate.n === sideTop.step)!
    const jsonLdStep = jsonLd.step.find((candidate) => candidate.position === step.n)!
    expect(jsonLdStep.text).toBe(`${step.text} Tab and slot: ${sideTop.text} Glue: ${apronTop.text}`)
  })

  it('embeds one parseable JSON-LD HowTo with at least three steps', () => {
    const { scripts } = ideaMeta(idea, 'id')
    expect(scripts).toHaveLength(1)
    expect(scripts[0].type).toBe('application/ld+json')
    const jsonLd = JSON.parse(scripts[0].children) as HowTo
    expect(jsonLd['@type']).toBe('HowTo')
    expect(jsonLd.inLanguage).toBe('id')
    expect(jsonLd.name).toBe(idea.name)
    expect(jsonLd.supply).toEqual([
      { '@type': 'HowToSupply', name: 'Kardus' },
      { '@type': 'HowToSupply', name: 'Lem' },
    ])
    expect(jsonLd.tool).toEqual([
      { '@type': 'HowToTool', name: 'Cutter' },
      { '@type': 'HowToTool', name: 'Penggaris' },
    ])
    expect(jsonLd.step).toHaveLength(idea.steps.length)
    expect(jsonLd.step.length).toBeGreaterThanOrEqual(3)
    expect(jsonLd.step[0]).toEqual({
      '@type': 'HowToStep',
      position: idea.steps[0].n,
      name: idea.steps[0].title,
      text: idea.steps[0].text,
    })
  })
})

describe('homeMeta', () => {
  it('uses the site root as canonical and og:url', () => {
    const urls = absoluteUrls(homeMeta('id'))
    expect(urls).toEqual([`${SITE_URL}/`, `${SITE_URL}/`])
    expect(homeMeta('id').meta[0]).toEqual({ title: 'Prakarya' })
    expect(homeMeta('id').meta).toContainEqual({ property: 'og:locale', content: 'id_ID' })
    expect(homeMeta('id').meta).toContainEqual({ property: 'og:locale:alternate', content: 'en_US' })
    expect(homeMeta('id').meta).toContainEqual({ property: 'og:image', content: `${SITE_URL}/og/default.png` })
  })

  it('uses the English description, locale and canonical for the English home page', () => {
    const tags = homeMeta('en')
    expect(absoluteUrls(tags)).toEqual([`${SITE_URL}/en`, `${SITE_URL}/en`])
    expect(tags.meta[0]).toEqual({ title: 'Prakarya' })
    expect(tags.meta).toContainEqual({
      name: 'description',
      content: 'DIY guides for used cardboard: cut sizes, steps and 3D models.',
    })
    expect(tags.meta).toContainEqual({ property: 'og:locale', content: 'en_US' })
    expect(tags.meta).toContainEqual({ property: 'og:locale:alternate', content: 'id_ID' })
    expect(tags.meta).toContainEqual({ property: 'og:image', content: `${SITE_URL}/og/default.png` })
  })

  it('links both home pages and the Indonesian default as alternates', () => {
    const expected = [
      { hrefLang: 'id', href: `${SITE_URL}/` },
      { hrefLang: 'en', href: `${SITE_URL}/en` },
      { hrefLang: 'x-default', href: `${SITE_URL}/` },
    ]
    expect(alternateLinks(homeMeta('id'))).toEqual(expected)
    expect(alternateLinks(homeMeta('en'))).toEqual(expected)
  })
})
