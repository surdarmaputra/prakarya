import { describe, expect, it } from 'vitest'
import { getIdea } from '~/ideas'
import { SITE_URL } from './site'
import { homeMeta, ideaMeta } from './seo'
import type { HeadTags, HowTo } from './seo'

const idea = getIdea('meja-buku')!

function absoluteUrls({ meta, links }: HeadTags): string[] {
  return [
    ...meta.flatMap((tag) => ('property' in tag && tag.property === 'og:url' ? [tag.content] : [])),
    ...links.map((link) => link.href),
  ]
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
    expect(byKey('og:image')).toEqual({ property: 'og:image', content: `${SITE_URL}/og/meja-buku.png` })
    expect(byKey('og:image:width')).toEqual({ property: 'og:image:width', content: '1200' })
    expect(byKey('og:image:height')).toEqual({ property: 'og:image:height', content: '630' })
    expect(byKey('twitter:card')).toEqual({ name: 'twitter:card', content: 'summary_large_image' })
    expect(byKey('description')).toEqual({ name: 'description', content: idea.pitch })
  })

  it('names the Joints a Step makes in the HowTo text', () => {
    const jsonLd = JSON.parse(ideaMeta(idea, 'id').scripts[0].children) as HowTo
    const sideTop = idea.joints.find((joint) => joint.id === 'side-top')!
    const apronTop = idea.joints.find((joint) => joint.id === 'apron-top')!
    const step = idea.steps.find((candidate) => candidate.n === sideTop.step)!
    const jsonLdStep = jsonLd.step.find((candidate) => candidate.position === step.n)!
    expect(jsonLdStep.text).toBe(`${step.text} Lidah dan celah: ${sideTop.text} Lem: ${apronTop.text}`)
  })

  it('embeds one parseable JSON-LD HowTo with at least three steps', () => {
    const { scripts } = ideaMeta(idea, 'id')
    expect(scripts).toHaveLength(1)
    expect(scripts[0].type).toBe('application/ld+json')
    const jsonLd = JSON.parse(scripts[0].children) as HowTo
    expect(jsonLd['@type']).toBe('HowTo')
    expect(jsonLd.name).toBe(idea.name)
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
    expect(homeMeta('id').meta).toContainEqual({ property: 'og:image', content: `${SITE_URL}/og/default.png` })
  })
})
