/**
 * Copies `href` through the Clipboard API. `'manual'` means the caller must show the
 * URL for a manual copy: the API is missing (insecure context, old browser) or refused.
 * Never throws, so the caller needs no error branch of its own.
 */
export async function copyLink(
  href: string,
  clipboard: Pick<Clipboard, 'writeText'> | undefined,
): Promise<'copied' | 'manual'> {
  if (!clipboard) return 'manual'

  try {
    await clipboard.writeText(href)
    return 'copied'
  } catch {
    return 'manual'
  }
}
