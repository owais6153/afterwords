# Changelog

## 2026-12-03 — Listener accounts and install

- Added Supabase Auth screens, account-scoped saved titles, and guest saves. Continue Listening and genre interests stay on the device.
- Added chapter deep links, progress saving on exit, install controls and a refreshed Explore layout.
- Added a private territorial review ledger and a read-only audiobook rights audit.

## 2026-12-03 — Audiobook discovery and listening

- Rebuilt Explore and audiobook detail layouts with real cover art and navigable shelves.
- Added database-backed search and filters to the catalogue and category pages.
- Added chapter switching, seeking, playback speed, and device-local resume and interest recommendations.

## 2026-12-02 — Gutenberg cover URL hardening

- Confirmed the live Supabase row for Gutenberg ID 9253 has `cover_url`, `source_url`, and `epub_source_url` set to `NULL`; the current live HTML also renders the designed fallback.
- Added a shared HTTPS cover URL sanitizer that rejects Gutenberg hosts before an image prop is rendered.
- Normalized catalogue rows server-side and retained the existing client-side `onError` fallback for failed image loads.
- Bumped the service-worker shell cache to invalidate older app-shell responses.
- The live homepage/detail HTML was checked: catalogue ID 9253 renders the fallback markup with zero `<img>` tags and no `cache/epub` URL.
- `next build` and direct TypeScript checking passed. ESLint still reports one pre-existing `library-client.tsx` error plus warnings outside this change.

## 2026-12-03 — Legal-library acquisition foundation

- Added a reviewed Supabase migration for editions, assets, import jobs, external reading links, access status, ISBN/language, and provenance indexes.
- Added a resumable-safe Standard Ebooks new-release importer and a catalogue/rights report command. Source EPUBs and covers remain pending until validation and territorial rights review.
- Added rights/licensing and import-pipeline documentation. No claim is made that 10,000 readable books are currently available.
- Read-only Supabase count on 2026-12-03: 10,012 catalogue rows, 10,012 published, 0 hosted EPUB paths, and 0 stored cover URLs.

## 2026-12-03 — Show legal-source editions in discovery

- Confirmed 14 Standard Ebooks rows exist in Supabase (the public new-release feed is limited), but the homepage excluded them by filtering only Project Gutenberg.
- Updated shelf grouping to include every named non-demo source, selected the new data cache key, and exposed the external reading link on detail pages.

## 2026-12-03 — Audiobook supply audit

- Added isolated audiobook schema, LibriVox/Internet Archive importers, resumable offsets, chapter records, rights/availability statuses, and `/audiobooks` audit UI.
- A complete paginated LibriVox API scan returned 22,533 projects: 19,686 English, 2 Hindi, and 1 Urdu. These are discovered projects, not yet rights-approved or necessarily playable until imported and checked.
- Removed 12 exact `Catalogue preview` demo rows from Supabase after confirming they were the coverless records shown on the homepage. No imported Gutenberg or LibriVox rows were deleted. Bumped the catalogue cache key and service-worker shell cache.

## 0.1.0 — Initial runnable scaffold
- Netflix-inspired Afterword discovery homepage and genre filters.
- Supabase Postgres catalogue integration with demo fallback and 5-minute cache.
- Book detail pages and EPUB.js reader.
- Supabase Storage download route for approved EPUBs.
- PWA manifest, icons, service worker and offline fallback.
- IndexedDB offline book library; opening a book online saves its EPUB locally.
- Supabase schema, RLS, rights registry and setup/deployment documentation.

## 0.1.1 — Independent catalogue source
- Removed Gutenberg and Gutendex network dependencies from the bulk metadata importer.
- Added GitHub Pages JSON snapshot with raw GitHub fallback (68k+ source records).
- Kept batch upserts and rights-pending defaults.
- Removed the unused CSV parser dependency.

## 2026-12-02 — Show imported catalogue shelves

- Fixed Gutenberg source matching to include the importer's descriptive source name.
- Bumped the published-books cache key so stale sample-only results are not reused.
- Renamed the imported catalogue shelf to avoid implying that rights-pending entries are cleared public-domain reading editions.
