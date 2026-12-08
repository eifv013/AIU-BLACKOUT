-- 2026-12-09 별 목표를 난이도(일반 0 / 위험 1 / Ω급 2)마다 따로: 목표표, 별 기록, 보상 영수증에 diff 추가
alter table public.aiu_stage_goal_table add column if not exists diff smallint not null default 0 check (diff between 0 and 2);
alter table public.aiu_stage_goal_table drop constraint if exists aiu_stage_goal_table_pkey;
alter table public.aiu_stage_goal_table add primary key (sector,diff,slot);
insert into public.aiu_stage_goal_table(sector,diff,slot,goal_key,need,op) values
(0,1,0,'elites',25,'min'),
(0,1,1,'combo',400,'min'),
(1,1,0,'combo',500,'min'),
(1,1,1,'missions',2,'min'),
(2,1,0,'bossTime',70,'max'),
(2,1,1,'elites',30,'min'),
(3,1,0,'elites',40,'min'),
(3,1,1,'missions',2,'min'),
(4,1,0,'fusion',2,'min'),
(4,1,1,'combo',600,'min'),
(5,1,0,'bossTime',50,'max'),
(5,1,1,'elites',40,'min'),
(6,1,0,'fogElites',20,'min'),
(6,1,1,'combo',600,'min'),
(7,1,0,'combo',1200,'min'),
(7,1,1,'missions',3,'min'),
(8,1,0,'envHits',2,'max'),
(8,1,1,'elites',50,'min'),
(9,1,0,'surgeKills',450,'min'),
(9,1,1,'missions',3,'min'),
(10,1,0,'envHits',2,'max'),
(10,1,1,'combo',900,'min'),
(11,1,0,'envHits',2,'max'),
(11,1,1,'elites',60,'min'),
(12,1,0,'runners',250,'min'),
(12,1,1,'missions',3,'min'),
(13,1,0,'revived',100,'min'),
(13,1,1,'combo',1000,'min'),
(14,1,0,'envHits',2,'max'),
(14,1,1,'elites',70,'min'),
(15,1,0,'envHits',2,'max'),
(15,1,1,'combo',1200,'min'),
(16,1,0,'envHits',2,'max'),
(16,1,1,'fusion',2,'min'),
(17,1,0,'envHits',2,'max'),
(17,1,1,'missions',4,'min'),
(18,1,0,'surgeKills',700,'min'),
(18,1,1,'elites',80,'min'),
(19,1,0,'envHits',3,'max'),
(19,1,1,'combo',1800,'min'),
(0,2,0,'perfect',2,'min'),
(0,2,1,'bossTime',90,'max'),
(1,2,0,'elites',45,'min'),
(1,2,1,'evo',2,'min'),
(2,2,0,'combo',900,'min'),
(2,2,1,'flee',1,'min'),
(3,2,0,'bossTime',55,'max'),
(3,2,1,'fusion',1,'min'),
(4,2,0,'flee',1,'min'),
(4,2,1,'perfect',3,'min'),
(5,2,0,'bossTime',40,'max'),
(5,2,1,'combo',900,'min'),
(6,2,0,'fogElites',30,'min'),
(6,2,1,'perfect',3,'min'),
(7,2,0,'combo',1600,'min'),
(7,2,1,'bossTime',60,'max'),
(8,2,0,'envHits',1,'max'),
(8,2,1,'perfect',3,'min'),
(9,2,0,'surgeKills',650,'min'),
(9,2,1,'fusion',2,'min'),
(10,2,0,'envHits',1,'max'),
(10,2,1,'perfect',4,'min'),
(11,2,0,'envHits',1,'max'),
(11,2,1,'bossTime',45,'max'),
(12,2,0,'runners',350,'min'),
(12,2,1,'combo',1600,'min'),
(13,2,0,'revived',150,'min'),
(13,2,1,'perfect',4,'min'),
(14,2,0,'envHits',1,'max'),
(14,2,1,'fusion',2,'min'),
(15,2,0,'envHits',1,'max'),
(15,2,1,'elites',90,'min'),
(16,2,0,'envHits',1,'max'),
(16,2,1,'perfect',4,'min'),
(17,2,0,'envHits',1,'max'),
(17,2,1,'bossTime',50,'max'),
(18,2,0,'surgeKills',1000,'min'),
(18,2,1,'perfect',4,'min'),
(19,2,0,'envHits',2,'max'),
(19,2,1,'perfect',5,'min')
on conflict (sector,diff,slot) do update set goal_key=excluded.goal_key,need=excluded.need,op=excluded.op;

alter table public.aiu_stage_stars add column if not exists diff smallint not null default 0 check (diff between 0 and 2);
alter table public.aiu_stage_stars drop constraint if exists aiu_stage_stars_pkey;
alter table public.aiu_stage_stars add primary key (user_id,sector,diff);
alter table public.aiu_stage_star_runs add column if not exists diff smallint not null default 0;
alter table public.aiu_stage_star_receipts add column if not exists diff smallint not null default 0 check (diff between 0 and 2);
alter table public.aiu_stage_star_receipts drop constraint if exists aiu_stage_star_receipts_user_id_sector_key;
alter table public.aiu_stage_star_receipts add constraint aiu_stage_star_receipts_user_sector_diff_key unique (user_id,sector,diff);

