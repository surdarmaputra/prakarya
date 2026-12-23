import type { Plugin } from 'vite'
import { ideas } from '../ideas/index'
import { localizeIdea } from '../ideas/localize'
import { renderOgImage } from './ogImage'

/**
 * Emits `og/<slug>.png` and `og/en/<slug>.png` into the client build output for every Idea.
 * The SSR environment writes elsewhere in `dist`, so only the client pass emits them.
 */
export function ogImages(): Plugin {
  return {
    name: 'prakarya:og-images',
    apply: 'build',
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const idea of ideas) {
        this.emitFile({
          type: 'asset',
          fileName: `og/${idea.slug}.png`,
          source: renderOgImage(idea),
        })
        this.emitFile({
          type: 'asset',
          fileName: `og/en/${idea.slug}.png`,
          source: renderOgImage(localizeIdea(idea, 'en')),
        })
      }
    },
  }
}
