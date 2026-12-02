import { unstable_cache } from 'next/cache';
import { createClient as createPublicClient } from '@supabase/supabase-js';
import type { Book } from './types';
import { getSafeCoverUrl } from './cover-url';

const getPublishedBooks = unstable_cache(async (): Promise<Book[]> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error('Afterword: Supabase URL or publishable key is missing. Returning an empty catalogue.');
    return [];
  }
  const supabase = createPublicClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const columns = 'id,slug,title,author,year,genre,description,cover_url,accent,epub_path,source_name,source_url,epub_source_url,external_read_url,access_status,download_count,rights_review_status,is_published';
  const rows: Book[] = [];
  const pageSize = 1000;
  const maxRows = 10000;
  for (let from = 0; from < maxRows; from += pageSize) {
    const { data, error } = await supabase.from('books').select(columns)
      .eq('is_published', true).order('featured_rank', { ascending: true })
      .order('title', { ascending: true }).range(from, Math.min(from + pageSize - 1, maxRows - 1));
    if (error) {
      console.error('Afterword: failed to load books from Supabase:', error.message);
      return rows;
    }
    if (!data?.length) break;
    rows.push(...(data as Book[]).map((book) => ({
      ...book,
      // Never allow a legacy/stale Gutenberg URL to reach a React image prop.
      cover_url: getSafeCoverUrl(book.cover_url),
    })));
    if (data.length < pageSize) break;
  }
  return rows;
}, ['afterword-published-books-v6-no-demo-audiobooks'], { revalidate: 60, tags: ['books'] });

export async function getBooks() { return getPublishedBooks(); }
export async function getBookBySlug(slug: string) { return (await getBooks()).find(b => b.slug === slug) ?? null; }

export async function getShelves() {
  const books = await getBooks();
  const imported = books.filter((b) => b.source_name && b.source_name !== 'Catalogue preview');
  if (!imported.length) return [];
  const popular = [...imported].sort((a, b) => (b.download_count ?? 0) - (a.download_count ?? 0));
  const groups = new Map<string, Book[]>();
  for (const book of imported) groups.set(book.genre || 'Classic', [...(groups.get(book.genre || 'Classic') ?? []), book]);
  return [
    { title: 'Explore the catalogue', books: popular.slice(0, 24) },
    ...[...groups.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 6)
      .map(([genre, items]) => ({ title: genre, books: items.slice(0, 24) })),
  ];
}
