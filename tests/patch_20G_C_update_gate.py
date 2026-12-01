"""20G-C 게임 코드 패치: 업데이트 확인 기능.

- 게임 버전 상수 GAME_VERSION 추가 (이번 출시 버전 4.1.0), 메인 화면 아래 버전 표시도 이 값을 쓴다.
- 게임이 켜질 때(로그인 전)와 다시 화면으로 돌아올 때 서버 aiu_platform_live_status 로 확인.
- 서버가 '업데이트 필수'라고 답하면 업데이트 안내 화면을 띄우고 진행을 멈춘다.
- 서버 확인이 실패하면(통신 오류 등) 막지 않고 그대로 진행한다.
- BLACK LAB 샌드박스 기준 문장은 건드리지 않는다.
사용: python3 tests/patch_20G_C_update_gate.py docs/index.html
"""
import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()


def replace_once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[{label}] 기준 문장이 {n}번 발견됨 (1번이어야 함) - 중단')
    s = s.replace(old, new)


GATE = r"""
// ===== 20G-C: 업데이트 확인 =====
// 서버(aiu_platform_live_status)에 현재 버전을 보내고, '업데이트 필수'면 안내 화면을 띄운다.
// 서버 확인이 실패하면 플레이어를 막지 않는다(확인 불가는 통과).
const GAME_VERSION='4.1.0';
function clientPlatform(){try{if(window.Capacitor?.isNativePlatform?.())return window.Capacitor.getPlatform?.()==='ios'?'ios':'android'}catch(_){}return 'web'}
let liveGate=null,liveGateAt=0;
async function checkLiveGate(){if(!cloud)return null;try{const q=await cloud.rpc('aiu_platform_live_status',{p_platform:clientPlatform(),p_client_version:GAME_VERSION,p_data_version:null});if(q.error||!q.data||typeof q.data!=='object')return null;liveGate=q.data;liveGateAt=Date.now();return q.data}catch(_){return null}}
function updateGateMenu(x){mode='update';document.querySelector('#hud').hidden=true;let root=shell('<div class="eyebrow">AIU / UPDATE</div><h2>업데이트가 필요해요</h2>');let info=document.createElement('div');info.className='uicard details';const rows=[['현재 버전','v'+GAME_VERSION],['최신 버전',x.latest_version?'v'+x.latest_version:'확인 중'],['최소 지원 버전',x.minimum_version?'v'+x.minimum_version:'확인 중']];for(const [k,v] of rows){let line=document.createElement('div');line.style.cssText='display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:8px 0';let a=document.createElement('small');a.textContent=k;let b=document.createElement('b');b.textContent=v;b.style.whiteSpace='nowrap';line.append(a,b);info.append(line)}root.append(info);if(x.update_message){let m=document.createElement('p');m.className='cloudstatus';m.textContent=x.update_message;root.append(m)}
 if(clientPlatform()==='web')uiButton(root,'새 버전 불러오기','저장 데이터는 서버에 그대로 남아 있어요',()=>{location.reload()},'primary');
 else if(x.store_url)uiButton(root,'스토어에서 업데이트','업데이트 후 다시 실행해 주세요',()=>{location.href=x.store_url},'primary');
 else{let m=document.createElement('p');m.className='cloudstatus';m.textContent='스토어에서 최신 버전으로 업데이트해 주세요.';root.append(m)}
 uiButton(root,'다시 확인','업데이트 후 눌러 주세요',async()=>{const g=await checkLiveGate();if(g?.update_mandatory===true)updateGateMenu(g);else bootCloud()})}
"""

# 1) 업데이트 확인 함수 추가 (bootCloud 정의 바로 앞)
replace_once('async function bootCloud(){', GATE.strip('\n') + '\nasync function bootCloud(){', '업데이트 확인 함수')

# 2) 게임 시작 시 확인: 로그인 세션을 읽기 전에 업데이트 필수 여부 확인
replace_once('try{let {data,error}=await cloud.auth.getSession();',
             'try{const gate=await checkLiveGate();if(gate?.update_mandatory===true){updateGateMenu(gate);return}let {data,error}=await cloud.auth.getSession();',
             '시작 시 확인')

# 3) 다시 화면으로 돌아올 때 확인 (전투 중에는 띄우지 않고, 메인 화면일 때만)
replace_once("document.addEventListener('visibilitychange',()=>{if(document.hidden)flushCloud();else if(cloudUser)syncClock().catch(()=>{})});",
             "document.addEventListener('visibilitychange',()=>{if(document.hidden)flushCloud();else{if(cloudUser)syncClock().catch(()=>{});if(Date.now()-liveGateAt>60000)checkLiveGate().then(g=>{if(g?.update_mandatory===true&&mode==='menu')updateGateMenu(g)})}});",
             '복귀 시 확인')

# 4) 메인 화면 아래 버전 표시 (가운뎃점 없이)
replace_once("f.textContent='AIU BLACKOUT · v4.0.3 / MOBILE';",
             "f.textContent='AIU BLACKOUT v'+GAME_VERSION+' MOBILE';",
             '버전 표시')

open(path, 'w', encoding='utf-8').write(s)
print('20G-C 패치 완료')
