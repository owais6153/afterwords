/**
 * Only explicitly stored, external image URLs are eligible for rendering.
 * Gutenberg cover URLs are deliberately rejected: catalogue IDs are metadata
 * identifiers, not a recipe for constructing remote image URLs.
 */
export function getSafeCoverUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:') return null;
    if (url.hostname === 'gutenberg.org' || url.hostname.endsWith('.gutenberg.org')) return null;
    return url.toString();
  } catch {
    return null;
  }
}
