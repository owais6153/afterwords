import { AudioNav } from '@/components/audio-nav';
import { ListeningLibrary } from '@/components/listening-library';
import { SavedList } from '@/components/saved-list';
import { audioCategories } from '@/lib/audio-categories';
import { getAudioShelf } from '@/lib/audiobooks';

export const metadata = { title: 'My listening library | Afterword', robots: { index: false, follow: true } };
export const revalidate = 300;

export default async function Library() {
  const shelves = await Promise.all(audioCategories.map(category => getAudioShelf(category).catch(() => ({ books: [] }))));
  return <div className="audio-site"><AudioNav /><main className="audio-content audio-browse">
    <h1>My listening library</h1>
    <ListeningLibrary standalone recommendations={Object.fromEntries(audioCategories.map((category, index) => [category.slug, shelves[index].books]))} />
    <SavedList />
  </main></div>;
}
