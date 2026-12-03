create table if not exists public.aiu_personnel_v2_test_accounts(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.aiu_personnel_v2_test_accounts enable row level security;
revoke all on public.aiu_personnel_v2_test_accounts from public,anon,authenticated;
do $patch$
declare f text; a text:='result := public.aiu_development_action('; b text;
begin
f:=pg_get_functiondef('public.aiu_execute_growth_request(uuid,text,bigint,jsonb)'::regprocedure);
if strpos(f,a)=0 or strpos(f,'aiu_personnel_development_dispatch')>0 then raise exception 'Unexpected growth dispatcher definition'; end if;
b:='IF p_payload->>''kind'' = ''trait_upgrade'' THEN
IF NOT EXISTS (SELECT 1 FROM public.aiu_personnel_v2_test_accounts WHERE user_id=u) THEN RAISE EXCEPTION ''Personnel upgrade not enabled''; END IF;
result := public.aiu_personnel_development_dispatch(p_expected_version,request_action,p_payload->>''kind'',p_payload->>''agent'',p_payload->>''id'',p_payload->>''method'');
ELSE
'||a;
f:=replace(f,a,b);
a:='-- 14. VERIFY CANONICAL TRANSACTION RESULT';
if strpos(f,a)=0 then raise exception 'Missing result anchor'; end if;
f:=regexp_replace(f,'(p_payload->>''method''[[:space:]]*\);[[:space:]]*)(END IF;)','\1END IF;'||chr(10)||'\2');
execute f;
end $patch$;