create or replace function public.aiu_record_stage_stars(p_run uuid, p_stats jsonb)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare u uuid:=auth.uid(); r public.aiu_run_audit%rowtype; secs numeric; kills numeric; bosses numeric; f text[]:='{}'; st boolean[]; g record; v numeric; k text; best boolean[]; prior public.aiu_stage_star_runs%rowtype; dv smallint;
  keys text[]:=array['missions','fails','combo','elites','evo','hp','fusion','flee','bossHits','envHits','bossTime','fogElites','surgeKills','runners','revived'];
begin
  if u is null then raise exception 'Authentication required'; end if;
  if p_run is null or jsonb_typeof(p_stats) is distinct from 'object' then raise exception 'Invalid stage star record'; end if;
  select * into prior from public.aiu_stage_star_runs where user_id=u and run_id=p_run;
  if found then select stars into best from public.aiu_stage_stars where user_id=u and sector=prior.sector and diff=prior.diff; return jsonb_build_object('success',true,'duplicate',true,'sector',prior.sector,'diff',prior.diff,'stars',to_jsonb(prior.stars),'best',to_jsonb(best),'flags',to_jsonb(prior.flags)); end if;
  select * into r from public.aiu_run_audit where user_id=u and run_id=p_run;
  if not found then raise exception 'Run not found'; end if;
  if r.operation<>'campaign' or r.status<>'reported' or not coalesce((r.report->>'win')::boolean,false) then raise exception 'Run not reported as campaign win'; end if;
  dv:=greatest(0,least(2,coalesce(r.difficulty,0)));
  secs:=coalesce((r.report->>'seconds')::numeric,0); kills:=coalesce((r.report->>'kills')::numeric,0); bosses:=coalesce((r.report->>'bosses')::numeric,0);
  foreach k in array keys loop
    if jsonb_typeof(p_stats->k) is distinct from 'number' or (p_stats->>k)::numeric<0 or (p_stats->>k)::numeric<>trunc((p_stats->>k)::numeric) then f:=array_append(f,'format_'||k); end if;
  end loop;
  if cardinality(f)=0 then
    if (p_stats->>'missions')::numeric+(p_stats->>'fails')::numeric>floor(secs/20)+1 then f:=array_append(f,'missions'); end if;
    if (p_stats->>'combo')::numeric>kills then f:=array_append(f,'combo'); end if;
    if (p_stats->>'elites')::numeric>kills then f:=array_append(f,'elites'); end if;
    if (p_stats->>'fogElites')::numeric>(p_stats->>'elites')::numeric then f:=array_append(f,'fogElites'); end if;
    if (p_stats->>'surgeKills')::numeric>kills or (p_stats->>'runners')::numeric>kills or (p_stats->>'revived')::numeric>kills then f:=array_append(f,'kills_split'); end if;
    if (p_stats->>'evo')::numeric>14 or (p_stats->>'fusion')::numeric>10 or (p_stats->>'flee')::numeric>1 or (p_stats->>'hp')::numeric>100 then f:=array_append(f,'range'); end if;
    if (p_stats->>'bossTime')::numeric>secs or (bosses>0 and (p_stats->>'bossTime')::numeric<3) then f:=array_append(f,'bossTime'); end if;
  end if;
  st:=array[true,false,false];
  if cardinality(f)=0 then
    for g in select * from public.aiu_stage_goal_table where sector=r.sector and diff=dv order by slot loop
      if g.goal_key='perfect' then v:=case when (p_stats->>'fails')::numeric=0 then (p_stats->>'missions')::numeric else 0 end; else v:=(p_stats->>g.goal_key)::numeric; end if;
      st[g.slot+2]:=case g.op when 'max' then v<=g.need else v>=g.need end;
    end loop;
  end if;
  insert into public.aiu_stage_star_runs(user_id,run_id,sector,diff,stats,stars,flags) values(u,p_run,r.sector,dv,p_stats,st,f);
  insert into public.aiu_stage_stars(user_id,sector,diff,stars) values(u,r.sector,dv,st)
    on conflict(user_id,sector,diff) do update set stars=array[public.aiu_stage_stars.stars[1] or excluded.stars[1],public.aiu_stage_stars.stars[2] or excluded.stars[2],public.aiu_stage_stars.stars[3] or excluded.stars[3]],updated_at=clock_timestamp()
    returning stars into best;
  return jsonb_build_object('success',true,'duplicate',false,'sector',r.sector,'diff',dv,'stars',to_jsonb(st),'best',to_jsonb(best),'flags',to_jsonb(f));
end $function$;

