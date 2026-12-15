-- 2026-12-15 (Claude) 반복 임무: 신규 2종 추가, 중첩 수령 상한(50회) 제거. TEST DB(biqeyjrcrushhbsndlnr)에만 적용. 멱등.
insert into public.aiu_mission_table(category,reward_id,goal,credits,cores,alloy,prisms,ord) values
 ('repeat','eliteKills',30,0,2,0,0,5),
 ('repeat','fusionCount',10,0,0,1,0,6)
on conflict do nothing;
do $$
declare src text; old text:='times:=least(50,greatest(0,floor(total/m.goal)::bigint-done))::integer;'; new text:='times:=greatest(0,floor(total/m.goal)::bigint-done)::integer;';
begin
  select pg_get_functiondef('public.aiu_claim_mission(text,text,text,bigint)'::regprocedure) into src;
  if position(new in src)>0 then return; end if;
  if position(old in src)=0 then raise exception 'aiu_claim_mission: 상한 줄을 찾지 못함'; end if;
  execute replace(replace(src,old,new),'쌓인 만큼 한 번에(최대 50회)','쌓인 만큼 한 번에(상한 없음)');
end $$;
