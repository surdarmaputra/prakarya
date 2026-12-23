import type { Localized } from '../locale'

const id = {
  languageLabel: 'Bahasa',
}

const en: typeof id = {
  languageLabel: 'Language',
}

export const shellMessages: Localized<typeof id> = { id, en }
