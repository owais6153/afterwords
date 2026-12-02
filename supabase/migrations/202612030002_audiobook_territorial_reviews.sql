begin;

create table public.audiobook_territorial_reviews (
  audiobook_id uuid not null references public.audiobooks(id) on delete cascade,
  territory text not null check (territory ~ '^[A-Z]{2}$'),
  asset text not null check (asset in ('text_edition', 'recording', 'cover')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'restricted')),
  evidence_url text check (evidence_url is null or evidence_url ~ '^https://'),
  source_version text,
  evidence_notes text,
  reviewed_at timestamptz,
  expires_at timestamptz,
  streaming_allowed boolean not null default false,
  commercial_use_allowed boolean not null default false,
  display_allowed boolean not null default false,
  download_allowed boolean not null default false,
  primary key (audiobook_id, territory, asset),
  check (status <> 'approved' or (
    evidence_url is not null and nullif(trim(source_version), '') is not null
    and nullif(trim(evidence_notes), '') is not null and reviewed_at is not null
  )),
  check (expires_at is null or (reviewed_at is not null and expires_at > reviewed_at))
);

alter table public.audiobook_territorial_reviews enable row level security;
revoke all on table public.audiobook_territorial_reviews from public, anon, authenticated;
grant select, insert, update, delete on public.audiobook_territorial_reviews to service_role;

commit;
