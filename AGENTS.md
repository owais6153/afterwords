# Afterword agent guide

Read [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) and [docs/CODEMAP.md](docs/CODEMAP.md) before editing. Inspect source and `git status` first; preserve user changes and never use destructive Git commands.

## Stack and commands

Next.js App Router, React, strict TypeScript, Supabase Postgres/Storage, EPUB.js, and Vercel. Use Node 20.9+ (Node 22 recommended).

`npm run dev`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run import:books:10k`.

## Non-negotiable rules

- Public catalogue reads use the anon key and RLS. Never put `SUPABASE_SERVICE_ROLE_KEY` in client code.
- `gutenberg_id` is provenance only. Never construct Gutenberg URLs, cover URLs, or reader links from it. Covers go through `lib/cover-url.ts` and `components/book-cover.tsx`.
- Missing/failed covers use the designed fallback; never show broken icons or raw URLs.
- Imported rows are metadata only: `rights_review_status=pending`, `epub_path=null`. Do not claim they are readable or redistribute books without edition/territory rights evidence.
- EPUB binaries belong in private Supabase Storage and user downloads in IndexedDB, not the service-worker cache.
- Keep catalogue caching bounded. Bump `public/sw.js` cache name when shell assets change.
- Do not add demo books, Gutendex, Gutenberg runtime dependencies, Redis, or heavy state libraries without a measured need.
- Never delete catalogue rows or disable RLS to hide bugs. Never print or commit secrets.

Preserve the charcoal Netflix-inspired direction, red wordmark, cinematic hero, shelves, and restrained gold accents. Prefer focused changes and update relevant `docs/` files, especially `CHANGELOG.md` and `DECISIONS.md`, after meaningful work. Do not commit final work unless explicitly requested.
