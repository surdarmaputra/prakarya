import { resolveSiteUrl } from './siteUrl'

export const SITE_NAME = 'Prakarya'
export const SITE_URL = resolveSiteUrl(import.meta.env.VITE_SITE_URL)
