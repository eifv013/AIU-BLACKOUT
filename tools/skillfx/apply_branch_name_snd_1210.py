"""2026-12-10 (1) 갈래를 고른 뒤 성장 선택지, 스킬 목록에 기본 스킬 이름 대신 갈래 이름이 나오게(weaponName)
(2) 요원 갈래 효과음: 시전 순간이 아니라 실제로 맞는 순간(kPush 피해)에 기본 스킬 소리가 나게. 여러 번 실행해도 같은 결과."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    if b in s:return
    assert s.count(a)==cnt,(a[:60],s.count(a));s=s.replace(a,b)
# (1) 이름
rep("function weaponName(id){let a=AGENTS[agentIndex];return p?.evolved[id]?evolutionBranchName(id,p.traitsChosen?.[id],a):a.weapon===id?a.signature.name:WEAPONS[id].name}",
    "function weaponName(id){let a=AGENTS[agentIndex];const ti=p?.traitsChosen?.[id];/*2026-12-10 갈래 고른 뒤엔 갈래 이름*/return p?.evolved[id]?evolutionBranchName(id,ti,a):(ti!==undefined&&SKILL_TRAITS[id]?.[ti])?SKILL_TRAITS[id][ti][0]:a.weapon===id?a.signature.name:WEAPONS[id].name}")
# (2) 효과음 꼬리표
rep("function add(o){SK.stats[o.k]=(SK.stats[o.k]||0)+1;","function add(o){if(window.__brTag&&!o.snd)o.snd=window.__brTag;SK.stats[o.k]=(SK.stats[o.k]||0)+1;")
rep("R.kLater=(c,o)=>{if(!o.done){o.done=1;try{o.fn()}catch(_){}}};","R.kLater=(c,o)=>{if(!o.done){o.done=1;const _bt=window.__brTag;window.__brTag=o.snd||null;try{o.fn()}catch(_){}window.__brTag=_bt}};")
rep("{o.hit=1;try{damage(o.e,","{o.hit=1;if(o.snd)try{window.__fxHitSnd&&window.__fxHitSnd(o.snd)}catch(_){}try{damage(o.e,")
rep("window.__sgPow*=abr.mul?.[ti]||1;window.__agBr[abr.fx[ti]](lvv)}",
    "window.__sgPow*=abr.mul?.[ti]||1;window.__brTag={k:SIGNATURE_AUDIO[agent.id]||id,evo:!!evo};window.__brCastNow=1;try{window.__agBr[abr.fx[ti]](lvv)}finally{window.__brTag=null}}")
rep("function signatureAttack(agent,id,target,power,r,m,evo){","function signatureAttack(agent,id,target,power,r,m,evo){window.__brCastNow=0;")
rep("if(sig){skillSound(SIGNATURE_AUDIO[AGENTS[agentIndex].id]||id,evo);",
    "if(sig){if(!window.__brCastNow)skillSound(SIGNATURE_AUDIO[AGENTS[agentIndex].id]||id,evo);")
rep("function skillSound(id,evolved=false,fused=false,awakened=false){",
    "/*2026-12-10 요원 갈래: 맞는 순간 소리(한 시전에 0.12초 간격, 전체 0.06초 간격)*/let __hitSndAt=-9;window.__fxHitSnd=b=>{if(!audio)return;const t=audio.currentTime;if(t-(b.last??-9)<.12||t-__hitSndAt<.06)return;b.last=__hitSndAt=t;skillSound(b.k,b.evo)};\nfunction skillSound(id,evolved=false,fused=false,awakened=false){")
open(P,'w',encoding='utf-8').write(s);print('ok')
