# Database

The schema is in [`supabase/schema.sql`](../supabase/schema.sql).

## Tables

- `public.books`: id, slug, title, author, year, genre, description, explicit `cover_url`, `epub_path`, source metadata, `gutenberg_id`, languages/subjects/bookshelves, rights status, publish/ranking fields.
- `public.rights_records`: per-book evidence, territories, text/cover verification, redistribution permission, reviewer notes and dates.
- The optional legal-library migration adds `book_editions`, `book_assets`, and `import_jobs` plus external-reading/access fields on `books`; see [IMPORT_PIPELINE.md](IMPORT_PIPELINE.md).

`rights_records.book_id` references `books(id)` with cascade delete. `gutenberg_id` is uniquely indexed for idempotent imports.

## Access and storage

RLS allows anonymous/authenticated SELECT only for published books. There are no anonymous writes and rights records are private by default. `book-files` is a private Storage bucket; the server route creates short-lived signed URLs only after rights checks.

Apply schema changes deliberately in Supabase SQL Editor. Never put service-role keys in browser code, and inspect existing rows before updates or cleanup.
