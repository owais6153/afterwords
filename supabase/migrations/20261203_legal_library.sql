-- Legal-library metadata extension. Apply after supabase/schema.sql.
alter table public.books add column if not exists language text;
alter table public.books add column if not exists isbn13 text;
alter table public.books add column if not exists external_read_url text;
alter table public.books add column if not exists access_status text not null default 'catalogue';
create index if not exists books_access_status_idx on public.books(access_status) where is_published = true;
create index if not exists books_isbn13_idx on public.books(isbn13) where isbn13 is not null;

create table if not exists public.book_editions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  source_name text not null,
  source_record_url text not null,
  edition_identifier text,
  isbn13 text,
  format text not null,
  file_url text,
  checksum_sha256 text,
  file_size_bytes bigint,
  validation_status text not null default 'unvalidated',
  rights_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_name, source_record_url, format)
);
create index if not exists book_editions_book_idx on public.book_editions(book_id);
create index if not exists book_editions_rights_idx on public.book_editions(rights_status);

create table if not exists public.book_assets (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  edition_id uuid references public.book_editions(id) on delete cascade,
  asset_type text not null check (asset_type in ('cover','epub')),
  source_name text not null,
  original_url text not null,
  storage_path text,
  licence_name text,
  licence_url text,
  rights_status text not null default 'pending',
  match_method text,
  match_confidence numeric(4,3),
  verified_at timestamptz,
  unique(book_id, edition_id, asset_type, original_url)
);
create index if not exists book_assets_book_idx on public.book_assets(book_id);

create table if not exists public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  cursor text,
  status text not null default 'running',
  processed_count integer not null default 0,
  imported_count integer not null default 0,
  rejected_count integer not null default 0,
  last_error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

alter table public.book_editions enable row level security;
alter table public.book_assets enable row level security;
alter table public.import_jobs enable row level security;
-- No public policies: edition/file/cover rights evidence is admin-only.
