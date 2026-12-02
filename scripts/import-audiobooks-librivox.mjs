import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Missing Supabase environment variables.');
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const wanted = new Set((process.env.AUDIOBOOK_LANGUAGES ?? 'English,Hindi,Urdu').split(',').map((x) => x.trim().toLowerCase()));
const batchSize = 500;
let offset = Number(process.env.AUDIOBOOK_OFFSET ?? 0);
let discovered = 0, imported = 0, failed = 0;
const clean = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const author = (authors = []) => authors.map((a) => [a.first_name, a.last_name].filter(Boolean).join(' ')).join(', ') || null;
for (;;) {
  const endpoint = new URL('https://librivox.org/api/feed/audiobooks');
  endpoint.searchParams.set('format', 'json'); endpoint.searchParams.set('extended', '1'); endpoint.searchParams.set('coverart', '1');
  endpoint.searchParams.set('limit', String(batchSize)); endpoint.searchParams.set('offset', String(offset));
  const response = await fetch(endpoint, { headers: { 'User-Agent': 'AfterwordAudiobookSupply/1.0' } });
  if (!response.ok) throw new Error(`LibriVox HTTP ${response.status} at offset ${offset}`);
  const payload = await response.json(); const books = payload.books ?? [];
  if (!books.length) break;
  for (const book of books) {
    const language = String(book.language ?? '').trim();
    if (!wanted.has(language.toLowerCase())) continue;
    discovered++;
    try {
      const sections = Array.isArray(book.sections) ? book.sections : [];
      const audioUrl = sections.find((s) => /^https?:\/\//.test(s.listen_url ?? ''))?.listen_url ?? null;
      const availability = sections.length && audioUrl ? (sections.length > 1 ? 'chapters_available' : 'playable') : (book.url_zip_file || book.url_rss ? 'download_available' : 'metadata_only');
      const { data: row, error } = await db.from('audiobooks').upsert({
        source_name: 'LibriVox', source_item_id: String(book.id), title: book.title, description: clean(book.description), language,
        author: author(book.authors), narrator: null, genre: Array.isArray(book.genres) ? book.genres.map((g) => g.name).join(', ') : null,
        cover_image_url: book.coverart_jpg || book.coverart_thumbnail || null, duration_seconds: Number(book.totaltimesecs) || null,
        source_page_url: book.url_librivox, audio_url: audioUrl, rss_url: book.url_rss || null, zip_url: book.url_zip_file || null,
        rights_status: 'rights_pending', rights_evidence_url: 'https://librivox.org/pages/public-domain/', rights_notes: 'LibriVox recording; public-domain statement is not automatically worldwide clearance.', availability_status: availability,
      }, { onConflict: 'source_name,source_item_id' }).select('id').single();
      if (error) throw error;
      if (row?.id && sections.length) {
        const chapterRows = sections.filter((s) => /^https?:\/\//.test(s.listen_url ?? '')).map((s) => ({ audiobook_id: row.id, chapter_number: Number(s.section_number) || null, title: s.title || null, duration_seconds: Number(s.playtime) || null, audio_url: s.listen_url }));
        if (chapterRows.length) { const chapterResult = await db.from('audiobook_chapters').upsert(chapterRows, { onConflict: 'audiobook_id,audio_url' }); if (chapterResult.error) throw chapterResult.error; }
      }
      imported++;
    } catch (error) { failed++; console.warn(`Failed LibriVox ${book.id}: ${error.message}`); }
  }
  console.log(`LibriVox offset ${offset}: ${books.length} scanned; ${imported} imported; ${failed} failed`);
  offset += books.length;
  if (books.length < batchSize) break;
}
console.log(JSON.stringify({ source: 'LibriVox', languages: [...wanted], discovered, imported, failed, nextOffset: offset }, null, 2));
