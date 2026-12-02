import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Missing Supabase environment variables.');
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const count = async (table, filters = []) => { let q = db.from(table).select('*', { count: 'exact', head: true }); for (const [column, op, value] of filters) q = op === 'notnull' ? q.not(column, 'is', null) : q.eq(column, value); const r = await q; if (r.error) throw r.error; return r.count ?? 0; };
const report = {
  generatedAt: new Date().toISOString(),
  catalogueRecords: await count('books'),
  publishedRecords: await count('books', [['is_published', 'eq', true]]),
  hostedEpubPaths: await count('books', [['epub_path', 'notnull']]),
  externalReadingLinks: await count('books', [['external_read_url', 'notnull']]),
  coverUrls: await count('books', [['cover_url', 'notnull']]),
  editions: await count('book_editions'),
  approvedEditions: await count('book_editions', [['rights_status', 'eq', 'approved']]),
};
console.log(JSON.stringify(report, null, 2));
