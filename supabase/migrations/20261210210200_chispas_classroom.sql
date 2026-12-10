begin;
create schema if not exists chispas_classroom;
revoke all on schema chispas_classroom from public, anon, authenticated;
create table if not exists chispas_classroom.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  owner uuid not null references auth.users(id) on delete cascade,
  activity text not null,
  title text not null,
  questions jsonb not null,
  phase text not null default 'lobby' check (phase in ('lobby','playing','review','done')),
  turn int not null default 0 check (turn >= 0),
  expires timestamptz not null default (now() + interval '8 hours')
);
create index if not exists class_room_expiry on chispas_classroom.rooms(expires);
create index if not exists class_room_owner on chispas_classroom.rooms(owner);
create table if not exists chispas_classroom.players (
  room_id uuid not null references chispas_classroom.rooms(id) on delete cascade,
  token uuid not null,
  number int not null,
  seen_at timestamptz not null default now(),
  primary key(room_id,token),
  unique(room_id,number)
);
create table if not exists chispas_classroom.responses (
  room_id uuid not null,
  token uuid not null,
  turn int not null,
  choice int not null,
  correct boolean not null,
  primary key(room_id,token,turn),
  foreign key(room_id,token) references chispas_classroom.players(room_id,token) on delete cascade
);
alter table chispas_classroom.rooms enable row level security;
alter table chispas_classroom.players enable row level security;
alter table chispas_classroom.responses enable row level security;
revoke all on all tables in schema chispas_classroom from public, anon, authenticated;

