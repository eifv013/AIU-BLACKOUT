-- v3.7: stable public personnel ID, unique nickname, owner-only identity RPC.
-- Execute once in Supabase SQL Editor as project administrator.
begin;
create sequence if not exists public.aiu_personnel_id_seq minvalue 1 maxvalue 9999999999 no cycle;
create table if not exists public.aiu_personnel_identity (
 user_id uuid primary key references auth.users(id) on delete cascade,
 personnel_id text not null unique default lpad(nextval('public.aiu_personnel_id_seq'::regclass)::text,10,'0') check(personnel_id ~ '^[0-9]{10}$'),
 nickname text check(nickname is null or (char_length(nickname) between 2 and 12 and nickname ~ '^[가-힣A-Za-z0-9_]+$')),
 nickname_changes integer not null default 0 check(nickname_changes>=0),
 representative text not null default 'nightfall',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index if not exists aiu_personnel_nickname_unique on public.aiu_personnel_identity(lower(nickname)) where nickname is not null;
alter table public.aiu_personnel_identity enable row level security;
revoke all on public.aiu_personnel_identity from public,anon,authenticated;
revoke all on sequence public.aiu_personnel_id_seq from public,anon,authenticated;
insert into public.aiu_personnel_identity(user_id) select id from auth.users order by created_at,id on conflict(user_id) do nothing;
create or replace function public.aiu_personnel_action(action text default 'status',new_nickname text default null,new_representative text default null,expected_version bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); ident public.aiu_personnel_identity%rowtype; saved public.player_saves%rowtype; n text; d jsonb; balance integer; version_after bigint; changed boolean:=false;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if action not in ('status','nickname','representative') then raise exception 'Invalid action'; end if;
 -- Lock canonical save before identity, consistently for every action.
 select * into strict saved from public.player_saves where user_id=u for update;
 if action<>'status' and saved.save_version is distinct from expected_version then raise exception 'Save version conflict'; end if;
 insert into public.aiu_personnel_identity(user_id) values(u) on conflict(user_id) do nothing;
 select * into strict ident from public.aiu_personnel_identity where user_id=u for update;
 d:=saved.save_data;version_after:=saved.save_version;
 if action='nickname' then
   n:=btrim(coalesce(new_nickname,''));
   if char_length(n) not between 2 and 12 or n !~ '^[가-힣A-Za-z0-9_]+$' or lower(n) ~ '^(admin|moderator|gm|관리자|운영자|운영진|시스템|공식)' then raise exception 'Invalid or reserved nickname'; end if;
   if ident.nickname is distinct from n then
     if ident.nickname is not null then
       balance:=coalesce((d->'progression'->>'prisms')::integer,0);
       if balance<20 then raise exception 'Insufficient prisms'; end if;
       d:=jsonb_set(d,'{progression,prisms}',to_jsonb(balance-20));
       changed:=true;
     end if;
     update public.aiu_personnel_identity set nickname=n,nickname_changes=nickname_changes+case when ident.nickname is null then 0 else 1 end,updated_at=now() where user_id=u returning * into ident;
   end if;
 elsif action='representative' then
   if new_representative is null or new_representative not in ('vesper','nightfall','blaze','longshot','rampart','halo','scanner','breaker','echo','inferno','frost','anchor','thunder','vortex','requiem','ironside','blackbox','ghost','judge','aegis','oracle','eclipse','reaper','bolt','phantom','titan','exorcist') or not coalesce(d->'progression'->'owned' ? new_representative,false) then raise exception 'Agent not owned'; end if;
   update public.aiu_personnel_identity set representative=new_representative,updated_at=now() where user_id=u returning * into ident;
 end if;
 if changed then
   update public.player_saves set save_data=d where user_id=u returning save_version into version_after;
 end if;
 return jsonb_build_object('personnel_id',ident.personnel_id,'nickname',ident.nickname,'representative',ident.representative,'nickname_changes',ident.nickname_changes,'save_version',version_after,'save_data',d);
end $$;
revoke all on function public.aiu_personnel_action(text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.aiu_personnel_action(text,text,text,bigint) to authenticated;
commit;
select to_regprocedure('public.aiu_personnel_action(text,text,text,bigint)') is not null as rpc_created,
has_function_privilege('authenticated','public.aiu_personnel_action(text,text,text,bigint)','EXECUTE') as authenticated_access,
not has_function_privilege('anon','public.aiu_personnel_action(text,text,text,bigint)','EXECUTE') as anonymous_blocked;
