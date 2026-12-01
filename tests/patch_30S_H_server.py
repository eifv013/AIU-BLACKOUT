"""30S-H 서버 연동 패치 (docs/index.html). 화면 디자인·배치는 바꾸지 않는다.

- 서버 전투(runAudit.serverManaged)에서는 aiu_field_supply_purchase로 서버 장부에 먼저 기록하고, 성공한 경우에만 효과 적용
- 요청 ID는 상품별로 보관 → 통신 실패 후 재시도는 같은 요청 ID (서버가 중복 응답, 이중 차감 없음)
- 처리 중에는 다른 구매·상점 닫기 막음
- 작전 시작(또는 재진입) 시 aiu_field_supply_status로 구매 기록 복원, 지속 효과만 다시 적용
- 서버 상품 가격과 다르면 구매 막음
- 서버 전투에서는 기기 저장소(localStorage)에 구매 기록을 쓰지 않음 (서버가 기준)
사용: python3 tests/patch_30S_H_server.py docs/index.html
"""
import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()
if '30S-H-SERVER' in s:
    print('이미 적용됨'); sys.exit(0)


def rep(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[중단] {label}: 교체 지점 {n}개 (1개여야 함)')
    s = s.replace(old, new)


# 지속 효과 표시 (재진입 시 다시 적용할 상품)
for oid in ('ration', 'boost', 'plating', 'fire'):
    rep("{id:'" + oid + "',", "{id:'" + oid + "',durable:true,", f'지속 효과 {oid}')

# 서버 전투에서는 기기 저장소 사용 안 함
rep("function fieldKey(){return runAudit?.id?'aiu-field-'+runAudit.id:''}",
    "function fieldKey(){if(fieldServerMode())return '';return runAudit?.id?'aiu-field-'+runAudit.id:''}", '저장 키')

# 작전 시작 시 서버 기록 복원
rep("p.wave={done:[],active:null,cleared:0};fieldRestore()}",
    "p.wave={done:[],active:null,cleared:0};fieldRestore();if(fieldServerMode())void fieldServerSync()}", '시작 시 복원')

# 상점 닫기: 서버 처리 중에는 막음
rep("function closeFieldShop(){if(mode!=='fieldShop')return;resumeCombatAfterChoice()}",
    "function closeFieldShop(){if(mode!=='fieldShop'||p?.field?.pending)return;resumeCombatAfterChoice()}", '처리 중 닫기 차단')
rep("if(mode==='fieldShop'){closeFieldShop();return 'handled'}",
    "if(mode==='fieldShop'){if(p?.field?.pending)return 'saving';closeFieldShop();return 'handled'}", '뒤로가기 처리 중')

# 구매 버튼: 서버 전투면 서버 거래. 처리 중·가격 불일치면 비활성 (모양은 그대로)
rep("b.disabled=sold||poor;", "b.disabled=sold||poor||!!p.field.pending||!!p.field.catalogMismatch;", '버튼 비활성 조건')
rep("b.onclick=()=>{b.disabled=true;const r=buyFieldOffer(o.id);sound(r.ok?'level':'hurt');renderFieldShop(r.ok?o.name+' 구매 완료':r.reason==='funds'?'보급권이 부족합니다':r.reason==='sold'?'이미 구매한 상품입니다':'구매할 수 없습니다')};",
    "b.onclick=async()=>{b.disabled=true;let r;if(fieldServerMode()){const go=buyFieldOfferServer(o.id);renderFieldShop('구매 확인 중');r=await go}else r=buyFieldOffer(o.id);if(mode!=='fieldShop')return;sound(r.ok?'level':'hurt');renderFieldShop(r.ok?o.name+' 구매 완료':FIELD_BUY_MESSAGES[r.reason]||'구매할 수 없습니다')};",
    '구매 버튼')

SERVER = r"""
// ===== 30S-H-SERVER: 현장 보급관 서버 거래 =====
const FIELD_BUY_MESSAGES={funds:'보급권이 부족합니다',sold:'이미 구매한 상품입니다',busy:'구매를 확인하고 있습니다',network:'연결이 불안정합니다. 다시 눌러 주세요',server:'서버가 구매를 거부했습니다',catalog:'상품 정보가 서버와 달라 구매할 수 없습니다',closed:'구매할 수 없습니다',unknown:'구매할 수 없습니다'};
function fieldServerMode(){return !!(runAudit?.serverManaged&&runAudit.id&&cloud&&cloudUser&&runAudit.uid===cloudUser.id)}
function fieldApplyServerState(d,reapply){const f=p?.field;if(!f||!d)return false;if(Array.isArray(d.offers)){if(d.offers.length!==FIELD_OFFERS.length||d.offers.some(o=>FIELD_OFFERS.find(x=>x.id===o.offer_id)?.price!==o.price)){f.catalogMismatch=true;return false}f.catalogMismatch=false}for(const id of Array.isArray(d.bought)?d.bought:[]){if(f.bought[id])continue;const o=FIELD_OFFERS.find(x=>x.id===id);if(!o)continue;f.bought[id]=true;if(reapply&&o.durable)o.apply()}if(Number.isSafeInteger(d.spent)&&d.spent>=0)f.spent=d.spent;if(Array.isArray(d.purchases))f.ledger=d.purchases.map(x=>({id:x.offer_id,price:x.price,at:x.at}));const claimed=Number(d.claimed_earned);if(Number.isSafeInteger(claimed)&&claimed>f.earned)f.earned=claimed;return true}
async function fieldServerSync(){if(!fieldServerMode()||!p?.field)return false;const run=runAudit.id,f=p.field;try{const q=await cloud.rpc('aiu_field_supply_status',{p_run:run});if(q.error||q.data?.success!==true||runAudit?.id!==run||p?.field!==f)return false;return fieldApplyServerState(q.data,true)}catch(_){return false}}
async function buyFieldOfferServer(id){const f=p?.field;if(mode!=='fieldShop'||!f||!fieldServerMode())return {ok:false,reason:'closed'};if(f.pending)return {ok:false,reason:'busy'};if(f.catalogMismatch)return {ok:false,reason:'catalog'};const o=FIELD_OFFERS.find(x=>x.id===id);if(!o)return {ok:false,reason:'unknown'};if(f.bought[id])return {ok:false,reason:'sold'};if(fieldBalance()<o.price)return {ok:false,reason:'funds'};f.pending=id;f.requests=f.requests||{};const req=f.requests[id]||(f.requests[id]=crypto.randomUUID()),run=runAudit.id;try{const q=await cloud.rpc('aiu_field_supply_purchase',{p_run:run,p_request:req,p_offer:id,p_earned:f.earned,p_seconds:Math.floor(time),p_kills:kills,p_bosses:runBosses,p_level:p.level,p_run_credits:Math.floor(runCredits)});if(p?.field!==f||runAudit?.id!==run)return {ok:false,reason:'closed'};if(q.error){const m=String(q.error.message||'');delete f.requests[id];if(/already purchased/i.test(m)){f.pending=null;await fieldServerSync();return {ok:false,reason:'sold'}}return {ok:false,reason:/Insufficient|balance rejected/i.test(m)?'funds':'server'}}const d=q.data;if(d?.success!==true||d.offer_id!==id||d.price!==o.price)return {ok:false,reason:'server'};const fresh=!f.bought[id];f.bought[id]=true;if(fresh){fieldDelta(-o.price);o.apply()}fieldApplyServerState(d,false);return {ok:true,duplicate:!!d.duplicate}}catch(_){return {ok:false,reason:'network'}}finally{if(p?.field===f)f.pending=null}}"""
rep("\n// ===== 30S-I COMBAT CURRENCY HUD =====", SERVER + "\n// ===== 30S-I COMBAT CURRENCY HUD =====", '서버 거래 함수')

open(path, 'w', encoding='utf-8').write(s)
print('적용 완료')
