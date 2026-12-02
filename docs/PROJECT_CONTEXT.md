# Project context

Afterword is a Next.js book-discovery PWA backed by Supabase. It presents a cinematic catalogue UI, search/filter shelves, book detail pages, and a rights-gated EPUB reader with IndexedDB offline storage.

## Current state

- Public catalogue reads up to 10,000 published rows from `public.books`.
- The importer supplies English metadata from the independent hugovk snapshot; imported rows are rights-pending and do not include hosted EPUBs.
- Missing covers use an Afterword-designed fallback. Gutenberg IDs are identifiers only; they never generate image URLs.
- Approved EPUBs are served from private Supabase Storage through a server route after rights checks.

## Planned

Rights-reviewed editions, richer discovery, protected catalogue administration, and further reading UX. See [BOOK_CATALOG.md](BOOK_CATALOG.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Constraints

Keep service-role credentials server-only, preserve RLS, do not treat US public-domain statements as worldwide clearance, and do not claim metadata records are readable editions.
