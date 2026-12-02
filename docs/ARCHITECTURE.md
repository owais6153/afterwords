# Architecture

- `app/` contains App Router pages: homepage, book detail, reader, library, and the EPUB redirect route.
- `components/` contains the client UI. `BookCard` and book detail both use `BookCover`.
- `lib/books.ts` reads published books using the Supabase anon key and a bounded Next data cache. It normalizes cover URLs before returning records.
- `lib/cover-url.ts` accepts only explicit HTTPS image URLs and rejects Gutenberg hosts.
- Supabase Postgres stores catalogue metadata and rights evidence. The private `book-files` bucket stores approved EPUB binaries.
- `scripts/import-gutenberg.mjs` reads only the independent GitHub-hosted snapshot and upserts by `gutenberg_id`.
- `public/sw.js` caches the app shell/static assets and visited navigations. EPUB bytes are cached in IndexedDB, never the service-worker cache.
- Pages revalidate every 300 seconds; the books data cache is shorter for safer updates. Bump the service-worker cache name when shell assets change.
- Vercel deploys the Next app; Supabase remains the database/storage service.
