import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import { robotsFile } from './src/crawl/robots'
import { HOME_PATH, IDEA_PATH } from './src/i18n/locale'
import { ideas } from './src/ideas/index'
import { resolveSiteUrl } from './src/lib/siteUrl'
import { ogImages } from './src/og/vitePlugin'

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL)

  return {
    server: {
      port: 4310,
      strictPort: true,
      host: true,
      allowedHosts: ['.ts.net', 'pisanggoreng'],
      // Builder worktrees live inside the checkout: a tsconfig change there would clear the
      // dev server's dependency cache and break open pages with "Outdated Optimize Dep".
      watch: { ignored: ['**/.worktrees/**'] },
    },
    plugins: [
      tsconfigPaths(),
      tailwindcss(),
      tanstackStart({
        // Dynamic routes are not discovered automatically; list every Idea page explicitly.
        pages: [
          { path: HOME_PATH.en },
          ...ideas.flatMap((idea) => [
            { path: IDEA_PATH.id.replace('$slug', idea.slug) },
            { path: IDEA_PATH.en.replace('$slug', idea.slug) },
          ]),
        ],
        prerender: {
          enabled: true,
          crawlLinks: true,
          autoSubfolderIndex: true,
          failOnError: true,
        },
        sitemap: { enabled: true, host: siteUrl },
        // The SPA shell becomes 404.html for unknown URLs. The mask path carries a query because
        // Start dedupes prerender pages by path: a plain '/' would overwrite index.html with the shell.
        spa: { enabled: true, maskPath: '/?shell', prerender: { outputPath: '/404' } },
      }),
      ogImages(),
      robotsFile(siteUrl),
      // react's vite plugin must come after start's vite plugin
      viteReact(),
    ],
  }
})
