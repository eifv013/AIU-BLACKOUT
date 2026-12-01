-- =====================================================================
-- 20F-5E-4A_CONCURRENT_TRANSACTION_STRUCTURE_AUDIT  (조회 전용, 데이터 변경 없음)
-- 목적: 저장 데이터를 바꾸는 모든 서버 함수의 잠금 순서를 확인해
--       동시 접속 시 교착(데드락)·이중 차감 위험이 있는지 판단한다.
--
-- 판정 기준
--   1) 모든 저장 변경 함수가 "계정 잠금(advisory 401) → 저장 행 잠금(FOR UPDATE)"
--      순서를 지키면, 서로 반대 순서로 잠그는 조합이 없으므로 교착이 생기지 않는다.
--   2) V2 실행기는 "계정 잠금 → 영수증 조회 → 버전 검사 → 처리 → 영수증 기록" 순서여야
--      같은 요청 번호가 동시에 와도 한 번만 처리된다.
--   3) 함수가 VOLATILE이어야 잠금을 얻은 뒤 다른 세션이 방금 커밋한 내용을 본다.
-- =====================================================================

-- 01. 기준 상태
SELECT s.save_version,
       public.aiu_wallet_snapshot(s.save_data)                        AS wallet,
       (SELECT count(*) FROM public.aiu_growth_request_receipts)         AS growth_receipts,
       (SELECT count(*) FROM public.aiu_supply_mission_request_receipts) AS supply_receipts,
       public.aiu_has_open_server_combat(s.user_id)                      AS open_combat,
       current_setting('default_transaction_isolation')                   AS isolation
FROM public.player_saves s
WHERE s.user_id = '81308423-fc15-4417-be58-f4c2525b091e';

-- 02. 잠금 순서: 계정 잠금 위치 < 저장 행 잠금 위치 여야 정상
--     (두 위치 모두 같은 원문 기준으로 측정)
SELECT p.proname,
       nullif(regexp_instr(p.prosrc, 'aiu_require_combat_idle|pg_advisory_xact_lock', 1, 1, 0, 'i'), 0) AS account_lock_pos,
       nullif(regexp_instr(p.prosrc, 'public\.player_saves[^;]*?for\s+update', 1, 1, 0, 'i'), 0)         AS save_row_lock_pos,
       nullif(regexp_instr(p.prosrc, 'aiu_require_combat_idle|pg_advisory_xact_lock', 1, 1, 0, 'i'), 0)
         < nullif(regexp_instr(p.prosrc, 'public\.player_saves[^;]*?for\s+update', 1, 1, 0, 'i'), 0)     AS lock_order_ok
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.prokind = 'f'
  AND p.prosrc ~* 'player_saves[^;]*?for\s+update'
ORDER BY lock_order_ok, p.proname;

-- 03. V2 실행기 내부 순서
SELECT p.proname,
       regexp_instr(p.prosrc, 'aiu_require_combat_idle', 1, 1, 0, 'i')                                       AS account_lock,
       regexp_instr(p.prosrc, 'from\s+public\.aiu_(growth|supply_mission)_request_receipts', 1, 1, 0, 'i')   AS receipt_lookup,
       regexp_instr(p.prosrc, 'version conflict', 1, 1, 0, 'i')                                              AS version_check,
       regexp_instr(p.prosrc, 'insert\s+into\s+public\.aiu_(growth|supply_mission)_request_receipts', 1, 1, 0, 'i') AS receipt_insert
FROM pg_proc p
WHERE p.proname IN ('aiu_execute_growth_request', 'aiu_execute_supply_mission_request');

-- 04. 함수 변동성(VOLATILE = 'v' 여야 함)
SELECT p.proname, p.provolatile
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname ~ '^aiu_(research_action|development_action|shop_purchase|claim_mission)(_v2)?$|^aiu_execute_|^aiu_require_combat_idle$'
ORDER BY 1;

-- 05. 직접 저장(레거시 계정) 경로의 보호 장치
SELECT 'trigger' AS kind, t.tgname::text AS name, pg_get_triggerdef(t.oid) AS detail
FROM pg_trigger t
WHERE t.tgrelid = 'public.player_saves'::regclass AND NOT t.tgisinternal
UNION ALL
SELECT 'policy', polname::text,
       coalesce(pg_get_expr(polqual, polrelid), '-') || ' | check: ' || coalesce(pg_get_expr(polwithcheck, polrelid), '-')
FROM pg_policy
WHERE polrelid = 'public.player_saves'::regclass;
