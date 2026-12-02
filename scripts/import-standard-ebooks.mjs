import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Missing Supabase environment variables.');
const feedUrl = process.env.STANDARD_EBOOKS_FEED_URL ?? 'https://standardebooks.org/feeds/atom/new-releases';
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const xml = await (await fetch(feedUrl, { headers: { 'User-Agent': 'AfterwordLegalLibrary/1.0' } })).text();
const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
const text = (entry, tag) => entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() ?? '';
const attr = (entry, tag, name) => entry.match(new RegExp(`<${tag}[^>]*\\b${name}="([^"]+)"[^>]*/?>`))?.[1] ?? '';
const decode = (value) => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const slugify = (value) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
let imported = 0;
for (const entry of entries) {
  const title = decode(text(entry, 'title'));
  const author = decode(entry.match(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/)?.[1] ?? 'Unknown author');
  const recordUrl = attr(entry, 'link', 'href');
  const epubUrl = [...entry.matchAll(/<link[^>]+rel="enclosure"[^>]+type="application\/epub\+zip"[^>]*>/g)][0]?.[0].match(/href="([^"]+)"/)?.[1];
  const coverUrl = entry.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1];
  const rights = decode(text(entry, 'rights'));
  const description = decode(text(entry, 'summary'));
  if (!title || !author || !recordUrl || !epubUrl) continue;
  const slug = `${slugify(title)}-se`;
  const { data: book, error } = await supabase.from('books').upsert({
    slug, title, author, year: null, genre: 'Classic', description: description || 'Standard Ebooks edition.',
    cover_url: null, source_name: 'Standard Ebooks', source_url: recordUrl, epub_source_url: null,
    external_read_url: recordUrl, access_status: 'external', rights_review_status: 'pending', is_published: true,
  }, { onConflict: 'slug' }).select('id').single();
  if (error) throw new Error(`${title}: ${error.message}`);
  const { data: edition, error: editionError } = await supabase.from('book_editions').upsert({
    book_id: book.id, source_name: 'Standard Ebooks', source_record_url: recordUrl,
    edition_identifier: recordUrl, format: 'epub', file_url: epubUrl, rights_status: 'pending', validation_status: 'unvalidated',
  }, { onConflict: 'source_name,source_record_url,format' }).select('id').single();
  if (editionError) throw new Error(`${title} edition: ${editionError.message}`);
  if (coverUrl) await supabase.from('book_assets').upsert({
    book_id: book.id, edition_id: edition.id, asset_type: 'cover', source_name: 'Standard Ebooks', original_url: coverUrl,
    licence_name: 'Source rights statement requires territorial review', rights_status: 'pending', match_method: 'source-supplied', match_confidence: 1,
  }, { onConflict: 'book_id,edition_id,asset_type,original_url' });
  console.log(`Imported external edition: ${title} (${rights.slice(0, 80)})`);
  imported++;
}
console.log(`Imported ${imported} Standard Ebooks records. Files remain external until rights review and validation approve hosting.`);
