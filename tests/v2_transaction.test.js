// 20F-5F 게임 코드 V2 거래 함수 단위 테스트 (node tests/v2_transaction.test.js)
// docs/index.html에서 V2 공통 함수 구간을 그대로 잘라 와서, 가짜 서버(cloud.rpc)로 동작을 확인한다.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const a=html.indexOf('// ===== 20F-5F:'),b=html.indexOf('async function serverResearch(');
assert(a>0&&b>a,'V2 함수 구간을 찾지 못함');
const helpers=html.slice(a,b);

function makeEnv(){
 const store={};
 const env={
  store,calls:[],queue:[],
  localGet:k=>store[k]??null, localPut:(k,v)=>{store[k]=v},
  cloudUser:{id:'U1'},cloudReady:true,cloudConflict:false,cloudVersion:63,cloudDirty:true,mode:'menu',
  modeOverride:'server',applied:null,
  validCloudSave:x=>!!(x&&x.profile&&x.progression),
  crypto:{randomUUID:(()=>{let n=0;return()=>'req-'+(++n)})()},
  performance:{now:()=>1e9},
 };
 env.cloud={rpc:async(name,args)=>{env.calls.push({name,args});const r=env.queue.shift();if(typeof r==='function')return r(name,args);return r}};
 env.currentCombatServerMode=()=>env.modeOverride;
 env.applySave=x=>{env.applied=x};
 for(const k of ['agentGrowthBusy','researchBusy','shopBusy','developmentBusy','missionClaimBusy','personnelIdentityBusy','authBusy','combatFinishPending','combatFinishSending','serverRecoveryBlocked','runAuditStarting'])env[k]=false;
 vm.createContext(env);
 vm.runInContext(helpers+'\n;this.api={v2Transaction,v2TxPending,v2RecoverAll,v2TxAnyPending};',env);
 // 함수들이 전역 변수(cloudVersion 등)를 직접 바꾸므로 컨텍스트 값을 읽어 확인한다.
 return env;
}
const save=v=>({profile:{credits:1},progression:{owned:['a'],records:[],v}});
const ok=(v,dup=false)=>({data:{success:true,duplicate:dup,save_data:save(v),save_version:v},error:null});
let passed=0;const t=async(name,fn)=>{await fn();passed++;console.log('PASS',name)};

