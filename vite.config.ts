import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import { ideas } from './src/ideas/index'
import { ogImages } from './src/og/vitePlugin'

export default defineConfig({
  server: { port: 4310, strictPort: true, host: true, allowedHosts: ['.ts.net', 'pisanggoreng'] },
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    tanstackStart({
      // Dynamic routes are not discovered automatically; list every Idea page explicitly.
      pages: ideas.map((idea) => ({ path: `/ideas/${idea.slug}` })),
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoSubfolderIndex: true,
        failOnError: true,
      },
    }),
    ogImages(),
    // react's vite plugin must come after start's vite plugin
    viteReact(),
  ],
})
