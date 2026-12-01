// 20G-E 자동 전환 함수 단위 테스트 (node tests/rollout_activate.test.js)
// docs/index.html에서 combatRolloutActivate 구간을 잘라 와서 가짜 서버로 확인한다.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const a=html.indexOf('let combatRolloutBusy=false;'),b=html.indexOf('async function loadCloud(user){');
assert(a>0&&b>a,'자동 전환 함수 구간을 찾지 못함');
const code=html.slice(a,b);
assert(html.includes(".finally(()=>{if(cloudUser?.id===uid)combatRolloutActivate(uid)})"),'기존 방식 접속 끝에서 호출하지 않음');

function makeEnv(o={}){
 const env={calls:[],reloads:0,flushes:0,GAME_VERSION:'4.1.0',
  cloudUser:{id:'U1'},cloudReady:true,cloudConflict:false,cloudVersion:70,cloudDirty:false,mode:'menu',cloudStatus:'',
  modeOverride:'legacy',flushOk:true,reply:{data:{activated:true,already:false,backup_save_version:70},error:null},...o};
 for(const k of ['researchBusy','shopBusy','developmentBusy','missionClaimBusy','personnelIdentityBusy','agentGrowthBusy','authBusy','runAuditStarting'])if(!(k in env))env[k]=false;
 env.currentCombatServerMode=()=>env.modeOverride;
 env.flushCloud=async()=>{env.flushes++;return env.flushOk};
 env.loadCloud=async()=>{env.reloads++;env.modeOverride='server'};
 env.cloud={rpc:async(name,args)=>{env.calls.push({name,args});if(typeof env.reply==='function')return env.reply();if(env.reply instanceof Error)throw env.reply;return env.reply}};
 vm.createContext(env);
 vm.runInContext(code+'\n;this.go=combatRolloutActivate;',env);
 return env;
}
let passed=0;const t=async(n,f)=>{await f();passed++;console.log('PASS',n)};
(async()=>{
await t('1 전환 성공: 저장 먼저, 버전 4.1.0과 현재 저장 번호 전송, 서버 모드로 다시 불러옴',async()=>{const e=makeEnv();
 assert.equal(await e.go('U1'),true);assert.equal(e.flushes,1);assert.equal(e.calls[0].name,'aiu_activate_my_combat_server');
 assert.deepEqual({...e.calls[0].args},{p_client_version:'4.1.0',p_expected_version:70});assert.equal(e.reloads,1);assert.equal(e.cloudStatus,'서버 전투로 전환 완료')});
await t('2 스위치 꺼짐: 아무 변화 없음',async()=>{const e=makeEnv({reply:{data:{activated:false,reason:'rollout_disabled'},error:null}});
 assert.equal(await e.go('U1'),false);assert.equal(e.reloads,0)});
await t('3 서버에 함수가 없음(옛 서버): 조용히 기존 방식 유지',async()=>{const e=makeEnv({reply:{data:null,error:{code:'PGRST202',message:'not found'}}});
 assert.equal(await e.go('U1'),false);assert.equal(e.reloads,0)});
await t('4 네트워크 끊김: 오류를 삼키고 기존 방식 유지',async()=>{const e=makeEnv({reply:new Error('Failed to fetch')});
 assert.equal(await e.go('U1'),false);assert.equal(e.reloads,0);assert.equal(e.cloudStatus,'Failed to fetch')});
await t('5 저장 실패: 서버 호출 안 함',async()=>{const e=makeEnv({flushOk:false});
 assert.equal(await e.go('U1'),false);assert.equal(e.calls.length,0)});
await t('6 이미 서버 모드: 호출 안 함',async()=>{const e=makeEnv({modeOverride:'server'});
 assert.equal(await e.go('U1'),false);assert.equal(e.flushes,0);assert.equal(e.calls.length,0)});
await t('7 전투 중(메뉴 아님): 호출 안 함',async()=>{const e=makeEnv({mode:'play'});
 assert.equal(await e.go('U1'),false);assert.equal(e.calls.length,0)});
await t('8 다른 작업 진행 중: 호출 안 함',async()=>{for(const k of ['researchBusy','shopBusy','developmentBusy','missionClaimBusy','personnelIdentityBusy','agentGrowthBusy','authBusy','runAuditStarting']){const e=makeEnv({[k]:true});
 assert.equal(await e.go('U1'),false,k);assert.equal(e.calls.length,0,k)}});
await t('9 그 사이 계정이 바뀜: 다시 불러오지 않음',async()=>{const e=makeEnv();e.reply=()=>{e.cloudUser={id:'U2'};return {data:{activated:true,already:false},error:null}};
 assert.equal(await e.go('U1'),false);assert.equal(e.reloads,0)});
await t('10 이미 전환된 계정(already): 다시 불러오지 않음',async()=>{const e=makeEnv({reply:{data:{activated:true,already:true},error:null}});
 assert.equal(await e.go('U1'),false);assert.equal(e.reloads,0)});
await t('11 동시에 두 번 불려도 서버 호출은 한 번',async()=>{let release;const e=makeEnv();e.reply=()=>new Promise(r=>{release=()=>r({data:{activated:false,reason:'rollout_disabled'},error:null})});
 const p1=e.go('U1');await new Promise(r=>setImmediate(r));const r2=await e.go('U1');release();await p1;assert.equal(r2,false);assert.equal(e.calls.length,1)});
await t('12 연결 충돌 상태: 호출 안 함',async()=>{const e=makeEnv({cloudConflict:true});
 assert.equal(await e.go('U1'),false);assert.equal(e.calls.length,0)});
console.log(`\n${passed}/12 통과`);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
