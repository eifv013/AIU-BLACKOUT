-- r142 (TEST): 작전 기록 상세 창용. 내 작전의 끝난 시각, 결과 보고, 정산 재화, 별, 전투 통계.
create or replace function public.aiu_run_details_r142(p_ids uuid[])
returns table(run_id uuid, at timestamptz, agent text, sector int, difficulty int, report jsonb, rewards jsonb, stars jsonb, stats jsonb)
language sql security definer set search_path=public stable as $$
  select a.run_id, coalesce(a.finished_at,a.started_at), a.agent::text, a.sector::int, a.difficulty::int, a.report,
    (select jsonb_build_object('credits',r.credits,'cores',r.cores,'alloy',r.alloy,'tacticalData',r.data,'residualCore',r.residual,'prisms',r.prisms) from aiu_combat_settlement_receipts r where r.run_id=a.run_id and r.user_id=a.user_id limit 1),
    (select to_jsonb(s.stars) from aiu_stage_star_runs s where s.run_id=a.run_id and s.user_id=a.user_id limit 1),
    (select to_jsonb(s.stats) from aiu_stage_star_runs s where s.run_id=a.run_id and s.user_id=a.user_id limit 1)
  from aiu_run_audit a
  where a.user_id=auth.uid() and a.run_id=any((coalesce(p_ids,'{}'::uuid[]))[1:60])
$$;
revoke all on function public.aiu_run_details_r142(uuid[]) from public, anon;
grant execute on function public.aiu_run_details_r142(uuid[]) to authenticated;
