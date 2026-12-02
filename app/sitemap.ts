import type { MetadataRoute } from 'next';
import { audioCategories, audiobookHref, categoryHref, httpsUrl } from '@/lib/audio-categories';
import { getAudiobookSitemapIds } from '@/lib/audiobooks';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = httpsUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (!site) return [];
  const ids = await getAudiobookSitemapIds();
  return [
    '/', '/audiobooks', ...audioCategories.map(category => categoryHref(category.slug)), ...ids.map(audiobookHref),
  ].map(path => ({ url: new URL(path, site).href }));
}
