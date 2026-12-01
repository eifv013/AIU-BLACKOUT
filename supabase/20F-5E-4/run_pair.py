# 20F-5E-4B 시나리오 생성기: 세션 A(브라우저 SQL 편집기)와 세션 B(직접 연결) SQL을 만든다.
# 사용: python3 run_pair.py <시나리오> → a.json(편집기에 넣을 JSON 문자열), b.sql(직접 실행)
import json, sys
U='81308423-fc15-4417-be58-f4c2525b091e'
HEAD=f"""begin;
create temp table v_log(step int, pid int, t timestamptz, info jsonb) on commit drop;
select set_config('request.jwt.claim.sub','{U}',true),
       set_config('request.jwt.claims','{{"sub":"{U}","role":"authenticated","aal":"aal1"}}',true);
grant all on v_log to authenticated;
set local role authenticated;
"""
def call_block(session, call, step):
    # 결과는 요약(ok/dup/version), 실패는 메시지·코드로 기록. 저장 데이터 전체는 싣지 않는다.
    return f"""do $t$ declare v_r jsonb; begin
 insert into v_log values({step},pg_backend_pid(),clock_timestamp(),'{{"session":"{session}","phase":"call_start"}}');
 begin
  {call}
  insert into v_log values({step+1},pg_backend_pid(),clock_timestamp(),jsonb_build_object('session','{session}','ok',v_r->'success','dup',v_r->'duplicate','v',v_r->'save_version'));
 exception when others then
  insert into v_log values({step+1},pg_backend_pid(),clock_timestamp(),jsonb_build_object('session','{session}','error',SQLERRM,'state',SQLSTATE));
 end;
end $t$;
"""
TAIL="select step,pid,to_char(t,'HH24:MI:SS.MS') t,info::text from v_log order by step;\nrollback;\n"
S={
 # 2: 보급 V2(A) ↔ 연구 V2(B), 요청 번호 다름
 's2':("v_r := public.aiu_shop_purchase_v2('5e4b0002-0000-4000-8000-00000000000a',63,'free','2026-12-01');",
       "v_r := public.aiu_research_action_v2('5e4b0002-0000-4000-8000-00000000000b',63,'status',null,null,null);"),
 # 3: 기존 V1 연구(A) ↔ 보급 V2(B): 구·신 경로가 섞여도 같은 잠금 순서인지
 's3':("v_r := public.aiu_research_action(63,'status',null,null,null);",
       "v_r := public.aiu_shop_purchase_v2('5e4b0003-0000-4000-8000-00000000000b',63,'free','2026-12-01');"),
 # 4: 연구 V2(A) ↔ 저장 데이터 직접 수정 시도(B): 대기 후 보호 트리거가 막아야 함
 's4':("v_r := public.aiu_research_action_v2('5e4b0004-0000-4000-8000-00000000000a',63,'status',null,null,null);",
       "update public.player_saves set save_data=jsonb_set(save_data,'{profile,credits}','999999999') where user_id=auth.uid(); v_r:='{\"success\":\"direct_update_passed\"}';"),
 # 5: 같은 요청 번호를 다른 작업으로 동시에(A=연구, B=보급) → A 롤백 후 B는 새 요청으로 처리(테이블이 달라 충돌 없음)
}
k=sys.argv[1]; a,b=S[k]
A=HEAD+call_block('A',a,1)+"select pg_sleep(12);\ninsert into v_log values(9,pg_backend_pid(),clock_timestamp(),'{\"session\":\"A\",\"phase\":\"release\"}');\n"+TAIL
B=HEAD+call_block('B',b,1)+TAIL
open(f'{k}_a.sql','w').write(A); open(f'{k}_b.sql','w').write(B)
print(json.dumps(A))