-- 보상: 난이도별 1회. 금액 = 지역 기본(100/200/300/400) × 난이도 보상 배수(1 / 1.5 / 2)
create or replace function public.aiu_claim_stage_star_v3(p_request uuid, p_expected_version bigint, p_sector integer, p_diff integer)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare u uuid:=auth.uid(); saved public.player_saves%rowtype; prior public.aiu_stage_star_receipts%rowtype; d jsonb; g jsonb; reward integer; v bigint; ck text;
begin
  if u is null then raise exception 'Authentication required'; end if;
  if p_request is null or p_expected_version is null or p_expected_version<0 or p_sector is null or p_sector not between 0 and 99 or p_diff is null or p_diff not between 0 and 2 then raise exception 'Invalid stage star request'; end if;
  perform public.aiu_require_combat_idle(u);
  select * into strict saved from public.player_saves where user_id=u for update;
  select * into prior from public.aiu_stage_star_receipts where user_id=u and request_id=p_request;
  if found then
    if prior.sector is distinct from p_sector or prior.diff is distinct from p_diff::smallint or prior.old_save_version is distinct from p_expected_version then raise exception 'Stage star request payload mismatch'; end if;
    return jsonb_build_object('success',true,'duplicate',true,'credits',0,'sector',p_sector,'diff',p_diff,'save_data',saved.save_data,'save_version',saved.save_version);
  end if;
  if exists(select 1 from public.aiu_stage_star_receipts where user_id=u and sector=p_sector and diff=p_diff) then
    return jsonb_build_object('success',true,'duplicate',true,'credits',0,'sector',p_sector,'diff',p_diff,'save_data',saved.save_data,'save_version',saved.save_version);
  end if;
  if saved.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  if not exists(select 1 from public.aiu_run_audit r where r.user_id=u and r.operation='campaign' and r.sector=p_sector and coalesce(r.difficulty,0)=p_diff and r.status='reported' and coalesce((r.report->>'win')::boolean,false)) then
    raise exception 'Stage clear not verified';
  end if;
  if not exists(select 1 from public.aiu_stage_stars s where s.user_id=u and s.sector=p_sector and s.diff=p_diff and s.stars[1] and s.stars[2] and s.stars[3]) then
    raise exception 'Stage stars not verified';
  end if;
  reward:=(100*(1+least(3,p_sector/5))*(array[1.0,1.5,2.0])[p_diff+1])::integer;
  ck:=case when p_diff=0 then p_sector::text else p_sector::text||'_'||p_diff::text end;
  d:=saved.save_data; g:=coalesce(d->'progression','{}'::jsonb);
  g:=jsonb_set(g,'{stageStarClaims}',coalesce(g->'stageStarClaims','{}'::jsonb)||jsonb_build_object(ck,true));
  d:=jsonb_set(d,'{progression}',g);
  d:=jsonb_set(d,'{profile,credits}',to_jsonb(coalesce((d->'profile'->>'credits')::bigint,0)+reward));
  update public.player_saves set save_data=d where user_id=u returning save_version into v;
  if v is distinct from saved.save_version+1 then raise exception 'Stage star save version mismatch'; end if;
  insert into public.aiu_stage_star_receipts(user_id,request_id,sector,diff,old_save_version,new_save_version,credits) values(u,p_request,p_sector,p_diff,saved.save_version,v,reward);
  return jsonb_build_object('success',true,'duplicate',false,'credits',reward,'sector',p_sector,'diff',p_diff,'save_data',d,'save_version',v);
end $function$;
revoke all on function public.aiu_claim_stage_star_v3(uuid,bigint,integer,integer) from public, anon;
grant execute on function public.aiu_claim_stage_star_v3(uuid,bigint,integer,integer) to authenticated;

-- 기존 기록을 난이도별로 다시 계산(각 run의 난이도와 새 목표표 기준). 의심 표시(flags) 있는 run은 별 1개 그대로
do $$
declare x record; g record; v numeric; st boolean[];
begin
  update public.aiu_stage_star_runs s set diff=greatest(0,least(2,coalesce(r.difficulty,0))) from public.aiu_run_audit r where r.user_id=s.user_id and r.run_id=s.run_id;
  for x in select * from public.aiu_stage_star_runs loop
    st:=array[true,false,false];
    if cardinality(x.flags)=0 then
      for g in select * from public.aiu_stage_goal_table where sector=x.sector and diff=x.diff order by slot loop
        if g.goal_key='perfect' then v:=case when (x.stats->>'fails')::numeric=0 then (x.stats->>'missions')::numeric else 0 end; else v:=(x.stats->>g.goal_key)::numeric; end if;
        st[g.slot+2]:=case g.op when 'max' then v<=g.need else v>=g.need end;
      end loop;
    end if;
    update public.aiu_stage_star_runs set stars=st where user_id=x.user_id and run_id=x.run_id;
  end loop;
  delete from public.aiu_stage_stars;
  insert into public.aiu_stage_stars(user_id,sector,diff,stars)
    select user_id,sector,diff,array[bool_or(stars[1]),bool_or(stars[2]),bool_or(stars[3])] from public.aiu_stage_star_runs group by user_id,sector,diff;
end $$;
