begin;
create temp table v_log(step int, pid int, t timestamptz, info jsonb) on commit drop;
select set_config('request.jwt.claim.sub','81308423-fc15-4417-be58-f4c2525b091e',true),
       set_config('request.jwt.claims','{"sub":"81308423-fc15-4417-be58-f4c2525b091e","role":"authenticated","aal":"aal1"}',true);
grant all on v_log to authenticated;
set local role authenticated;
do $t$ declare v_r jsonb; begin
 insert into v_log values(1,pg_backend_pid(),clock_timestamp(),'{"session":"A","phase":"call_start"}');
 begin
  v_r := public.aiu_research_action_v2('5e4b0004-0000-4000-8000-00000000000a',63,'status',null,null,null);
  insert into v_log values(2,pg_backend_pid(),clock_timestamp(),jsonb_build_object('session','A','ok',v_r->'success','dup',v_r->'duplicate','v',v_r->'save_version'));
 exception when others then
  insert into v_log values(2,pg_backend_pid(),clock_timestamp(),jsonb_build_object('session','A','error',SQLERRM,'state',SQLSTATE));
 end;
end $t$;
select pg_sleep(12);
insert into v_log values(9,pg_backend_pid(),clock_timestamp(),'{"session":"A","phase":"release"}');
select step,pid,to_char(t,'HH24:MI:SS.MS') t,info::text from v_log order by step;
rollback;
