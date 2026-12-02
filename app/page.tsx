import { AudioHome } from '@/components/audio-home';
import { audioCategories, categoryHref } from '@/lib/audio-categories';
import { getAudioShelf, getAudiobookById } from '@/lib/audiobooks';
import { getSafeCoverUrl } from '@/lib/cover-url';

export const revalidate = 300;

export default async function Home() {
  const results = await Promise.allSettled([getAudioShelf(), ...audioCategories.map(category => getAudioShelf(category))]);
  if (results.every(result => result.status === 'rejected')) throw new Error('Unable to load audiobook shelves.');
  const [recent, ...categories] = results.map(result => result.status === 'fulfilled' ? result.value : { books: [] });
  const pick = [...categories.flatMap(category => category.books), ...recent.books]
    .find(book => book.title.length <= 48 && getSafeCoverUrl(book.cover_image_url));
  const featured = pick ? await getAudiobookById(pick.id).catch(() => null) : null;
  return <AudioHome featured={featured} shelves={[
    { title: 'Recently added', href: '/audiobooks?sort=recent', books: recent.books },
    ...audioCategories.map((category, index) => ({
      title: category.title, href: categoryHref(category.slug), books: categories[index].books,
    })),
  ]} />;
}
