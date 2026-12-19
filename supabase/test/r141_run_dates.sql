-- r141 (TEST): 작전 기록 날짜 표시용. 내 작전의 끝난 시각만 돌려줌.
create or replace function public.aiu_run_dates_r141(p_ids uuid[])
returns table(run_id uuid, at timestamptz)
language sql security definer set search_path=public stable as $$
  select a.run_id, coalesce(a.finished_at,a.started_at)
  from aiu_run_audit a
  where a.user_id=auth.uid() and a.run_id=any((coalesce(p_ids,'{}'::uuid[]))[1:60])
$$;
revoke all on function public.aiu_run_dates_r141(uuid[]) from public, anon;
grant execute on function public.aiu_run_dates_r141(uuid[]) to authenticated;
