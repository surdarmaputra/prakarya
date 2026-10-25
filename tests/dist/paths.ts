import { resolve } from 'node:path'

// TanStack Start prerender output (static HTML + assets)
export const DIST_DIR = resolve(import.meta.dirname, '../../dist/client')
