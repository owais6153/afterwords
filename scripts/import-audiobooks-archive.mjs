import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Missing Supabase environment variables.');
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const query = process.env.ARCHIVE_QUERY ?? '(mediatype:audio) AND (title:(audiobook) OR subject:(audiobook))';
const rows = Number(process.env.ARCHIVE_ROWS ?? 100);
const api = new URL('https://archive.org/advancedsearch.php'); api.searchParams.set('q', query); api.searchParams.set('fl[]', 'identifier,title,description,creator,language,year'); api.searchParams.set('rows', String(Math.min(rows, 500))); api.searchParams.set('page', '1'); api.searchParams.set('output', 'json');
const payload = await (await fetch(api)).json(); let imported = 0; let failed = 0;
for (const item of payload.response?.docs ?? []) {
  if (!item.identifier || !item.title) continue;
  try {
    const meta = await (await fetch(`https://archive.org/metadata/${encodeURIComponent(item.identifier)}`)).json();
    const files = (meta.files ?? []).filter((f) => /\.(mp3|m4b|ogg)$/i.test(f.name ?? '') && Number(f.size ?? 0) > 0);
    const audio = files[0]; const language = Array.isArray(item.language) ? item.language.join(', ') : item.language ?? 'Unknown';
    const result = await db.from('audiobooks').upsert({ source_name: 'Internet Archive', source_item_id: item.identifier, title: item.title, description: item.description ?? null, language, author: Array.isArray(item.creator) ? item.creator.join(', ') : item.creator ?? null, source_page_url: `https://archive.org/details/${item.identifier}`, audio_url: audio ? `https://archive.org/download/${item.identifier}/${encodeURIComponent(audio.name)}` : null, rights_status: 'rights_pending', rights_evidence_url: `https://archive.org/details/${item.identifier}`, rights_notes: 'Internet Archive metadata is not itself proof of commercial redistribution rights.', availability_status: audio ? 'download_available' : 'metadata_only' }, { onConflict: 'source_name,source_item_id' });
    if (result.error) throw result.error; imported++;
  } catch (error) { failed++; console.warn(`Failed Archive ${item.identifier}: ${error.message}`); }
}
console.log(JSON.stringify({ source: 'Internet Archive', query, discovered: payload.response?.numFound ?? 0, processed: payload.response?.docs?.length ?? 0, imported, failed }, null, 2));
