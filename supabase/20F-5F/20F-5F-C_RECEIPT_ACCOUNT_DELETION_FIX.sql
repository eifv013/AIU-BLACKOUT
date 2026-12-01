-- =====================================================================
-- 20F-5F-C_RECEIPT_ACCOUNT_DELETION_FIX  (설치)
-- 문제: 영수증 불변 트리거가 모든 DELETE를 막아서, auth.users 삭제 시 걸리는
--       ON DELETE CASCADE(연쇄 삭제)까지 실패한다 → 영수증이 있는 계정은 삭제 불가.
--       (확인: 임시 사용자 + 상점 영수증 1건 → 'Supply mission request receipts are immutable')
-- 수정: 계정 행이 이미 삭제된 상태의 DELETE(= 계정 삭제 연쇄)만 허용한다.
--       계정이 살아 있는 동안의 수정·삭제·TRUNCATE는 지금처럼 모두 차단.
-- 대상 함수: aiu_guard_supply_mission_request_receipt (상점·임무·보급임무 영수증 3개 표 공용)
--           aiu_guard_growth_request_receipt (성장 영수증)
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

-- 01. 원본 백업
INSERT INTO public.aiu_combat_function_backups (migration_key, function_signature, function_definition)
SELECT '20F-5F-C', p.oid::regprocedure::text, pg_get_functiondef(p.oid)
FROM pg_proc p
WHERE p.oid IN ('public.aiu_guard_supply_mission_request_receipt()'::regprocedure,
                'public.aiu_guard_growth_request_receipt()'::regprocedure)
ON CONFLICT DO NOTHING;

-- 02. 보급·임무·상점 영수증 보호 함수
CREATE OR REPLACE FUNCTION public.aiu_guard_supply_mission_request_receipt()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $fn$
BEGIN
    -- 계정 삭제에 따른 연쇄 삭제만 허용 (계정 행이 이미 지워진 경우)
    IF TG_OP = 'DELETE' THEN
        IF NOT EXISTS (SELECT 1 FROM auth.users AS u WHERE u.id = OLD.user_id) THEN
            RETURN OLD;
        END IF;
    END IF;

    IF TG_OP <> 'INSERT' THEN
        RAISE EXCEPTION 'Supply mission request receipts are immutable';
    END IF;

    IF current_user IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Direct supply mission receipt mutation prohibited';
    END IF;

    RETURN NEW;
END;
$fn$;

-- 03. 성장 영수증 보호 함수
CREATE OR REPLACE FUNCTION public.aiu_guard_growth_request_receipt()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $fn$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF NOT EXISTS (SELECT 1 FROM auth.users AS u WHERE u.id = OLD.user_id) THEN
            RETURN OLD;
        END IF;
    END IF;

    IF TG_OP <> 'INSERT' THEN
        RAISE EXCEPTION 'Growth request receipts are immutable';
    END IF;

    IF current_user IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Direct growth receipt mutation prohibited';
    END IF;

    RETURN NEW;
END;
$fn$;

REVOKE ALL ON FUNCTION public.aiu_guard_supply_mission_request_receipt() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.aiu_guard_growth_request_receipt() FROM PUBLIC, anon, authenticated;

-- 04. 설치 확인
SELECT
    strpos(pg_get_functiondef('public.aiu_guard_supply_mission_request_receipt()'::regprocedure), 'FROM auth.users') > 0 AS supply_guard_updated,
    strpos(pg_get_functiondef('public.aiu_guard_growth_request_receipt()'::regprocedure), 'FROM auth.users') > 0         AS growth_guard_updated,
    (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key = '20F-5F-C') = 2                       AS originals_backed_up;

COMMIT;