create or replace function public.chispas_classroom_v1(
  operation text, room_code text default null, player_token uuid default null, payload jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r chispas_classroom.rooms%rowtype;
  p chispas_classroom.players%rowtype;
  q jsonb;
  qs jsonb;
  usr uuid:=auth.uid();
  hosting boolean;
  expected_turn int;
  selected int;
  room_total int;
  next_number int;
  has_response boolean:=false;
  my_score int:=0;
  list jsonb:='[]'::jsonb;
  tally jsonb:='[]'::jsonb;
  tag text;
begin
  if operation='create' then
    if usr is null then return jsonb_build_object('error','sign_in'); end if;
    if payload is null or octet_length(payload::text)>24000 then return jsonb_build_object('error','invalid'); end if;
    tag:=payload->>'activity'; qs:=payload->'questions';
    if coalesce(tag,'') !~ '^ca-[a-z0-9-]{2,50}$' or length(coalesce(payload->>'title','')) not between 1 and 100 or jsonb_typeof(qs) is distinct from 'array' then
      return jsonb_build_object('error','invalid');
    end if;
    if jsonb_array_length(qs) not between 1 and 20 then return jsonb_build_object('error','invalid'); end if;
    for q in select value from jsonb_array_elements(qs) loop
      if length(coalesce(q->>'prompt','')) not between 1 and 400 or length(coalesce(q->>'hint',''))>600 or
         jsonb_typeof(q->'options') is distinct from 'array' or coalesce(q->>'answer','') !~ '^[0-5]$' then
        return jsonb_build_object('error','invalid');
      end if;
      if jsonb_array_length(q->'options') not between 2 and 6 or (q->>'answer')::int>=jsonb_array_length(q->'options') or
         exists(select 1 from jsonb_array_elements(q->'options') as choice where jsonb_typeof(choice) <> 'string' or length(choice#>>'{}') not between 1 and 250) then
        return jsonb_build_object('error','invalid');
      end if;
    end loop;
    perform pg_advisory_xact_lock(hashtext(usr::text));
    delete from chispas_classroom.rooms where expires<now();
    if (select count(*) from chispas_classroom.rooms where owner=usr)>=8 then return jsonb_build_object('error','room_limit'); end if;
    loop
      tag:=upper(left(replace(gen_random_uuid()::text,'-',''),8));
      insert into chispas_classroom.rooms(code,owner,activity,title,questions)
      values(tag,usr,payload->>'activity',payload->>'title',qs) on conflict(code) do nothing returning * into r;
      exit when found;
    end loop;
    return jsonb_build_object('code',r.code);
  end if;
  if operation is null or operation not in ('host','move','delete','join','player','answer') or length(coalesce(room_code,''))<>8
      or room_code !~ '^[0-9A-Fa-f]{8}$' then return jsonb_build_object('error','not_found'); end if;
  if operation in ('move','delete','join','answer') then
    select * into r from chispas_classroom.rooms where code=upper(room_code) and expires>now() for update;
  else
    select * into r from chispas_classroom.rooms where code=upper(room_code) and expires>now();
  end if;
  if r.id is null then return jsonb_build_object('error','not_found'); end if;
  hosting:=operation in ('host','move','delete');
  if hosting and (usr is null or r.owner<>usr) then return jsonb_build_object('error','not_found'); end if;
  if operation='delete' then
    delete from chispas_classroom.rooms where id=r.id;
    return jsonb_build_object('deleted',true);
  end if;
  room_total:=jsonb_array_length(r.questions);
  if operation='move' then
    if payload->>'phase' is distinct from r.phase or payload->>'turn' is distinct from r.turn::text then
      return jsonb_build_object('error','round_changed');
    end if;
    if payload->>'step'='advance' then
      if r.phase='lobby' then
        if not exists(select 1 from chispas_classroom.players where room_id=r.id) then return jsonb_build_object('error','no_players'); end if;
        r.phase:='playing';
      elsif r.phase='playing' then r.phase:='review';
      elsif r.phase='review' then
        if r.turn+1<room_total then r.turn:=r.turn+1; r.phase:='playing'; else r.phase:='done'; end if;
      else return jsonb_build_object('error','round_changed'); end if;
    elsif payload->>'step'='finish' then r.phase:='done';
    else return jsonb_build_object('error','invalid'); end if;
    update chispas_classroom.rooms set phase=r.phase, turn=r.turn where id=r.id;
  end if;
  if not hosting then
    if player_token is null then return jsonb_build_object('error','not_joined'); end if;
    select * into p from chispas_classroom.players where room_id=r.id and token=player_token;
    if p.token is null then
      if operation<>'join' then return jsonb_build_object('error','not_joined'); end if;
      if r.phase<>'lobby' then return jsonb_build_object('error','started'); end if;
      select count(*)+1 into next_number from chispas_classroom.players where room_id=r.id;
      if next_number>60 then return jsonb_build_object('error','full'); end if;
      insert into chispas_classroom.players(room_id,token,number) values (r.id,player_token,next_number) returning * into p;
    elsif p.seen_at < now()-interval '8 seconds' then
      update chispas_classroom.players set seen_at=now() where room_id=r.id and token=p.token;
    end if;
    if operation='answer' then
      if r.phase<>'playing' or coalesce(payload->>'turn','') !~ '^[0-9]{1,2}$' or coalesce(payload->>'choice','') !~ '^[0-5]$' then
        return jsonb_build_object('error','round_changed');
      end if;
      expected_turn:=(payload->>'turn')::int; selected:=(payload->>'choice')::int;
      q:=r.questions->r.turn;
      if expected_turn<>r.turn or selected>=jsonb_array_length(q->'options') then return jsonb_build_object('error','round_changed'); end if;
      insert into chispas_classroom.responses(room_id,token,turn,choice,correct)
      values(r.id,p.token,r.turn,selected,selected=(q->>'answer')::int) on conflict do nothing;
    end if;
    select exists(select 1 from chispas_classroom.responses where room_id=r.id and token=p.token and turn=r.turn),
       (select count(*) from chispas_classroom.responses where room_id=r.id and token=p.token and correct and (turn<r.turn or r.phase in ('review','done')))
       into has_response,my_score;
  else
    select coalesce(jsonb_agg(jsonb_build_object(
        'number',player.number,'online',player.seen_at>=now()-interval '24 seconds',
        'answered',exists(select 1 from chispas_classroom.responses where room_id=r.id and token=player.token and turn=r.turn),
        'total',(select count(*) from chispas_classroom.responses where room_id=r.id and token=player.token),
        'correct',(select count(*) from chispas_classroom.responses where room_id=r.id and token=player.token and correct and (turn<r.turn or r.phase in ('review','done')))
      ) order by player.number),'[]'::jsonb) into list from chispas_classroom.players player where player.room_id=r.id;
    if r.phase in ('review','done') then
      select coalesce(jsonb_agg(jsonb_build_object('turn',stat.i+1,'answers',stat.n,'correct',stat.ok) order by stat.i),'[]'::jsonb)
      into tally from (select rr.i,count(ans.turn) as n,count(ans.turn) filter(where ans.correct) as ok
        from generate_series(0,r.turn) rr(i) left join chispas_classroom.responses ans on ans.room_id=r.id and ans.turn=rr.i group by rr.i) stat;
    end if;
  end if;
  if r.phase in ('playing','review') then
    q:=r.questions->r.turn;
    if r.phase='playing' then q:=q-'answer'; end if;
  else q:=null; end if;
  return jsonb_build_object('code',r.code,'activity',r.activity,'title',r.title,'phase',r.phase,'turn',r.turn,
    'total',room_total,'question',q,'number',p.number,'answered',has_response,'score',my_score,
    'players',case when hosting then list else null end,'tally',case when hosting then tally else null end);
end
$$;
revoke execute on function public.chispas_classroom_v1(text,text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.chispas_classroom_v1(text,text,uuid,jsonb) to anon, authenticated;
commit;
