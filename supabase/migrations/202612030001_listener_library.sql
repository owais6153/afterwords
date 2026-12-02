begin;

create table public.listener_saved_audiobooks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  audiobook_id uuid not null references public.audiobooks(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, audiobook_id)
);

create index listener_saved_audiobooks_recent
  on public.listener_saved_audiobooks (user_id, saved_at desc, audiobook_id);

alter table public.listener_saved_audiobooks enable row level security;
revoke all on table public.listener_saved_audiobooks from public, anon, authenticated;
grant select, insert, delete on public.listener_saved_audiobooks to authenticated;

create policy "Read own saved audiobooks" on public.listener_saved_audiobooks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Save own audiobooks" on public.listener_saved_audiobooks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Remove own saved audiobooks" on public.listener_saved_audiobooks
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
