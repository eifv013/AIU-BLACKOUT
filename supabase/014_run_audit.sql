-- v4.0.0: audit-only run sessions. No reward issuance, no leaderboard eligibility.
-- Existing saves and balances are untouched. Client reports are NOT proof of gameplay.
begin;
create table if not exists public.aiu_run_audit (
 run_id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 agent text not null,
 operation text not null check(operation in ('campaign','endless','rush','emergency','classified','exploration')),
 sector integer not null check(sector between 0 and 19),
 difficulty integer not null check(difficulty between 0 and 2),
 started_at timestamptz not null default clock_timestamp(),
 finished_at timestamptz,
 status text not null default 'open' check(status in ('open','abandoned','reported','flagged')),
 report jsonb,
 flags text[] not null default '{}',
 unique(user_id,request_id)
);
create unique index if not exists aiu_run_audit_one_open on public.aiu_run_audit(user_id) where status='open';
create index if not exists aiu_run_audit_user_time on public.aiu_run_audit(user_id,started_at desc);
alter table public.aiu_run_audit enable row level security;
revoke all on public.aiu_run_audit from public,anon,authenticated;
create or replace function public.aiu_run_begin(p_request uuid,p_agent text,p_operation text,p_sector integer,p_difficulty integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb; r public.aiu_run_audit%rowtype;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_request is null or p_agent is null or length(p_agent)>40 or p_operation is null or p_operation not in ('campaign','endless','rush','emergency','classified','exploration') or p_sector is null or p_sector not between 0 and 19 or p_difficulty is null or p_difficulty not between 0 and 2 then raise exception 'Invalid operation'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,401));
 select save_data into strict s from public.player_saves where user_id=u;
 select * into r from public.aiu_run_audit where user_id=u and request_id=p_request;
 if found then return jsonb_build_object('run_id',r.run_id,'status',r.status); end if;
 if not coalesce(s->'progression'->'owned' ? p_agent,false) or p_sector>coalesce((s->'progression'->>'sectorUnlocked')::integer,0) or (p_operation<>'campaign' and coalesce((s->'progression'->>'sectorUnlocked')::integer,0)<2) then raise exception 'Operation unavailable'; end if;
 if (select count(*) from public.aiu_run_audit where user_id=u and started_at>clock_timestamp()-interval '1 minute')>=12 then raise exception 'Too many requests'; end if;
 update public.aiu_run_audit set status='abandoned',finished_at=clock_timestamp() where user_id=u and status='open';
 insert into public.aiu_run_audit(user_id,request_id,agent,operation,sector,difficulty) values(u,p_request,p_agent,p_operation,p_sector,p_difficulty) returning * into r;
 return jsonb_build_object('run_id',r.run_id,'status',r.status);
end $$;
create or replace function public.aiu_run_report(p_run uuid,p_seconds integer,p_kills integer,p_bosses integer,p_win boolean,p_level integer,p_credits integer,p_cores integer,p_alloy integer,p_data integer,p_residual integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r public.aiu_run_audit%rowtype; f text[]:='{}'; elapsed numeric; duration integer; boss_cap integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 select * into strict r from public.aiu_run_audit where user_id=u and run_id=p_run for update;
 if r.status<>'open' then return jsonb_build_object('status',r.status,'flags',r.flags,'duplicate',true,'rank_eligible',false); end if;
 if p_seconds is null or p_kills is null or p_bosses is null or p_win is null or p_level is null or p_credits is null or p_cores is null or p_alloy is null or p_data is null or p_residual is null then raise exception 'Incomplete report'; end if;
 elapsed:=extract(epoch from clock_timestamp()-r.started_at);
 duration:=case r.operation when 'rush' then 300 when 'emergency' then 300 when 'classified' then 600 when 'exploration' then 600 when 'endless' then 0 else (array[600,900,1200,720,900,900,900,720,900,1200,900,900,720,900,1200,900,900,1200,1200,1200])[r.sector+1] end;
 boss_cap:=case r.operation when 'rush' then 5 when 'endless' then greatest(0,p_seconds/300+1) else 3 end;
 if p_seconds<0 or p_seconds>elapsed+10 or elapsed>604800 then f:=array_append(f,'elapsed'); end if;
 if p_kills<0 or p_kills::bigint>100+greatest(0,p_seconds)::bigint*100 then f:=array_append(f,'kills'); end if;
 if p_bosses<0 or p_bosses>boss_cap or p_bosses>p_kills then f:=array_append(f,'bosses'); end if;
 if p_win and (r.operation='endless' or p_seconds+2<duration or p_bosses<boss_cap) then f:=array_append(f,'completion'); end if;
 if p_level<1 or p_level::bigint>100+greatest(0,p_kills)::bigint*10 then f:=array_append(f,'level'); end if;
 if least(p_credits,p_cores,p_alloy,p_data,p_residual)<0 then f:=array_append(f,'negative_reward'); end if;
 update public.aiu_run_audit set finished_at=clock_timestamp(),status=case when cardinality(f)=0 then 'reported' else 'flagged' end,flags=f,report=jsonb_build_object('seconds',p_seconds,'kills',p_kills,'bosses',p_bosses,'win',p_win,'level',p_level,'credits',p_credits,'cores',p_cores,'alloy',p_alloy,'data',p_data,'residual',p_residual) where run_id=r.run_id returning * into r;
 return jsonb_build_object('status',r.status,'flags',r.flags,'duplicate',false,'rank_eligible',false);
end $$;
create or replace function public.aiu_run_audit_status()
returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('reported',count(*) filter(where status='reported'),'flagged',count(*) filter(where status='flagged'),'abandoned',count(*) filter(where status='abandoned'),'rank_eligible',false) from public.aiu_run_audit where user_id=auth.uid()
$$;
revoke all on function public.aiu_run_begin(uuid,text,text,integer,integer),public.aiu_run_report(uuid,integer,integer,integer,boolean,integer,integer,integer,integer,integer,integer),public.aiu_run_audit_status() from public,anon,authenticated;
grant execute on function public.aiu_run_begin(uuid,text,text,integer,integer),public.aiu_run_report(uuid,integer,integer,integer,boolean,integer,integer,integer,integer,integer,integer),public.aiu_run_audit_status() to authenticated;
commit;
select to_regprocedure('public.aiu_run_begin(uuid,text,text,integer,integer)') is not null as begin_created,
to_regprocedure('public.aiu_run_report(uuid,integer,integer,integer,boolean,integer,integer,integer,integer,integer,integer)') is not null as report_created,
not has_table_privilege('authenticated','public.aiu_run_audit','INSERT') as direct_insert_blocked;
