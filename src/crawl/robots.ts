import type { Plugin } from 'vite'

export function robotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
}

/**
 * Emits `robots.txt` into the client build output, pointing at the sitemap the
 * start plugin generates for the same `siteUrl`.
 */
export function robotsFile(siteUrl: string): Plugin {
  return {
    name: 'prakarya:robots',
    apply: 'build',
    generateBundle() {
      if (this.environment.name !== 'client') return
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) })
    },
  }
}
