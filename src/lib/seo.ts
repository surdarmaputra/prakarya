import { HOME_PATH, localePath } from '~/i18n/locale'
import type { Locale } from '~/i18n/locale'
import { JOINT_METHOD_LABELS, jointsOfStep } from '~/ideas/joints'
import type { Idea, Step } from '~/ideas/types'
import { OG_HEIGHT, OG_WIDTH } from '~/og/size'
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

function pageMeta(
  title: string,
  description: string,
  type: 'article' | 'website',
  url: string,
  image: string,
): HeadTags {
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: String(OG_WIDTH) },
      { property: 'og:image:height', content: String(OG_HEIGHT) },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [],
  }
}

export function howTo(idea: Idea, locale: Locale): HowTo {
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
        text: [
          step.text,
          ...jointsOfStep(idea.joints, step.n).map(
            (joint) => `${JOINT_METHOD_LABELS[locale][joint.method]}: ${joint.text}`,
          ),
        ].join(' '),
      }),
    ),
  }
}

export function ideaMeta(idea: Idea, locale: Locale): HeadTags {
  const tags = pageMeta(
    `${idea.name} — ${SITE_NAME}`,
    idea.pitch,
    'article',
    `${SITE_URL}${localePath(`/ideas/${idea.slug}`, locale)}`,
    `${SITE_URL}/og/${idea.slug}.png`,
  )
  tags.scripts = [{ type: 'application/ld+json', children: JSON.stringify(howTo(idea, locale)) }]
  return tags
}

export function homeMeta(locale: Locale): HeadTags {
  return pageMeta(
    SITE_NAME,
    'Panduan kerajinan kardus bekas: ukuran potongan, langkah, dan model 3D.',
    'website',
    `${SITE_URL}${HOME_PATH[locale]}`,
    OG_IMAGE,
  )
}
