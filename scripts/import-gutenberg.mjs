import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

// This dataset is a static GitHub-hosted snapshot, independent of Gutenberg's web servers.
// It contains 68k+ catalogue records and was generated from Project Gutenberg metadata.
const catalogueSources = [
  'https://hugovk.github.io/gutenberg-metadata/gutenberg-metadata.json',
  'https://raw.githubusercontent.com/hugovk/gutenberg-metadata/main/gutenberg-metadata.json',
];
const args = process.argv.slice(2);
const all = args.includes('--all');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = all ? Infinity : Math.max(10_000, Number(limitArg?.split('=')[1] ?? 10_000) || 10_000);
const batchSize = Math.min(500, Math.max(50, Number(process.env.IMPORT_BATCH_SIZE ?? 500)));
const localFileArg = args.find((arg) => arg.startsWith('--file='));
const localFile = localFileArg?.slice('--file='.length);
const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function downloadJson() {
  const failures = [];
  for (const url of catalogueSources) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120_000);
    try {
      console.log(`Trying independent catalogue mirror: ${new URL(url).hostname}`);
      const response = await fetch(url, {
        headers: { 'User-Agent': 'AfterwordCatalogueImporter/1.1', Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.text();
      if (body.length < 100_000) throw new Error(`Unexpectedly small response (${body.length} characters)`);
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length < 10_000) {
        throw new Error('Downloaded JSON does not look like the expected 10,000+ record catalogue');
      }
      console.log(`Catalogue downloaded: ${Object.keys(parsed).length.toLocaleString()} source records`);
      return parsed;
    } catch (error) {
      const message = error?.name === 'AbortError' ? '120-second timeout' : error.message;
      failures.push(`${new URL(url).hostname}: ${message}`);
      console.warn(`Source unavailable: ${message}`);
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error(
    `Both independent catalogue mirrors were unavailable. No Gutenberg URL was contacted.\n${failures.join('\n')}\n\nYou can download the JSON from https://github.com/hugovk/gutenberg-metadata (gutenberg-metadata.json) when GitHub is reachable, then run: npm run import:books -- --file=./gutenberg-metadata.json`,
  );
}

function list(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return value == null ? [] : [String(value).trim()].filter(Boolean);
}
function slugify(value, id) {
  const slug = value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
  return `${slug || 'gutenberg-book'}-${id}`;
}
function genreFor(subjects) {
  const text = subjects.join(' ').toLowerCase();
  if (/detective|mystery|crime/.test(text)) return 'Mystery';
  if (/ghost|horror|gothic|supernatural/.test(text)) return 'Gothic';
  if (/romance|love stories/.test(text)) return 'Romance';
  if (/adventure|sea stories|travel/.test(text)) return 'Adventure';
  if (/science fiction|scientific|utopia/.test(text)) return 'Science Fiction';
  if (/fantasy|fairy tales/.test(text)) return 'Fantasy';
  if (/poetry|poems/.test(text)) return 'Poetry';
  if (/history|biography/.test(text)) return 'History & Biography';
  return 'Classic';
}

let catalogue;
if (localFile) {
  console.log(`Reading local JSON catalogue: ${localFile}`);
  catalogue = JSON.parse(await readFile(localFile, 'utf8'));
} else {
  catalogue = await downloadJson();
}

const selected = Object.entries(catalogue).flatMap(([rawId, record]) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0 || !record || typeof record !== 'object') return [];
  const languages = list(record.language).map((value) => value.toLowerCase());
  const title = list(record.title)[0]?.replace(/\s+/g, ' ').trim();
  if (!languages.includes('en') || !title) return [];
  return [{ id, record, title, languages }];
}).sort((a, b) => a.id - b.id).slice(0, limit);

if (selected.length < 10_000 && !args.includes('--allow-under-10k')) {
  throw new Error(`Only ${selected.length.toLocaleString()} English records were found. Import stopped; expected at least 10,000.`);
}
console.log(`Selected ${selected.length.toLocaleString()} English catalogue records.`);
console.log('Note: source rights statements are US-specific; all imported records remain rights-pending.');

let imported = 0;
for (let offset = 0; offset < selected.length; offset += batchSize) {
  const chunk = selected.slice(offset, offset + batchSize);
  const rows = chunk.map(({ id, record, title, languages }) => {
    const authors = list(record.author);
    const subjects = list(record.subject);
    return {
      slug: slugify(title, id),
      title,
      author: authors.join('; ') || 'Unknown author',
      year: null,
      genre: genreFor(subjects),
      description: 'Catalogue metadata imported from an independent Project Gutenberg metadata snapshot. The reading edition is not currently hosted by Afterword.',
      // Covers are generated locally by Afterword until a separately licensed image source is configured.
      cover_url: null,
      accent: '#493b33',
      epub_path: null,
      // Do not link to Gutenberg while its servers are unavailable. EPUBs must be hosted by Afterword after rights approval.
      epub_source_url: null,
      source_name: 'Project Gutenberg (metadata via hugovk/gutenberg-metadata)',
      source_url: null,
      gutenberg_id: id,
      download_count: 0,
      languages,
      subjects,
      bookshelves: [],
      rights_review_status: 'pending',
      featured_rank: 1000,
      is_published: true,
    };
  });

  const { error } = await supabase.from('books').upsert(rows, {
    onConflict: 'gutenberg_id',
    ignoreDuplicates: false,
  });
  if (error) {
    throw new Error(`Supabase batch ${Math.floor(offset / batchSize) + 1} failed: ${error.message}. ${imported} records were imported before this batch; rerun safely to resume.`);
  }
  imported += rows.length;
  console.log(`Imported ${imported.toLocaleString()}/${selected.length.toLocaleString()} catalogue entries`);
}
console.log(`\nComplete: ${imported.toLocaleString()} English catalogue entries imported/updated.`);
console.log('All records remain rights-pending. No EPUB files were downloaded or hosted.');
