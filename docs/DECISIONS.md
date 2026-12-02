# Architecture decisions

- 2026-12-03: Sync saved titles using per-user Supabase RLS. Store prospective rights approvals separately by asset and territory.

- 2026-12-03: Keep listening progress and genre interests on the device. Recommend imported titles from the selected genres.

## Cover URL policy (2026-12-02)

- Confirmed: `gutenberg_id` is never used to construct a cover URL. Only an explicitly stored HTTPS `cover_url` may render, and Gutenberg hosts are rejected by shared validation.
- Confirmed: missing or failed images use the Afterword-designed fallback cover. This keeps stale legacy data from producing Gutenberg requests.

- Next.js App Router on Vercel: one deployable full-stack app, no separate API service.
- Supabase Postgres stores public catalogue metadata; Supabase Storage stores approved EPUB files.
- Anonymous users can read published book metadata only. No public catalogue writes.
- Public catalogue is cached for 300 seconds. Reader progress/offline files are local-first in this first version.
- EPUB.js renders books. First successful online open automatically stores the complete EPUB in IndexedDB.
- Service worker caches app shell, static assets and visited document navigations. It does not cache the full EPUB library itself.
- PWA installability is supported; offline access is browser/device-specific and does not imply cross-device sync.
- Public-domain/redistribution status is a per-edition, per-territory rights decision, not inferred from a source API or date.


## Gutenberg catalogue ingestion (2026-12-02)
- Use a static GitHub-hosted snapshot of Project Gutenberg metadata, with raw GitHub fallback; never contact Gutenberg or Gutendex from the importer.
- The snapshot is a third-party metadata mirror (68k+ source records), not a live feed; refresh the dataset source separately when needed.
- Imported entries remain `rights_review_status = pending` and link to the source for reading until a separately reviewed EPUB is uploaded.
- Do not use Open Library as a bulk production backend: its official API guidance says its APIs are not intended for bulk/high-traffic commercial infrastructure and recommends dumps/contact for bulk use.
