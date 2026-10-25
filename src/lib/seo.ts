import type { Idea, Step } from '~/ideas/types'
import { SITE_NAME, SITE_URL } from './site'

type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
type LinkTag = { rel: string; href: string }
type ScriptTag = { type: string; children: string }

export type HeadTags = { meta: MetaTag[]; links: LinkTag[]; scripts: ScriptTag[] }

const OG_IMAGE = `${SITE_URL}/og/default.png`

export type HowToStep = {
  '@type': 'HowToStep'
  position: number
  name: string
  text: string
}

export type HowTo = {
  '@context': 'https://schema.org'
  '@type': 'HowTo'
  name: string
  description: string
  supply: { '@type': 'HowToSupply'; name: string }[]
  tool: { '@type': 'HowToTool'; name: string }[]
  step: HowToStep[]
}

function pageMeta(title: string, description: string, type: 'article' | 'website', url: string): HeadTags {
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:image', content: OG_IMAGE },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [],
  }
}

export function howTo(idea: Idea): HowTo {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: idea.name,
    description: idea.pitch,
    supply: [
      { '@type': 'HowToSupply', name: 'Kardus' },
      { '@type': 'HowToSupply', name: 'Lem' },
    ],
    tool: [
      { '@type': 'HowToTool', name: 'Cutter' },
      { '@type': 'HowToTool', name: 'Penggaris' },
    ],
    step: idea.steps.map(
      (step: Step): HowToStep => ({
        '@type': 'HowToStep',
        position: step.n,
        name: step.title,
        text: step.text,
      }),
    ),
  }
}

export function ideaMeta(idea: Idea): HeadTags {
  const tags = pageMeta(
    `${idea.name} — ${SITE_NAME}`,
    idea.pitch,
    'article',
    `${SITE_URL}/ideas/${idea.slug}`,
  )
  tags.scripts = [{ type: 'application/ld+json', children: JSON.stringify(howTo(idea)) }]
  return tags
}

export function homeMeta(): HeadTags {
  return pageMeta(
    SITE_NAME,
    'Panduan kerajinan kardus bekas: ukuran potongan, langkah, dan model 3D.',
    'website',
    `${SITE_URL}/`,
  )
}
