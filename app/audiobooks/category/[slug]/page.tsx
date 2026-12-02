import { notFound } from 'next/navigation';
import { AudioBrowse } from '@/components/audio-browse';
import { audioCategories } from '@/lib/audio-categories';
import type { SearchParams } from '@/lib/audiobooks';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = audioCategories.find(item => item.slug === slug);
  if (!category) notFound();
  return { title: category.title + ' audiobooks | Afterword', description: 'Browse ' + category.title + ' audiobooks and listen chapter by chapter on Afterword.' };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = audioCategories.find(item => item.slug === slug);
  if (!category) notFound();
  return <AudioBrowse params={await searchParams} category={category} />;
}
