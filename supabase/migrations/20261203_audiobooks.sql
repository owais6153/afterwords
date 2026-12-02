create table if not exists public.audiobooks (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_item_id text not null,
  title text not null,
  description text,
  language text not null,
  author text,
  narrator text,
  genre text,
  cover_image_url text,
  duration_seconds integer,
  source_page_url text not null,
  audio_url text,
  rss_url text,
  zip_url text,
  rights_status text not null default 'rights_pending' check (rights_status in ('verified_public_domain','licensed','permission_required','rights_pending','restricted','unknown')),
  rights_evidence_url text,
  rights_notes text,
  availability_status text not null default 'unknown' check (availability_status in ('playable','chapters_available','download_available','metadata_only','broken','unknown')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_name, source_item_id)
);
create index if not exists audiobooks_language_idx on public.audiobooks(language);
create index if not exists audiobooks_source_idx on public.audiobooks(source_name);
create index if not exists audiobooks_availability_idx on public.audiobooks(availability_status);
create index if not exists audiobooks_search_idx on public.audiobooks using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(author,'')));

create table if not exists public.audiobook_chapters (
  id uuid primary key default gen_random_uuid(),
  audiobook_id uuid not null references public.audiobooks(id) on delete cascade,
  chapter_number integer,
  title text,
  duration_seconds integer,
  audio_url text not null,
  unique(audiobook_id, audio_url)
);

create table if not exists public.audiobook_import_jobs (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  language text,
  status text not null default 'running',
  offset_value integer not null default 0,
  pages_processed integer not null default 0,
  records_discovered integer not null default 0,
  records_imported integer not null default 0,
  duplicates_skipped integer not null default 0,
  failed_records integer not null default 0,
  last_error text,
  last_run_at timestamptz not null default now(),
  finished_at timestamptz
);

alter table public.audiobooks enable row level security;
alter table public.audiobook_chapters enable row level security;
alter table public.audiobook_import_jobs enable row level security;
drop policy if exists "Published audiobook catalogue is public" on public.audiobooks;
create policy "Published audiobook catalogue is public" on public.audiobooks for select to anon, authenticated using (true);
drop policy if exists "Published audiobook chapters are public" on public.audiobook_chapters;
create policy "Published audiobook chapters are public" on public.audiobook_chapters for select to anon, authenticated using (true);
