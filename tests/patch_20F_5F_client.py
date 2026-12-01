"""20F-5F 게임 코드 패치: 서버 관리 계정의 연구·성장·보급·임무를 V2 RPC로 전환.

원칙
- 일반(레거시) 계정 경로는 한 글자도 바꾸지 않는다. 서버 관리 계정일 때만 새 경로로 분기한다.
- 모든 교체는 '정확히 1번 등장하는 원문'을 기준으로 하며, 아니면 즉시 중단한다.
- BLACK LAB 샌드박스가 기준으로 삼는 문장은 건드리지 않는다(tests/check_sandbox_anchors.py로 검사).
사용: python3 tests/patch_20F_5F_client.py docs/index.html
"""
import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()


def replace_once(old: str, new: str, label: str):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[{label}] 기준 문장이 {n}번 발견됨 (1번이어야 함) - 중단')
    s = s.replace(old, new)


# ---------------------------------------------------------------------------
# 1) 공통 V2 거래 함수 추가 (serverResearch 정의 바로 앞)
# ---------------------------------------------------------------------------
V2_HELPERS = r"""
// ===== 20F-5F: 서버 관리 계정 거래 복구 (연구, 성장, 보급, 임무) =====
// 서버 관리 계정은 V2 RPC만 사용한다. 요청 번호를 이 기기에 먼저 저장하고 보내므로
// 응답을 받기 전에 연결이 끊겨도 같은 번호로 다시 보내면 서버가 처리 결과를 알려 준다(이중 처리 없음).
const V2_TX={
 research:{rpc:'aiu_research_action_v2',label:'연구',args:(r,p)=>({p_request:r.request,p_expected_version:r.version,p_action:p.action,p_research_id:p.research_id,p_target_slot:p.target_slot,p_boost_rate:p.boost_rate})},
 development:{rpc:'aiu_development_action_v2',label:'성장',args:(r,p)=>({p_request:r.request,p_expected_version:r.version,p_action:p.action,p_kind:p.kind,p_agent:p.agent,p_id:p.id,p_method:p.method})},
 shop:{rpc:'aiu_shop_purchase_v2',label:'보급',args:(r,p)=>({p_request:r.request,p_expected_version:r.version,p_product:p.product,p_period:p.period})},
 mission:{rpc:'aiu_claim_mission_v2',label:'임무 보상',args:(r,p)=>({p_request:r.request,p_expected_version:r.version,p_category:p.category,p_reward:p.reward,p_period:p.period})}};
let v2TxBusy=false;
function v2TxKey(kind,uid=cloudUser?.id){return 'aiu-v2-tx:'+uid+':'+kind}
// 보관된 요청 읽기. 형식이 깨진 기록은 없는 것으로 본다.
function v2TxPending(kind,uid=cloudUser?.id){if(!uid||!V2_TX[kind])return null;try{const x=JSON.parse(localGet(v2TxKey(kind,uid))||'null');return x&&typeof x.request==='string'&&Number.isSafeInteger(x.version)&&x.payload&&typeof x.payload==='object'?x:null}catch(_){return null}}
function v2TxAnyPending(uid=cloudUser?.id){return Object.keys(V2_TX).some(k=>v2TxPending(k,uid))}
// 서버가 '처리하지 않았다'고 확실히 답한 경우(SQL 오류 코드가 있음)에만 보관 기록을 지운다.
// 코드가 없는 오류(연결 끊김, 시간 초과)는 처리 여부를 알 수 없으므로 남겨 두고 다음에 같은 번호로 확인한다.
function v2TxRejected(e){return !!e&&typeof e.code==='string'&&/^(P\d{4}|PGRST\d+|[0-9A-Z]{5})$/.test(e.code)}
async function v2TxSend(kind,pending,uid){
 const cfg=V2_TX[kind];const q=await cloud.rpc(cfg.rpc,cfg.args(pending,pending.payload));
 if(cloudUser?.id!==uid||currentCombatServerMode()!=='server')throw Error('계정이 바뀌어 요청을 중단했습니다.');
 if(q.error){if(v2TxRejected(q.error)&&!pending.ephemeral)localPut(v2TxKey(kind,uid),'');throw q.error}
 const x=q.data;
 // 첫 처리면 버전이 정확히 1 올라야 하고, 중복(이미 처리된 요청)이면 현재 서버 저장을 그대로 받는다.
 if(x?.success!==true||typeof x.duplicate!=='boolean'||!validCloudSave(x.save_data)||!Number.isSafeInteger(x.save_version)||(x.duplicate?x.save_version<pending.version:x.save_version!==pending.version+1))throw Error(cfg.label+' 서버 응답을 확인하지 못했습니다. 다시 시도하면 결과를 확인합니다.');
 applySave(x.save_data);cloudVersion=x.save_version;cloudDirty=false;localPut('aiu-cloud-pending:'+uid,'');if(!pending.ephemeral)localPut(v2TxKey(kind,uid),'');return x}
async function v2Transaction(kind,payload,ephemeral=false){
 if(!V2_TX[kind]||!cloud||!cloudUser||currentCombatServerMode()!=='server')throw Error('서버 거래를 사용할 수 없는 상태입니다.');
 if(v2TxBusy)throw Error('이전 요청을 확인하는 중입니다. 잠시 후 다시 시도해 주세요.');
 const uid=cloudUser.id;let pending=v2TxPending(kind,uid);v2TxBusy=true;
 try{
  if(pending&&JSON.stringify(pending.payload)!==JSON.stringify(payload)){
   // 응답을 못 받은 이전 요청이 있으면 먼저 결과를 확인한다. 상태 조회는 확인 결과로 대신한다.
   const done=await v2TxSend(kind,pending,uid);if(ephemeral)return done;
   throw Error('이전 '+V2_TX[kind].label+' 요청 결과를 먼저 반영했습니다. 화면을 확인한 뒤 다시 시도해 주세요.')}
  if(!pending){pending={request:crypto.randomUUID(),version:cloudVersion,payload,ephemeral};if(!Number.isSafeInteger(pending.version))throw Error('저장 버전을 확인할 수 없습니다.');
   if(!ephemeral){localPut(v2TxKey(kind,uid),JSON.stringify(pending));if(v2TxPending(kind,uid)?.request!==pending.request)throw Error('요청 복구 기록을 저장할 수 없습니다.')}}
  return await v2TxSend(kind,pending,uid)
 }finally{v2TxBusy=false}}
// 메뉴 진입 시 응답을 못 받은 요청을 조용히 확인한다(같은 번호 재전송이라 이중 처리 없음).
let v2RecoverAt=0;
async function v2RecoverAll(){if(v2TxBusy||!cloud||!cloudUser||!cloudReady||cloudConflict||currentCombatServerMode()!=='server'||agentGrowthBusy||researchBusy||shopBusy||developmentBusy||missionClaimBusy||personnelIdentityBusy||authBusy||combatFinishPending||combatFinishSending||serverRecoveryBlocked||runAuditStarting||mode==='play')return false;if(performance.now()<v2RecoverAt||!v2TxAnyPending())return false;v2RecoverAt=performance.now()+15000;const uid=cloudUser.id;let changed=false;v2TxBusy=true;try{for(const kind of Object.keys(V2_TX)){const pending=v2TxPending(kind,uid);if(!pending)continue;try{await v2TxSend(kind,pending,uid);changed=true}catch(e){if(cloudUser?.id!==uid)break}}}finally{v2TxBusy=false}return changed}
"""

