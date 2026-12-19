-- 2026-12-19 TEST: 전투 중 주운 '모듈 부품 상자'를 정산 때 모듈 부품으로 (사용자 시안 D 선택)
-- 상자 1개 = 부품 6, 위험도 배율 일반 x1, 위험 x1.5, Ω급 x2. 판마다 한 번, 개수 상한 = 작전 초/30 + 2 (최대 45)
create table if not exists public.aiu_parts_crate_claims(run_id uuid primary key,user_id uuid not null,crates int not null,parts bigint not null,created_at timestamptz not null default now());
alter table public.aiu_parts_crate_claims enable row level security;
revoke all on public.aiu_parts_crate_claims from anon,authenticated;

create or replace function public.aiu_parts_crate_claim_r140(p_run uuid,p_crates int)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); r public.aiu_run_audit%rowtype; c public.aiu_parts_crate_claims%rowtype; n int; secs int; mult numeric; gained bigint;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,401));
  select * into c from public.aiu_parts_crate_claims where run_id=p_run;
  if found then if c.user_id<>uid then raise exception 'Claim mismatch'; end if;
    return jsonb_build_object('success',true,'duplicate',true,'crates',c.crates,'parts_gained',c.parts,'status',public.aiu_module_v2_status()); end if;
  select * into r from public.aiu_run_audit where run_id=p_run and user_id=uid;
  if not found or r.status is distinct from 'reported' or r.finished_at is null or cardinality(r.flags)<>0 then raise exception 'Run not eligible'; end if;
  if r.finished_at<clock_timestamp()-interval '30 minutes' then raise exception 'Run expired'; end if;
  secs:=greatest(0,coalesce((r.report->>'seconds')::int,0));
  n:=greatest(0,least(coalesce(p_crates,0),secs/30+2,45));
  mult:=case r.difficulty when 2 then 2 when 1 then 1.5 else 1 end;
  gained:=floor(n*6*mult)::bigint;
  perform public.aiu_module_v2_ensure();
  insert into public.aiu_parts_crate_claims(run_id,user_id,crates,parts) values(p_run,uid,n,gained);
  if gained>0 then update public.aiu_tactical_module_accounts set parts=parts+gained,revision=revision+1 where user_id=uid; end if;
  return jsonb_build_object('success',true,'duplicate',false,'crates',n,'parts_gained',gained,'status',public.aiu_module_v2_status());
end $$;
revoke all on function public.aiu_parts_crate_claim_r140(uuid,int) from public,anon;
grant execute on function public.aiu_parts_crate_claim_r140(uuid,int) to authenticated;
