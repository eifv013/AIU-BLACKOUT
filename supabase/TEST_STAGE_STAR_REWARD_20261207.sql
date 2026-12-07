-- 2026-12-07 TEST DB만 적용(biqeyjrcrushhbsndlnr). LIVE 미적용.
-- 정규 격리 지역별 별 3개 첫 달성 보상: 지역당 1회 크레딧 100/200/300/400(장마다).
-- 조건: 이 지역 campaign 승리 run이 aiu_run_audit에 reported(의심 표시 없음)로 존재. 별 2, 3 판정은 클라이언트.
-- 같은 요청 재전송은 duplicate로 현재 저장 반환. 관리자 지갑 출처/금액 검사에 stage_star 영수증을 근거로 추가.
create table if not exists public.aiu_stage_star_receipts(
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  sector integer not null check (sector between 0 and 99),
  old_save_version bigint not null check (old_save_version>=0),
  new_save_version bigint not null,
  credits integer not null check (credits>=0),
  claimed_at timestamptz not null default clock_timestamp(),
  primary key(user_id,request_id),
  unique(user_id,sector),
  check (new_save_version=old_save_version+1)
);
alter table public.aiu_stage_star_receipts enable row level security;
drop policy if exists aiu_stage_star_receipts_read on public.aiu_stage_star_receipts;
create policy aiu_stage_star_receipts_read on public.aiu_stage_star_receipts for select to authenticated using (user_id=(select auth.uid()));
revoke insert,update,delete on public.aiu_stage_star_receipts from anon,authenticated;

create or replace function public.aiu_claim_stage_star_v2(p_request uuid,p_expected_version bigint,p_sector integer)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare u uuid:=auth.uid(); saved public.player_saves%rowtype; prior public.aiu_stage_star_receipts%rowtype; d jsonb; g jsonb; reward integer; v bigint;
begin
  if u is null then raise exception 'Authentication required'; end if;
  if p_request is null or p_expected_version is null or p_expected_version<0 or p_sector is null or p_sector not between 0 and 99 then raise exception 'Invalid stage star request'; end if;
  perform public.aiu_require_combat_idle(u);
  select * into strict saved from public.player_saves where user_id=u for update;
  select * into prior from public.aiu_stage_star_receipts where user_id=u and request_id=p_request;
  if found then
    if prior.sector is distinct from p_sector or prior.old_save_version is distinct from p_expected_version then raise exception 'Stage star request payload mismatch'; end if;
    return jsonb_build_object('success',true,'duplicate',true,'credits',0,'sector',p_sector,'save_data',saved.save_data,'save_version',saved.save_version);
  end if;
  if exists(select 1 from public.aiu_stage_star_receipts where user_id=u and sector=p_sector) then
    return jsonb_build_object('success',true,'duplicate',true,'credits',0,'sector',p_sector,'save_data',saved.save_data,'save_version',saved.save_version);
  end if;
  if saved.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  if not exists(select 1 from public.aiu_run_audit r where r.user_id=u and r.operation='campaign' and r.sector=p_sector and r.status='reported' and coalesce((r.report->>'win')::boolean,false)) then
    raise exception 'Stage clear not verified';
  end if;
  reward:=100*(1+least(3,p_sector/5));
  d:=saved.save_data; g:=coalesce(d->'progression','{}'::jsonb);
  g:=jsonb_set(g,'{stageStarClaims}',coalesce(g->'stageStarClaims','{}'::jsonb)||jsonb_build_object(p_sector::text,true));
  d:=jsonb_set(d,'{progression}',g);
  d:=jsonb_set(d,'{profile,credits}',to_jsonb(coalesce((d->'profile'->>'credits')::bigint,0)+reward));
  update public.player_saves set save_data=d where user_id=u returning save_version into v;
  if v is distinct from saved.save_version+1 then raise exception 'Stage star save version mismatch'; end if;
  insert into public.aiu_stage_star_receipts(user_id,request_id,sector,old_save_version,new_save_version,credits) values(u,p_request,p_sector,saved.save_version,v,reward);
  return jsonb_build_object('success',true,'duplicate',false,'credits',reward,'sector',p_sector,'save_data',d,'save_version',v);
end $function$;
revoke all on function public.aiu_claim_stage_star_v2(uuid,bigint,integer) from public,anon;
grant execute on function public.aiu_claim_stage_star_v2(uuid,bigint,integer) to authenticated;

-- 관리자 검사 근거 추가
do $$
declare d text; a text:=' UNION ALL SELECT target_user_id,(result_data->>''old_save_version'')::bigint,(result_data->>''new_save_version'')::bigint,''admin'' FROM';
begin
  d:=pg_get_functiondef('public.aiu_admin_wallet_provenance()'::regprocedure);
  if position('aiu_stage_star_receipts' in d)=0 then d:=replace(d,a,' UNION ALL SELECT user_id,old_save_version,new_save_version,''stage_star'' FROM public.aiu_stage_star_receipts'||a); execute d; end if;
  d:=pg_get_functiondef('public.aiu_admin_wallet_amount_check()'::regprocedure);
  a:=' UNION ALL SELECT target_user_id,(result_data->>''old_save_version'')::bigint,(result_data->>''new_save_version'')::bigint,(SELECT jsonb_object_agg(';
  if position('aiu_stage_star_receipts' in d)=0 then d:=replace(d,a,' UNION ALL SELECT user_id,old_save_version,new_save_version,jsonb_build_object(''credits'',credits,''cores'',0,''alloy'',0,''tacticalData'',0,''residualCore'',0,''prisms'',0),NULL,NULL FROM public.aiu_stage_star_receipts'||a); execute d; end if;
end $$;

-- ===== 2026-12-07 추가: 별 목표 서버 판정 (TEST만) =====
-- 작전 승리 보고(reported)된 campaign run에 대해 클라이언트가 별 기록을 보내면 서버가 지역 목표표(aiu_stage_goal)로 별 계산.
-- run당 1회만 기록(같은 run으로 더 좋은 값 재전송 불가). 말이 안 되는 값은 별 2, 3 없음(flags 기록):
--   임무 > 작전초/20+1, 상자 > 작전초/8+10, 정예 > 처치 수, 진화 > 14, 융합 > 10, 보급관 > 6, 체력 > 100, 도주 > 1, 정수 아님/음수.
-- 지역별 최고 별 aiu_stage_stars. 별 3개 보상(aiu_claim_stage_star_v2)은 서버 저장 별 3개가 있어야 지급.
-- 실제 적용 SQL은 마이그레이션 test_stage_star_server_judge_20261207 (Supabase TEST)와 같음.
