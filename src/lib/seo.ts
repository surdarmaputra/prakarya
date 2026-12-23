import { DEFAULT_LOCALE, HOME_PATH, LOCALES, localePath } from '~/i18n/locale'
import type { Locale } from '~/i18n/locale'
import { JOINT_METHOD_LABELS, jointsOfStep } from '~/ideas/joints'
import type { Idea, Step } from '~/ideas/types'
import { OG_HEIGHT, OG_WIDTH } from '~/og/size'
import { SITE_NAME, SITE_URL } from './site'

type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
type LinkTag = { rel: string; href: string; hrefLang?: string }
type ScriptTag = { type: string; children: string }

export type HeadTags = { meta: MetaTag[]; links: LinkTag[]; scripts: ScriptTag[] }

const OG_IMAGE = `${SITE_URL}/og/default.png`

const OG_LOCALE: Record<Locale, string> = { id: 'id_ID', en: 'en_US' }

const HOME_DESCRIPTION: Record<Locale, string> = {
  id: 'Panduan kerajinan kardus bekas: ukuran potongan, langkah, dan model 3D.',
  en: 'DIY guides for used cardboard: cut sizes, steps and 3D models.',
}

const HOW_TO_SUPPLIES: Record<Locale, string[]> = {
  id: ['Kardus', 'Lem'],
  en: ['Cardboard', 'Glue'],
}

const HOW_TO_TOOLS: Record<Locale, string[]> = {
  id: ['Cutter', 'Penggaris'],
  en: ['Utility knife', 'Ruler'],
}

export type HowToStep = {
  '@type': 'HowToStep'
  position: number
  name: string
  text: string
}

export type HowTo = {
  '@context': 'https://schema.org'
  '@type': 'HowTo'
  inLanguage: Locale
  name: string
  description: string
  supply: { '@type': 'HowToSupply'; name: string }[]
  tool: { '@type': 'HowToTool'; name: string }[]
  step: HowToStep[]
}

function alternates(pathname: string): LinkTag[] {
  return [
    ...LOCALES.map((locale) => ({
      rel: 'alternate',
      hrefLang: locale,
      href: `${SITE_URL}${localePath(pathname, locale)}`,
    })),
    {
      rel: 'alternate',
      hrefLang: 'x-default',
      href: `${SITE_URL}${localePath(pathname, DEFAULT_LOCALE)}`,
    },
  ]
}

function pageMeta(
  title: string,
  description: string,
  type: 'article' | 'website',
  pathname: string,
  locale: Locale,
  image: string,
): HeadTags {
  const url = `${SITE_URL}${localePath(pathname, locale)}`
  const otherLocale: Locale = locale === 'id' ? 'en' : 'id'
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:locale', content: OG_LOCALE[locale] },
      { property: 'og:locale:alternate', content: OG_LOCALE[otherLocale] },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: String(OG_WIDTH) },
      { property: 'og:image:height', content: String(OG_HEIGHT) },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }, ...alternates(pathname)],
    scripts: [],
  }
}

export function howTo(idea: Idea, locale: Locale): HowTo {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    inLanguage: locale,
    name: idea.name,
    description: idea.pitch,
    supply: HOW_TO_SUPPLIES[locale].map((name) => ({ '@type': 'HowToSupply', name })),
    tool: HOW_TO_TOOLS[locale].map((name) => ({ '@type': 'HowToTool', name })),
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
    `/ideas/${idea.slug}`,
    locale,
    `${SITE_URL}/og/${locale === 'en' ? 'en/' : ''}${idea.slug}.png`,
  )
  tags.scripts = [{ type: 'application/ld+json', children: JSON.stringify(howTo(idea, locale)) }]
  return tags
}

export function homeMeta(locale: Locale): HeadTags {
  return pageMeta(SITE_NAME, HOME_DESCRIPTION[locale], 'website', HOME_PATH.id, locale, OG_IMAGE)
}
