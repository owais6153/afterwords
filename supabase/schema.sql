-- AFTERWORD initial schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  author text not null,
  year integer,
  genre text not null default 'Classic',
  description text not null default '',
  cover_url text,
  accent text not null default '#493b33',
  epub_path text,
  source_name text,
  source_url text,
  featured_rank integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists books_published_rank_idx on public.books (featured_rank, title) where is_published = true;
create index if not exists books_genre_idx on public.books (genre) where is_published = true;

-- Gutenberg ingestion metadata (safe to re-run on an existing project).
alter table public.books add column if not exists gutenberg_id integer;
alter table public.books add column if not exists epub_source_url text;
alter table public.books add column if not exists download_count integer not null default 0;
alter table public.books add column if not exists languages text[] not null default '{}';
alter table public.books add column if not exists subjects text[] not null default '{}';
alter table public.books add column if not exists bookshelves text[] not null default '{}';
alter table public.books add column if not exists rights_review_status text not null default 'pending';
create unique index if not exists books_gutenberg_id_unique on public.books (gutenberg_id);
create index if not exists books_download_count_idx on public.books (download_count desc) where is_published = true;

-- Rights evidence is deliberately separate from catalogue metadata.
create table if not exists public.rights_records (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  source_title text not null,
  source_url text not null,
  rights_basis text not null,
  permitted_territories text[] not null default '{}',
  commercial_redistribution_allowed boolean not null default false,
  text_rights_verified boolean not null default false,
  cover_rights_verified boolean not null default false,
  attribution_required text,
  reviewer_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists rights_records_book_idx on public.rights_records(book_id);

alter table public.books enable row level security;
alter table public.rights_records enable row level security;
drop policy if exists "Published books are publicly readable" on public.books;
create policy "Published books are publicly readable" on public.books for select to anon, authenticated using (is_published = true);
-- No public policies for INSERT/UPDATE/DELETE: manage catalogue and rights records in Supabase dashboard/SQL editor only.
-- Rights records are private by default; do not expose review notes to anonymous clients.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-files', 'book-files', false, 52428800, array['application/epub+zip','application/octet-stream','application/zip'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = excluded.allowed_mime_types;
-- PRIVATE bucket: EPUBs are served only through a server route that checks the rights registry.
-- Upload files manually in Storage > book-files. Set books.epub_path to the exact object path.

-- No demo/sample books are seeded. The catalogue is populated only by the importer.



-- IMPORTANT: The catalogue seeds above are discovery metadata only. They do NOT include EPUB files
-- and do NOT assert worldwide/public-domain status. Add a verified rights_records row before hosting files.
-- Before production, update is_published = false for any book whose territorial rights review is incomplete.
