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

-- 2026-12-15 수정: 정예는 한 판에 300마리쯤 잡혀서 30마리당 코어 2는 한 판에 코어 20. 1,500마리당 크레딧 500으로 변경(마이그레이션 claude_1215_repeat_elite_rebalance)
update public.aiu_mission_table set goal=1500,credits=500,cores=0,alloy=0,prisms=0 where category='repeat' and reward_id='eliteKills';
-- 이미 받은 횟수는 새 목표 기준으로 다시 맞춤(안 맞추면 다음 보상까지 31,500마리가 필요해짐)
update public.player_saves set save_data=jsonb_set(save_data,'{progression,repeatClaims,eliteKills}',to_jsonb(floor(coalesce((save_data->'progression'->>'eliteKills')::numeric,0)/1500)::bigint))
where save_data->'progression'->'repeatClaims' ? 'eliteKills';
