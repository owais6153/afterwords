import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Public Supabase configuration is missing.');

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const counts = new Map();
const pageSize = 500;

for (let offset = 0; ; offset += pageSize) {
  const { data, error } = await db.from('audiobooks')
    .select('source_name,rights_status,rights_evidence_url,audio_url,availability_status')
    .order('id').range(offset, offset + pageSize - 1);
  if (error) throw new Error('Catalogue audit failed at offset ' + offset + ' (' + error.code + ').');
  for (const item of data) {
    if (!counts.has(item.source_name)) {
      counts.set(item.source_name, { titles: 0, status: {}, withEvidenceLink: 0, withImportedAudioUrl: 0 });
    }
    const summary = counts.get(item.source_name);
    summary.titles++;
    summary.status[item.rights_status] = (summary.status[item.rights_status] ?? 0) + 1;
    if (item.rights_evidence_url) summary.withEvidenceLink++;
    if (item.audio_url?.startsWith('https://')) summary.withImportedAudioUrl++;
  }
  if (data.length < pageSize) break;
}

console.log(JSON.stringify({
  total: [...counts.values()].reduce((total, group) => total + group.titles, 0),
  sources: Object.fromEntries(counts),
  scope: 'Imported catalogue declarations and URL presence. Asset approvals and playable counts require separate verification.',
}, null, 2));
