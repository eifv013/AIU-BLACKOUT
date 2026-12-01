-- 20F-5E-4B 세션 A (Supabase SQL Editor에서 실행, 다른 연결과 겹치게 하기 위해 12초 동안 잠금 유지)
-- 마지막 ROLLBACK으로 모든 변경 제거
begin;
create temp table v_log(step int, pid int, t timestamptz, info jsonb) on commit drop;
select set_config('request.jwt.claim.sub','81308423-fc15-4417-be58-f4c2525b091e',true),
       set_config('request.jwt.claims','{"sub":"81308423-fc15-4417-be58-f4c2525b091e","role":"authenticated","aal":"aal1"}',true);
grant all on v_log to authenticated;
set local role authenticated;
insert into v_log values(1,pg_backend_pid(),clock_timestamp(),'{"session":"A","phase":"call_start"}');
insert into v_log select 2,pg_backend_pid(),clock_timestamp(), jsonb_build_object('session','A','result',(select jsonb_build_object('ok',r->'success','dup',r->'duplicate','v',r->'save_version') from (select public.aiu_research_action_v2('5e4b0001-0000-4000-8000-000000000001',63,'status',null,null,null) r) x)) ;
select pg_sleep(12);
insert into v_log values(3,pg_backend_pid(),clock_timestamp(),'{"session":"A","phase":"release"}');
select step,pid,to_char(t,'HH24:MI:SS.MS') t,info::text from v_log order by step;
rollback;
