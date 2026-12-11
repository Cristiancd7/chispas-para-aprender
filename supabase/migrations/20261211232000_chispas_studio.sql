-- Chispas Studio: private teacher work and a server-enforced creation allowance.
-- No payment provider is configured; only a trusted administrator can grant Pro.
begin;

create schema if not exists chispas_studio_private;
revoke all on schema chispas_studio_private from public, anon, authenticated;

create table if not exists chispas_studio_private.usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  free_used smallint not null default 0 check (free_used between 0 and 3)
);
create table if not exists chispas_studio_private.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  valid_until timestamptz not null
);
create table if not exists chispas_studio_private.activities (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id,id)
);
create index if not exists chispas_studio_activities_recent
  on chispas_studio_private.activities(user_id,updated_at desc,id);
alter table chispas_studio_private.usage enable row level security;
alter table chispas_studio_private.entitlements enable row level security;
alter table chispas_studio_private.activities enable row level security;
revoke all on all tables in schema chispas_studio_private from public, anon, authenticated;
grant usage on schema chispas_studio_private to service_role;
grant select, insert, update, delete on chispas_studio_private.entitlements to service_role;

create or replace function public.chispas_workshop_quota()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  used integer;
  is_pro boolean;
begin
  if uid is null then raise exception using message='workshop_sign_in_required',errcode='42501'; end if;
  select u.free_used into used from chispas_studio_private.usage u where u.user_id=uid;
  used := coalesce(used,0);
  select exists(select 1 from chispas_studio_private.entitlements where user_id=uid and valid_until>now())
    into is_pro;
  return jsonb_build_object('plan',case when is_pro then 'pro' else 'free' end,
    'free_limit',3,'free_used',used,'remaining',case when is_pro then null else 3-used end);
end $$;

create or replace function public.chispas_studio_list(p_limit integer default 60, p_offset integer default 0)
returns table(id uuid,title text,template text,created_at timestamptz,updated_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception using message='workshop_sign_in_required',errcode='42501'; end if;
  return query select a.id,a.payload->>'title',a.payload->>'template',a.created_at,a.updated_at
    from chispas_studio_private.activities a where a.user_id=uid
    order by a.updated_at desc,a.id
    limit least(100,greatest(1,coalesce(p_limit,60))) offset greatest(0,coalesce(p_offset,0));
end $$;

create or replace function public.chispas_studio_get(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
  if uid is null then raise exception using message='workshop_sign_in_required',errcode='42501'; end if;
  select a.payload into result from chispas_studio_private.activities a where a.user_id=uid and a.id=p_id;
  return result;
end $$;

create or replace function public.chispas_studio_save(p_id uuid,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); is_pro boolean;
begin
  if uid is null then raise exception using message='workshop_sign_in_required',errcode='42501'; end if;
  if p_id is null or jsonb_typeof(p_payload) is distinct from 'object'
    or jsonb_typeof(p_payload->'title') is distinct from 'string'
    or length(trim(p_payload->>'title')) not between 1 and 160
    or jsonb_typeof(p_payload->'template') is distinct from 'string'
    or length(trim(p_payload->>'template')) not between 1 and 100
    or octet_length(p_payload::text)>768000 then
    raise exception using message='workshop_invalid_draft',errcode='22023';
  end if;

  -- Lock the free counter per owner before checking for an existing ID. Multiple
  -- devices cannot overrun the quota; repeating a save with the same ID is free.
  insert into chispas_studio_private.usage(user_id) values(uid) on conflict(user_id) do nothing;
  perform 1 from chispas_studio_private.usage u where u.user_id=uid for update;
  update chispas_studio_private.activities a
    set payload=p_payload,updated_at=now()
    where a.user_id=uid and a.id=p_id and a.payload is distinct from p_payload;
  if not found and not exists(select 1 from chispas_studio_private.activities a where a.user_id=uid and a.id=p_id) then
    select exists(select 1 from chispas_studio_private.entitlements where user_id=uid and valid_until>now())
      into is_pro;
    if not is_pro then
      update chispas_studio_private.usage set free_used=free_used+1 where user_id=uid and free_used<3;
      if not found then raise exception using message='workshop_quota_reached',errcode='P0001'; end if;
    end if;
    insert into chispas_studio_private.activities(user_id,id,payload) values(uid,p_id,p_payload);
  end if;
  return public.chispas_workshop_quota();
end $$;

revoke all on function public.chispas_workshop_quota() from public, anon, authenticated;
revoke all on function public.chispas_studio_list(integer,integer) from public, anon, authenticated;
revoke all on function public.chispas_studio_get(uuid) from public, anon, authenticated;
revoke all on function public.chispas_studio_save(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.chispas_workshop_quota() to authenticated;
grant execute on function public.chispas_studio_list(integer,integer) to authenticated;
grant execute on function public.chispas_studio_get(uuid) to authenticated;
grant execute on function public.chispas_studio_save(uuid,jsonb) to authenticated;
commit;

-- The backend with the service role grants or revokes Pro only after verified
-- payment, using the admin database connection. Never expose a service key.
-- Example with bound parameters (admin only):
-- insert into chispas_studio_private.entitlements(user_id,valid_until) values($1,$2)
-- on conflict(user_id) do update set valid_until=excluded.valid_until;
