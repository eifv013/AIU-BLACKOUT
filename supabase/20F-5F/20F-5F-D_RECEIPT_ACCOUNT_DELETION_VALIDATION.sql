-- =====================================================================
-- 20F-5F-D_RECEIPT_ACCOUNT_DELETION_VALIDATION  (검증, ROLLBACK)
-- 임시 사용자(…@invalid.test)에 상점·임무·보급임무 영수증을 만들고 계정을 삭제해 본다.
-- 기대: 1 계정 삭제 성공, 2 남은 영수증 0, 3~5 살아 있는 계정의 영수증 삭제·수정·TRUNCATE 차단
-- =====================================================================
begin;
create temp table t_probe(k text, v text) on commit drop;
do $p$ declare v_u uuid := gen_random_uuid(); v_tester uuid := '81308423-fc15-4417-be58-f4c2525b091e'; begin
 insert into auth.users(id, aud, role, email) values (v_u, 'authenticated', 'authenticated', 'deletion-probe-'||v_u||'@invalid.test');
 insert into public.aiu_shop_receipts(user_id, request_id, product_id, period_key) values (v_u, gen_random_uuid(), 'free', '2026-12-01');
 insert into public.aiu_reward_receipts(user_id, category, period_key, reward_id, credits) values (v_u, 'daily', '2026-12-01', 'kills', 50);
 insert into public.aiu_supply_mission_request_receipts(user_id, request_id, request_kind, request_payload, old_save_version, new_save_version, wallet_before, wallet_after, business_result)
   values (v_u, gen_random_uuid(), 'shop', '{"product":"free","period":"2026-12-01"}', 1, 2, '{}', '{}', '{}');
 begin delete from auth.users where id = v_u; insert into t_probe values('1_account_deletion','SUCCEEDED');
 exception when others then insert into t_probe values('1_account_deletion','FAILED: '||SQLERRM); end;
 insert into t_probe values('2_probe_receipts_left',(select (select count(*) from public.aiu_shop_receipts where user_id=v_u)+(select count(*) from public.aiu_reward_receipts where user_id=v_u)+(select count(*) from public.aiu_supply_mission_request_receipts where user_id=v_u))::text);
 begin delete from public.aiu_shop_receipts where user_id = v_tester; insert into t_probe values('3_live_account_receipt_delete','NOT BLOCKED');
 exception when others then insert into t_probe values('3_live_account_receipt_delete','blocked'); end;
 begin update public.aiu_shop_receipts set product_id='x' where user_id = v_tester; insert into t_probe values('4_receipt_update','NOT BLOCKED');
 exception when others then insert into t_probe values('4_receipt_update','blocked'); end;
 begin truncate public.aiu_growth_request_receipts; insert into t_probe values('5_truncate','NOT BLOCKED');
 exception when others then insert into t_probe values('5_truncate','blocked'); end;
end $p$;
select * from t_probe order by k;
rollback;