(async()=>{
await t('1 새 요청 성공: 버전 +1 반영, 보관 기록 삭제',async()=>{const e=makeEnv();e.queue.push(ok(64));
 const x=await e.api.v2Transaction('shop',{product:'free',period:'2026-12-01'});
 assert.equal(x.save_version,64);assert.equal(e.cloudVersion,64);assert.equal(e.cloudDirty,false);
 assert.equal(e.api.v2TxPending('shop'),null);assert.equal(e.calls[0].name,'aiu_shop_purchase_v2');
 assert.equal(e.calls[0].args.p_expected_version,63);assert.equal(e.calls[0].args.p_request,'req-1')});

await t('2 연결 끊김: 기록 유지 후 같은 번호로 재전송, 중복 응답 수용',async()=>{const e=makeEnv();
 e.queue.push({data:null,error:{message:'TypeError: Failed to fetch',code:''}});
 await assert.rejects(e.api.v2Transaction('research',{action:'start',research_id:'x',target_slot:null,boost_rate:null}));
 assert.ok(e.api.v2TxPending('research'),'기록이 남아야 함');
 e.cloudVersion=64; // 다른 경로로 최신 버전을 받은 상황
 e.queue.push(ok(64,true));
 const x=await e.api.v2Transaction('research',{action:'start',research_id:'x',target_slot:null,boost_rate:null});
 assert.equal(x.duplicate,true);assert.equal(e.calls[1].args.p_request,e.calls[0].args.p_request,'같은 요청 번호');
 assert.equal(e.calls[1].args.p_expected_version,63,'처음 버전 그대로');assert.equal(e.api.v2TxPending('research'),null)});

await t('3 서버 거부(P0001): 처리 안 됨이 확실하므로 기록 삭제',async()=>{const e=makeEnv();
 e.queue.push({data:null,error:{message:'Insufficient currency',code:'P0001'}});
 await assert.rejects(e.api.v2Transaction('shop',{product:'heal',period:'2026-12-01'}),e=>/Insufficient currency/.test(e.message));
 assert.equal(e.api.v2TxPending('shop'),null)});

await t('4 다른 내용의 이전 요청이 남아 있으면 먼저 확인하고 새 요청은 보내지 않음',async()=>{const e=makeEnv();
 e.queue.push({data:null,error:{message:'timeout',code:''}});
 await assert.rejects(e.api.v2Transaction('mission',{category:'daily',reward:'kills',period:'2026-12-01'}));
 e.queue.push(ok(64,false));
 await assert.rejects(e.api.v2Transaction('mission',{category:'daily',reward:'bosses',period:'2026-12-01'}),/이전 임무 보상 요청 결과/);
 assert.equal(e.calls.length,2);assert.equal(e.calls[1].args.p_reward,'kills','이전 요청을 재전송');
 assert.equal(e.api.v2TxPending('mission'),null)});

await t('5 상태 조회 중 남은 요청이 있으면 그 결과로 대신(오류 없음)',async()=>{const e=makeEnv();
 e.queue.push({data:null,error:{message:'net',code:''}});
 await assert.rejects(e.api.v2Transaction('research',{action:'start',research_id:'y',target_slot:null,boost_rate:null}));
 e.queue.push(ok(64,true));
 const x=await e.api.v2Transaction('research',{action:'status',research_id:null,target_slot:null,boost_rate:null},true);
 assert.equal(x.save_version,64);assert.equal(e.calls[1].args.p_action,'start')});

await t('6 상태 조회는 기기에 기록하지 않음',async()=>{const e=makeEnv();e.queue.push({data:null,error:{message:'net',code:''}});
 await assert.rejects(e.api.v2Transaction('research',{action:'status'},true));assert.equal(e.api.v2TxPending('research'),null)});

await t('7 비정상 응답(버전 +2) 거부, 기록 유지',async()=>{const e=makeEnv();e.queue.push(ok(65,false));
 await assert.rejects(e.api.v2Transaction('development',{action:'start',kind:'hq',agent:'',id:'command',method:''}),/서버 응답을 확인하지 못했습니다/);
 assert.ok(e.api.v2TxPending('development'));assert.equal(e.applied,null,'저장 적용 안 함')});

await t('8 중복 응답인데 버전이 요청보다 낮으면 거부',async()=>{const e=makeEnv();e.queue.push(ok(60,true));
 await assert.rejects(e.api.v2Transaction('shop',{product:'free',period:'d'}))});

await t('9 요청 중 계정이 바뀌면 중단하고 저장 적용 안 함',async()=>{const e=makeEnv();
 e.queue.push(()=>{e.cloudUser={id:'U2'};return ok(64)});
 await assert.rejects(e.api.v2Transaction('shop',{product:'free',period:'d'}),/계정이 바뀌어/);assert.equal(e.applied,null)});

await t('10 일반(레거시) 계정은 V2를 쓰지 않음',async()=>{const e=makeEnv();e.modeOverride='legacy';
 await assert.rejects(e.api.v2Transaction('shop',{product:'free',period:'d'}));assert.equal(e.calls.length,0)});

await t('11 메뉴 진입 자동 복구: 남은 요청 모두 확인',async()=>{const e=makeEnv();
 e.store['aiu-v2-tx:U1:shop']=JSON.stringify({request:'r-s',version:63,payload:{product:'free',period:'d'}});
 e.store['aiu-v2-tx:U1:mission']=JSON.stringify({request:'r-m',version:64,payload:{category:'daily',reward:'kills',period:'d'}});
 e.queue.push(ok(64,true),ok(65,true));
 assert.equal(await e.api.v2RecoverAll(),true);assert.equal(e.api.v2TxAnyPending(),false);
 assert.deepEqual(e.calls.map(c=>c.args.p_request),['r-s','r-m'])});

await t('12 다른 작업 진행 중에는 자동 복구하지 않음',async()=>{const e=makeEnv();e.shopBusy=true;
 e.store['aiu-v2-tx:U1:shop']=JSON.stringify({request:'r',version:63,payload:{}});
 assert.equal(await e.api.v2RecoverAll(),false);assert.equal(e.calls.length,0)});

console.log(`\n${passed}/12 통과`);
})().catch(err=>{console.error('FAIL',err);process.exit(1)});