replace_once('async function serverResearch(action,args={},quiet=false){',
             V2_HELPERS.strip('\n') + '\nasync function serverResearch(action,args={},quiet=false){',
             'V2 공통 함수')

# ---------------------------------------------------------------------------
# 2) 연구: 서버 관리 계정은 V2, 그 외는 기존 그대로
# ---------------------------------------------------------------------------
old_research = ("const version=cloudVersion;let q=await cloud.rpc('aiu_research_action',{expected_version:version,action,...args});"
                "if(q.error)throw q.error;if(cloudUser?.id!==researchUid||!validCloudSave(q.data?.save_data)||q.data.save_data.researchServer!==1"
                "||!Number.isSafeInteger(q.data?.save_version)||q.data.save_version!==version+1)throw Error('서버 연구 응답 오류 · 재접속 후 확인해 주세요.');"
                "applySave(q.data.save_data);cloudVersion=q.data.save_version;cloudDirty=false;localPut('aiu-cloud-pending:'+cloudUser.id,'');")
new_research = ("if(currentCombatServerMode()==='server'){const x=await v2Transaction('research',{action,research_id:args.research_id??null,target_slot:args.target_slot??null,boost_rate:args.boost_rate??null},action==='status');"
                "if(cloudUser?.id!==researchUid||x.save_data.researchServer!==1)throw Error('서버 연구 응답 오류. 재접속 후 확인해 주세요.')}else{"
                + old_research + "}")
