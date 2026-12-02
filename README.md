# Afterword

A web-first, installable book discovery and reading PWA built with Next.js App Router, Supabase Postgres/Storage, and Vercel. The UI follows the finalized Netflix-inspired Afterword concept stored in `docs/finalized-design-reference.html`.

## Requirements

- Node.js 20.9+ (Node 22 LTS recommended)
- npm
- A free Supabase project
- A Vercel account for deployment

## 1. Install and run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

Without Supabase environment variables, the app shows an empty catalogue and logs a configuration warning. Production must use the Supabase catalogue; no sample books are injected.

## 2. Connect Supabase

1. Create a free Supabase project.
2. Open **Project Settings → API** (or Connect) and copy the Project URL and publishable/anon key.
3. Put them in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. Open **SQL Editor** and run the complete `supabase/schema.sql` file.
5. Add the Supabase **secret/service_role** key as `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (server-only; never prefix it with `NEXT_PUBLIC_`).
6. Run the Gutenberg catalogue import after the SQL migration: `npm run import:books:10k` (at least 10,000 English catalogue entries) or `npm run import:books:all` (all English entries in the snapshot). This imports English Project Gutenberg catalogue metadata from an independent GitHub-hosted snapshot; it does not contact Gutenberg servers. It is safe to run again; existing Gutenberg rows are updated by Gutenberg ID.
7. Review the imported rows in `public.books`. All imported rows are marked `rights_review_status = 'pending'`; they are metadata catalogue entries, not permission to host or commercially redistribute an EPUB. Source URL fields remain empty until a specific edition is verified; Afterword does not redirect readers to Gutenberg.
8. Open **Storage → book-files** and upload only EPUB editions you have verified are legally redistributable in your intended territories.
9. In `public.books`, set `epub_path` to the exact uploaded object path (for example `classics/dracula.epub`). A rights-checked server route creates a short-lived signed URL so EPUB bytes are delivered by Supabase Storage/CDN rather than proxied through a Vercel Function.
10. Add a corresponding `rights_records` entry for every hosted edition. Do not treat a Project Gutenberg URL or a publication year alone as proof of worldwide commercial redistribution rights.

The SQL seeds 12 discovery records, but no EPUB binaries. The importer adds 10,000+ English catalogue records from the snapshot on demand. This is intentional: metadata and a source link are not permission to re-host an ebook. The public catalogue policy allows anonymous SELECT only for published books. No public write policy is created. Manage books and rights records through the Supabase dashboard/SQL editor until a protected admin workflow is built.

## 3. Run checks

```bash
npm run build
```

The app uses:
- Next.js ISR/data cache for the public catalogue (5-minute revalidation)
- Supabase Postgres for book metadata and Storage for approved EPUBs
- IndexedDB for complete offline EPUB files and local reading progress
- A service worker for the app shell, visited pages, icons, and static Next.js assets
- EPUB.js to render EPUB files inside the platform

## 4. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repository.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel Project Settings → Environment Variables. Keep the service-role key server-only; never expose it in client code or prefix it with `NEXT_PUBLIC_`.
4. Set `NEXT_PUBLIC_SITE_URL` to your production URL (for example `https://afterword.example`).
5. Deploy. Vercel detects Next.js automatically; no custom build command is required (`npm run build`).
6. Test the deployed site over HTTPS, install it from the browser, open a book once online, and then test airplane mode.

## 5. PWA and offline behaviour

- Installability: manifest, app icons, HTTPS deployment, and registered service worker are included.
- The service worker caches the homepage/app shell, static assets, and pages visited while online.
- When a user opens a book in the reader while online, the complete EPUB is automatically saved in IndexedDB. The explicit **Download for offline** action does the same from the book page.
- Saved books appear in **My Library** and can be reopened offline. Reading position is saved locally per book.
- Offline storage is device/browser-specific. Clearing browser/site data, uninstalling the PWA in some browsers, or storage eviction can remove saved books. This is not cloud sync.
- For best offline reliability, visit the book's reader page online at least once and wait for the EPUB to finish loading before disconnecting.
- iOS Safari supports many PWA features but storage/install behaviour differs from Android Chrome. Test separately.

## Important first-version limitations

- No user accounts, cloud-synced bookmarks/progress, subscriptions, advertising, admin dashboard, or payment integration yet.
- The 12 seeded records are sample discovery metadata. The Gutenberg importer adds real catalogue records and source links; actual EPUBs must be uploaded by you after rights verification.
- EPUB delivery is intentionally restricted to the private Supabase Storage bucket; arbitrary external URLs are not used for book files.
- The private storage bucket is accessed only by a server route using the service-role key. That route refuses downloads unless a matching `rights_records` row has both `text_rights_verified` and `commercial_redistribution_allowed` set to true, then issues a five-minute signed URL so large EPUB files are served directly from Supabase Storage/CDN. Do not upload copyrighted commercial editions or use book previews as full-book files.
- Imported Gutenberg books are grouped into dynamic popularity and genre shelves using cached Supabase metadata. The initial seeded classics still use the original editorial shelves.

## Project map

- `app/` — routes, metadata, API download endpoint, styles
- `components/` — discovery UI, book cards, reader, offline library
- `lib/` — Supabase clients, cached catalogue, IndexedDB offline storage
- `supabase/schema.sql` — database, RLS, storage bucket, sample catalogue and Gutenberg metadata migration
- `scripts/import-gutenberg.mjs` — repeatable metadata importer
- `public/sw.js` — service worker
- `docs/finalized-design-reference.html` — recovered approved visual reference

## Before production launch

1. Verify each text and cover's rights for target territories and commercial redistribution.
2. Add a proper admin/ingestion workflow; the EPUB download endpoint already enforces the rights registry, but book publishing and cover delivery still need a complete editorial workflow.
3. Add privacy policy, terms, cookie/analytics disclosures, contact details and takedown process.
4. Add user accounts only when cloud sync is needed; keep personal reading data private with RLS.
5. Add subscription/payment and ad integrations only after product validation.


Example workflow (run only after you have independently verified the exact edition's commercial redistribution rights in the territories you intend to serve):

```sql
-- 1) Upload your verified EPUB to Storage > book-files, e.g. classics/dracula.epub
-- 2) Record the exact verified rights evidence. Do not copy this example as a blanket rights assertion.
insert into public.rights_records (book_id, source_title, source_url, rights_basis, permitted_territories, commercial_redistribution_allowed, text_rights_verified, cover_rights_verified, reviewed_at)
select id, 'Verified edition name', 'https://source.example/edition', 'Describe the legal basis and edition reviewed', array['US'], true, true, false, now()
from public.books where slug = 'dracula';
-- 3) Point the catalogue row at the uploaded object.
update public.books set epub_path = 'classics/dracula.epub' where slug = 'dracula';
```

The API checks for a matching rights row with both `text_rights_verified` and `commercial_redistribution_allowed` set to true before it serves an EPUB. The territory list and cover-rights status still require your editorial/legal review; the API does not infer them.
