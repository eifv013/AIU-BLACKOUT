-- =====================================================================
-- 20G-D1_ACCOUNT_DELETION_CASCADE  (설치)
-- 탈퇴(계정 삭제) 시 게임 데이터를 남기지 않는다. (유료 결제 도입 전 정책: 전부 즉시 삭제)
--   1) user_id 열이 있는데 auth.users 외래 키가 없는 표 전부에 ON DELETE CASCADE 외래 키 추가 (목록은 자동 탐색)
--   2) 영수증 사이 RESTRICT 참조(클리어 → 정산)를 CASCADE로 (한 번의 계정 삭제로 순서 상관없이 지워지게)
--   3) 해당 표의 보호 트리거 함수: auth.users 행이 이미 없는 연쇄 삭제만 허용 (20F-5F-C와 같은 방식)
--      살아 있는 계정의 영수증 수정, 삭제, TRUNCATE는 계속 차단
-- 원본 함수는 aiu_combat_function_backups '20G-D1'에 보관. 플레이어 데이터는 바꾸지 않는다.
-- 유료 결제를 붙이면 결제 기록 표는 CASCADE에서 빼고 가명 처리 후 5년 분리 보관(전자상거래법)으로 따로 설계.
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';
DO $d1$
DECLARE r record; v_def text; v_head int; v_new text; v_guard text; v_count int := 0; v_fn int := 0;
BEGIN
    -- 1) 외래 키 추가
    FOR r IN
        SELECT c.oid, c.relname FROM pg_class c
        JOIN pg_attribute a ON a.attrelid = c.oid AND a.attname = 'user_id' AND NOT a.attisdropped
        WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' AND a.atttypid = 'uuid'::regtype
          AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'f' AND k.confrelid = 'auth.users'::regclass)
          AND c.relname NOT LIKE '\_%'
        ORDER BY c.relname
    LOOP
        EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE',
                       r.relname, left(r.relname, 40) || '_user_auth_fkey');
        v_count := v_count + 1;
    END LOOP;
    RAISE NOTICE 'cascade fk added: %', v_count;

    -- 2) 클리어 영수증 → 정산 영수증 RESTRICT를 CASCADE로
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'aiu_combat_clear_receipts_run_id_fkey' AND confdeltype = 'r') THEN
        ALTER TABLE public.aiu_combat_clear_receipts DROP CONSTRAINT aiu_combat_clear_receipts_run_id_fkey;
        ALTER TABLE public.aiu_combat_clear_receipts ADD CONSTRAINT aiu_combat_clear_receipts_run_id_fkey
            FOREIGN KEY (run_id) REFERENCES public.aiu_combat_settlement_receipts(run_id) ON DELETE CASCADE;
    END IF;

    -- 3) 보호 트리거 함수: 계정이 이미 지워진 연쇄 삭제만 허용
    v_guard := E'\n    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용\n'
            || E'    IF TG_OP = ''DELETE'' AND (to_jsonb(OLD) ? ''user_id'')\n'
            || E'       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>''user_id'')::uuid) THEN\n'
            || E'        RETURN OLD;\n'
            || E'    END IF;\n';
    FOR r IN
        SELECT DISTINCT p.oid FROM pg_trigger t
        JOIN pg_proc p ON p.oid = t.tgfoid
        JOIN pg_class c ON c.oid = t.tgrelid
        WHERE c.relnamespace = 'public'::regnamespace AND NOT t.tgisinternal
          AND (t.tgtype & 8) = 8                         -- DELETE 트리거
          AND (t.tgtype & 1) = 1                         -- 행 단위
          AND p.proname LIKE 'aiu\_guard\_%'
          AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'user_id' AND NOT a.attisdropped)
    LOOP
        v_def := pg_get_functiondef(r.oid);
        CONTINUE WHEN position('20G-D1' in v_def) > 0 OR position('20F-5F-C' in v_def) > 0
                   OR v_def ~* 'NOT EXISTS\s*\(\s*SELECT 1 FROM auth\.users';
        v_head := position('AS $function$' in v_def);
        IF v_head = 0 THEN RAISE EXCEPTION '20G-D1: body marker not found in %', r.oid::regprocedure; END IF;
        INSERT INTO public.aiu_combat_function_backups VALUES ('20G-D1', r.oid::regprocedure::text, v_def, clock_timestamp());
        v_new := left(v_def, v_head - 1) || regexp_replace(substr(v_def, v_head), '\mBEGIN\M', 'BEGIN' || v_guard, 'i');
        EXECUTE v_new;
        v_fn := v_fn + 1;
    END LOOP;
    RAISE NOTICE 'guard functions patched: %', v_fn;
END $d1$;

SELECT
    (SELECT count(*) FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid AND a.attname='user_id' AND NOT a.attisdropped
      WHERE c.relnamespace='public'::regnamespace AND c.relkind='r' AND c.relname NOT LIKE '\_%'
        AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid=c.oid AND k.contype='f' AND k.confrelid='auth.users'::regclass AND k.confdeltype='c')) AS tables_without_cascade,
    (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key='20G-D1') AS guard_backups,
    (SELECT confdeltype::text FROM pg_constraint WHERE conname='aiu_combat_clear_receipts_run_id_fkey') AS clear_receipt_rule;
COMMIT;
