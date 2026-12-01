-- 20F-5E-2 로컬 검증용 Supabase 흉내 스텁 (PostgreSQL 16). 실서버에서는 실행하지 말 것.
create role anon nologin; create role authenticated nologin;
create schema auth; grant usage on schema auth, public to anon, authenticated;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant execute on function auth.uid() to anon, authenticated;
create table public.player_saves(user_id uuid primary key references auth.users, save_data jsonb not null, save_version bigint not null default 1, game_version text, updated_at timestamptz default now());
create function public.bump() returns trigger language plpgsql as $$ begin new.save_version:=old.save_version+1; return new; end $$;
create trigger bump before update on public.player_saves for each row execute function public.bump();
create function public.aiu_require_combat_idle(p_user uuid) returns void language plpgsql security definer set search_path='' as $$ begin perform pg_advisory_xact_lock(hashtextextended(p_user::text,401)); end $$;
CREATE OR REPLACE FUNCTION public.aiu_research_action(expected_version bigint, action text DEFAULT 'status'::text, research_id text DEFAULT NULL::text, target_slot integer DEFAULT NULL::integer, boost_rate integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; v bigint;
begin if u is null then raise exception 'Authentication required'; end if;
 perform public.aiu_require_combat_idle(u);
 select * into strict s from public.player_saves where user_id=u for update;
 if s.save_version is distinct from expected_version then raise exception 'Save version conflict'; end if;
 d:=s.save_data||'{"researchServer":1}';
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v); end $function$
;
CREATE OR REPLACE FUNCTION public.aiu_development_action(p_version bigint, p_action text, p_kind text, p_agent text DEFAULT ''::text, p_id text DEFAULT ''::text, p_method text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; v bigint; sc int;
begin if u is null then raise exception 'Authentication required'; end if;
 perform public.aiu_require_combat_idle(u);
 if p_action not in ('start','claim','unlock','accelerate') then raise exception 'Invalid action'; end if;
 select * into strict s from public.player_saves where user_id=u for update;
 if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
 d:=s.save_data; sc:=coalesce((d#>>'{progression,development,slots,hq}')::int,1);
 d:=jsonb_set(d,'{progression,development,slots,hq}',to_jsonb(sc+1));
 d:=jsonb_set(d,'{profile,credits}',to_jsonb((d#>>'{profile,credits}')::int-10000));
 d:=jsonb_set(d,'{progression,residualCore}',to_jsonb((d#>>'{progression,residualCore}')::int-20));
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v); end $function$
;
CREATE OR REPLACE FUNCTION public.aiu_get_account_role(uuid)
 RETURNS text
 LANGUAGE sql
AS $function$ select 'tester' $function$
;
grant execute on function public.aiu_research_action(bigint,text,text,integer,integer), public.aiu_development_action(bigint,text,text,text,text,text) to authenticated;
insert into auth.users values('81308423-fc15-4417-be58-f4c2525b091e'),('00000000-0000-0000-0000-000000000002');
insert into public.player_saves(user_id,save_data,save_version) values('81308423-fc15-4417-be58-f4c2525b091e','{"profile":{"credits":5},"progression":{"residualCore":3}}',63),('00000000-0000-0000-0000-000000000002','{"profile":{"credits":5000}}',5);
