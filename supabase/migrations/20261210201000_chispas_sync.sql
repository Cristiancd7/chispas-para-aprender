-- Private, append-only and idempotent account activity log. No profile fields.
begin;
create table if not exists public.chispas_sync_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  seq bigint generated always as identity,
  payload jsonb not null,
  primary key (user_id,event_id),
  check (
    jsonb_typeof(payload) = 'object'
    and payload ? 'kind'
    and coalesce(payload->>'kind','') in ('progress','draft')
    and pg_column_size(payload) <= 131072
  )
);
create index if not exists chispas_sync_events_owner_seq on public.chispas_sync_events(user_id, seq);
alter table public.chispas_sync_events enable row level security;
revoke all on table public.chispas_sync_events from public, anon, authenticated;
grant select on table public.chispas_sync_events to authenticated;
grant insert (user_id,event_id,payload) on table public.chispas_sync_events to authenticated;
drop policy if exists chispas_sync_own_read on public.chispas_sync_events;
create policy chispas_sync_own_read on public.chispas_sync_events
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists chispas_sync_own_insert on public.chispas_sync_events;
create policy chispas_sync_own_insert on public.chispas_sync_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
commit;
