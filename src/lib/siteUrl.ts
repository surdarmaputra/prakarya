export const DEFAULT_SITE_URL = 'https://brosur-prakarya.netlify.app'

export function resolveSiteUrl(raw: string | undefined): string {
  return (raw ?? DEFAULT_SITE_URL).replace(/\/$/, '')
}
