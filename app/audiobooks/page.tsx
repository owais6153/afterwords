import { AudioBrowse } from '@/components/audio-browse';
import type { SearchParams } from '@/lib/audiobooks';

export const metadata = { title: 'Explore audiobooks | Afterword', description: 'Find audiobooks by title, author, narrator, language and category.' };

export default async function AudiobooksPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <AudioBrowse params={await searchParams} />;
}
