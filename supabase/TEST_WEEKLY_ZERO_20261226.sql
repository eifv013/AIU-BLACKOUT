-- 2026-12-26 주간 임무: 제로 섹터 4종 + 모두 완료 (TEST). 진행은 제로 섹터 기록(aiu_zero_runs)에서 바로 셈. 멱등
insert into public.aiu_mission_table(category,reward_id,goal,credits,cores,alloy,prisms,ord) values
 ('weekly','z_deep',7,5000,0,0,0,11),('weekly','z_hold',12,0,10,0,0,12),('weekly','z_raid',5,0,0,8,0,13),('weekly','z_nem',5,5000,0,0,0,14),('weekly','z_all',4,0,0,0,10,19)
 on conflict(category,reward_id) do update set goal=excluded.goal,credits=excluded.credits,cores=excluded.cores,alloy=excluded.alloy,prisms=excluded.prisms,ord=excluded.ord;
create or replace function public.aiu_zero_week_counts(p_user uuid) returns jsonb language sql stable security definer set search_path to '' as $f$
 select jsonb_build_object('z_deep',count(*) filter(where kind='deep' and payload->>'w' in('win','out')),'z_hold',count(*) filter(where kind='hold' and payload->>'w'='win'),'z_raid',count(*) filter(where kind='raid' and payload->>'w'='win'),'z_nem',count(*) filter(where payload#>>'{nem,r}'='win'))
 from public.aiu_zero_runs where user_id=p_user and counted and done_at is not null and day>=date_trunc('week',now() at time zone 'Asia/Seoul')::date $f$;
create or replace function public.aiu_zero_week() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin if auth.uid() is null then raise exception 'Authentication required'; end if;
 return jsonb_build_object('success',true,'week',public.aiu_zero_week_counts(auth.uid()),'period',(date_trunc('week',now() at time zone 'Asia/Seoul')::date)::text); end $f$;
revoke all on function public.aiu_zero_week_counts(uuid),public.aiu_zero_week() from public,anon,authenticated;
grant execute on function public.aiu_zero_week() to authenticated;
do $g$ declare s text; a text; b text; begin
 s:=pg_get_functiondef('public.aiu_claim_mission(text,text,text,bigint)'::regprocedure);
 if strpos(s,'z\_%')=0 then
  a:=$x$else raise exception 'Mission period not synchronized'; end if;$x$; if strpos(s,a)=0 then raise exception 'pattern 1'; end if;
  /* 이번 주에 전투 없이 제로 섹터만 한 경우 주간 칸을 새로 엶 */
  s:=replace(s,a,$x$elsif p_category='weekly' and p_reward like 'z\_%' then state:=jsonb_build_object('id',k,'kills',0,'seconds',0,'bosses',0,'evolutions',0,'clears',0,'claims','{}'::jsonb); else raise exception 'Mission period not synchronized'; end if;$x$);
  a:=$x$t.reward_id<>'all' and claims$x$; if strpos(s,a)=0 then raise exception 'pattern 2'; end if;
  s:=replace(s,a,$x$t.reward_id<>'all' and t.reward_id not like 'z\_%' and claims$x$);
  a:=$x$elsif coalesce((state->>p_reward)::numeric,0)<m.goal$x$; if strpos(s,a)=0 then raise exception 'pattern 3'; end if;
  s:=replace(s,a,$x$elsif p_reward='z_all' then
      if (select count(*) from public.aiu_mission_table t where t.category=p_category and t.reward_id like 'z\_%' and t.reward_id<>'z_all' and claims->t.reward_id='true'::jsonb)<m.goal then raise exception 'Goal not met'; end if;
    elsif p_reward like 'z\_%' then
      if coalesce((public.aiu_zero_week_counts(u)->>p_reward)::numeric,0)<m.goal then raise exception 'Goal not met'; end if;
    elsif coalesce((state->>p_reward)::numeric,0)<m.goal$x$);
  execute s;
 end if; end $g$;
notify pgrst,'reload schema';
