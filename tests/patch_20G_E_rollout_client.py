"""20G-E: 기존 방식 계정이 새 버전으로 접속하면 서버 전투로 자동 전환.
- 스위치가 꺼져 있거나 조건이 안 맞으면 서버가 activated:false 를 돌려주고 아무 일도 없다.
- 전환되면 loadCloud 를 다시 불러 서버 모드로 화면을 갱신한다.
"""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'docs/index.html'
s = open(p, encoding='utf-8').read()

# 1) 함수 추가: loadCloud 바로 앞
anchor = 'async function loadCloud(user){'
assert s.count(anchor) == 1, 'loadCloud anchor'
fn = (
"let combatRolloutBusy=false;"
"// 20G-E: 기존 방식 계정 자동 전환. 조건 판단은 전부 서버가 한다(스위치, 버전, 역할, 연구, 전투 중 여부).\n"
"async function combatRolloutActivate(uid){"
"if(combatRolloutBusy||!cloudReady||cloudConflict||cloudUser?.id!==uid||currentCombatServerMode()!=='legacy'||mode!=='menu')return false;"
"if(researchBusy||shopBusy||developmentBusy||missionClaimBusy||personnelIdentityBusy||agentGrowthBusy||authBusy||runAuditStarting)return false;"
"combatRolloutBusy=true;"
"try{"
# 기존 방식 저장을 먼저 끝내야 서버 버전과 맞는다
"if(!await flushCloud()||cloudDirty||cloudUser?.id!==uid)return false;"
"const q=await cloud.rpc('aiu_activate_my_combat_server',{p_client_version:GAME_VERSION,p_expected_version:cloudVersion});"
"if(cloudUser?.id!==uid)return false;"
# 함수가 아직 없거나(PGRST202) 네트워크 오류면 조용히 넘어가고 기존 방식으로 계속 플레이
"if(q.error)return false;"
"const x=q.data;"
"if(x?.activated!==true||x.already===true)return false;"
"cloudStatus='서버 전투로 전환 완료';"
"if(mode!=='menu')return true;"  # 다음 접속 때 서버 모드로 열린다
"await loadCloud(cloudUser);"
"return true"
"}catch(e){cloudStatus=e.message||'서버 전환 확인 실패';return false}"
"finally{combatRolloutBusy=false}}\n"
)
s = s.replace(anchor, fn + anchor)

# 2) 기존 방식 접속 끝에서 호출(신원 확인 다음)
old = "personnelAction().then(q=>{if(q.ok&&mode==='menu'&&cloudUser?.id===uid)menu()})"
assert s.count(old) == 1, 'personnel hook'
new = old + ".finally(()=>{if(cloudUser?.id===uid)combatRolloutActivate(uid)})"
s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)
print('patched')