replace_once(old_research, new_research, '연구 V2 분기')

# ---------------------------------------------------------------------------
# 3) 성장(본부, 무기 개조, 특성): 서버 관리 계정은 V2
# ---------------------------------------------------------------------------
dev_start = "const version=cloudVersion;let q=await cloud.rpc('aiu_development_action',"
dev_end = "applySave(q.data.save_data);cloudVersion=q.data.save_version;cloudDirty=false;localPut('aiu-cloud-pending:'+uid,'');"
a = s.find(dev_start)
b = s.find(dev_end, a)
if a < 0 or b < 0 or s.count(dev_start) != 1:
    raise SystemExit('[성장 V2 분기] 기준 구간을 찾지 못함 - 중단')
old_dev = s[a:b + len(dev_end)]
new_dev = ("if(currentCombatServerMode()==='server'){await v2Transaction('development',{action,kind,agent,id,method})}else{"
           + old_dev + "}")
replace_once(old_dev, new_dev, '성장 V2 분기')

# ---------------------------------------------------------------------------
# 4) 보급관 구매: 서버 관리 계정은 V2 (기존 보급 요청 기록 방식은 일반 계정 전용으로 유지)
# ---------------------------------------------------------------------------
replace_once("controls.forEach(b=>b.disabled=true);try{let pending=null;",
             "controls.forEach(b=>b.disabled=true);try{if(currentCombatServerMode()==='server'){if(!await flushCloud()||cloudDirty)throw Error('저장 완료 후 다시 시도하세요.');await v2Transaction('shop',{product:id,period});return true}let pending=null;",
             '보급 V2 분기')

# ---------------------------------------------------------------------------
# 5) 임무 보상: 서버 관리 계정은 V2
# ---------------------------------------------------------------------------
replace_once("let q=await cloud.rpc('aiu_claim_mission',",
             "if(currentCombatServerMode()==='server'){await v2Transaction('mission',{category:tab,reward:id,period});return true}let q=await cloud.rpc('aiu_claim_mission',",
             '임무 V2 분기')

# ---------------------------------------------------------------------------
# 6) 응답을 못 받은 요청 자동 확인: 연구, 성장, 보급, 임무 화면에 들어갈 때 1회(15초 간격)
#    화면 함수의 첫 문장 뒤에 끼운다. menu()의 첫 문장은 샌드박스 기준 문장이라 건드리지 않는다.
# ---------------------------------------------------------------------------
for head, label, redraw in [
    ("function developmentMenu(){if(!clockGuard())return;", '성장 화면', "developmentMenu()"),
    ("function shopMenu(tab='daily'){if(!clockGuard())return;", '보급 화면', "shopMenu(tab)"),
    ("function missionMenu(tab='daily'){if(!clockGuard())return;", '임무 화면', "missionMenu(tab)"),
]:
    mode_name = {'성장 화면': 'development', '보급 화면': 'shop', '임무 화면': 'missions'}[label]
    replace_once(head, head + f"void v2RecoverAll().then(ok=>{{if(ok&&mode==='{mode_name}')" + redraw + "});", label + ' 복구 연결')

open(path, 'w', encoding='utf-8').write(s)
print('패치 완료')
