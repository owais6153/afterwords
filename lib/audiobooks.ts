import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import type { AudioCategory } from './audio-categories';

export { formatDuration } from './audio-categories';

export type Audiobook = {
  id: string; source_name: string; source_item_id: string; title: string; description: string | null;
  language: string; author: string | null; narrator: string | null; genre: string | null;
  cover_image_url: string | null; duration_seconds: number | null; source_page_url: string;
  audio_url: string | null; rss_url: string | null; zip_url: string | null;
  rights_status: string; rights_notes: string | null; availability_status: string;
};
export type AudiobookChapter = {
  id: string; audiobook_id: string; chapter_number: number | null; title: string | null;
  duration_seconds: number | null; audio_url: string;
};
export type AudioCard = Pick<Audiobook, 'id' | 'title' | 'author' | 'language' | 'duration_seconds' | 'cover_image_url' | 'genre'>;
export const languages = ['English', 'Hindi', 'Urdu'] as const;
export const sources = ['LibriVox', 'Internet Archive'] as const;
export type SearchParams = Record<string, string | string[] | undefined>;
type Filters = { q: string; language: string; source: string; sort: string; page: number };

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Audiobook catalogue is not configured.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: {
    fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(8000) }),
  } });
}

export function readFilters(params: SearchParams): Filters {
  const value = (key: string) => typeof params[key] === 'string' ? params[key] : '';
  const pick = (key: string, options: readonly string[]) => options.includes(value(key)) ? value(key) : '';
  const page = Number(value('page'));
  return {
    q: value('q').trim().slice(0, 80),
    language: pick('language', languages), source: pick('source', sources),
    sort: pick('sort', ['recent', 'short', 'long']),
    page: Number.isSafeInteger(page) ? Math.max(1, Math.min(10000, page)) : 1,
  };
}

const cardFields = 'id,title,author,language,duration_seconds,cover_image_url,genre';
export const pageSize = 30;

export async function browseAudio(filters: Filters, category?: AudioCategory, shelfSize?: number) {
  let query = database().from('audiobooks').select(cardFields, shelfSize ? undefined : { count: 'exact' });
  if (category) query = query.or(category.terms.map(term => 'genre.ilike.*' + term + '*').join(','));
  if (filters.language) query = query.eq('language', filters.language);
  if (filters.source) query = query.eq('source_name', filters.source);
  const search = filters.q.replace(/[^\p{L}\p{M}\p{N}\s'’-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (filters.q && !search) return { books: [], total: 0 };
  if (search) query = query.or(['title', 'author', 'narrator'].map(field => field + '.ilike.*' + search + '*').join(','));
  if (filters.sort === 'recent') query = query.order('created_at', { ascending: false });
  else if (filters.sort === 'short' || filters.sort === 'long') {
    query = query.gt('duration_seconds', 0).order('duration_seconds', { ascending: filters.sort === 'short' });
  } else query = query.order('title');
  const start = (filters.page - 1) * pageSize;
  const { data, count, error } = await query.order('id').range(start, start + (shelfSize ?? pageSize) - 1);
  if (error) throw new Error('Unable to load the audiobook catalogue.');
  return { books: (data ?? []) as AudioCard[], total: count ?? 0 };
}

export const getAudioShelf = unstable_cache(
  (category?: AudioCategory) => browseAudio({ ...readFilters({}), sort: 'recent' }, category, 10),
  ['audio-shelf-v1'], { revalidate: 300 },
);

export const getAudiobookById = cache(async (id: string) => {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data, error } = await database().from('audiobooks').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error('Unable to load audiobook.');
  return data as Audiobook | null;
});

export async function getAudiobookChapters(id: string) {
  const chapters: AudiobookChapter[] = [];
  const db = database();
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from('audiobook_chapters').select('*').eq('audiobook_id', id)
      .order('chapter_number', { nullsFirst: false }).order('id').range(offset, offset + 499);
    if (error) throw new Error('Unable to load chapters.');
    chapters.push(...data as AudiobookChapter[]);
    if (data.length < 500) return chapters;
  }
}

export async function getAudiobookSitemapIds() {
  const db = database();
  const ids: string[] = [];
  // Keep this sitemap below the sitemap protocol's 50,000-URL ceiling.
  for (let start = 0; start < 49000; start += 1000) {
    const { data, error } = await db.from('audiobooks').select('id').order('id').range(start, start + 999);
    if (error) throw new Error('Unable to load audiobook sitemap.');
    ids.push(...data.map(row => row.id as string));
    if (data.length < 1000) break;
  }
  return ids;
}
