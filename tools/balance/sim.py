# 실제 출격을 빨리 감기로 돌려 처치 속도와 보스 처치 시간을 재는 측정기
# 사용: python3 sim.py '[[스테이지,난이도,"성장단계","요원"],...]' 결과파일   (성장단계: new / mid / max)
import asyncio,json,sys
from playwright.async_api import async_playwright
JS=r"""
async([stage,diff,preset,agent])=>{
 const lv={new:0,mid:.5,max:1}[preset];
 agentIndex=Math.max(0,AGENTS.findIndex(a=>a.id===agent));const A=AGENTS[agentIndex];
 if(!progression.owned.includes(A.id))progression.owned.push(A.id);progression.selectedAgent=A.id;
 stageIndex=stage;diffIndex=diff;operationMode='campaign';try{stageOpen=()=>true}catch(_){}
 // 성장 단계 적용: 프로필 강화, 기본 연구, 고급 연구, 본부 시설, 고유 무기 개조, 요원 특성
 const R=n=>Math.round(n*lv);
 profile.damage=R(10);profile.health=R(10);profile.speed=R(10);
 for(const k of ['magnet','recovery','xpBoost','coolBoost','rangeBoost','bossDamage','eliteDamage'])progression[k]=R(10);
 progression.armor=R(15);progression.codexDamage=R(100);progression.codexHp=R(50);progression.startingXp=0;
 progression.advancedResearch={};for(const r of ADV_RESEARCH)progression.advancedResearch[r[1]]=R(r[4]);
 progression.hqFacilities={};for(const f of HQ_FACILITIES)progression.hqFacilities[f[0]]=R(f[4]);
 progression.armory={};{const o=armoryOptions(A),L={};for(const x of o)L[x.id]=R(ARMORY_MAX);progression.armory[A.id]={levels:L,selected:lv>0?String(o[0].id):null}}
 progression.personnelTrees={};{const n=personnelNodes(A).map(x=>x.id),u=n.slice(0,Math.round(n.length*lv));progression.personnelTrees[A.id]={unlocked:u,equipped:u.slice(0,PERSONNEL_CAP)}}
 visual.autoLevel=true;visual.sound=false;
 await start();
 const dur=missionDuration(),out={stage,diff,preset,agent,dur,name:STAGES[stage].name,maxHp:Math.round(p.maxHp),dmg:+(p.damage/CONFIG.damage).toFixed(2),bossKill:[],bossSpawn:[],kills:[],taken:0,stuck:0};
 const raf=()=>new Promise(r=>requestAnimationFrame(r));
 let lastBoss=null,guard=0,nextMark=60,t0=performance.now();
 while(time<dur+90&&!finalKilled){
  if(mode!=='play'){ // 레벨업, 상자 같은 선택 창: 자동 성장이 처리할 틈을 주고, 안 되면 첫 선택지를 고름
   out.modes=out.modes||{};out.modes[mode]=(out.modes[mode]||0)+1;if(performance.now()-t0>(window.__cap||260000)){out.stuck='timeout@'+mode;break}
   await raf();if(mode!=='play'){const P=document.querySelector('#panel'),bs=[...P.querySelectorAll('button:not([disabled])')],conf=bs.find(b=>b.textContent.includes('확정')),picked=P.innerText.includes('선택됨');if(mode==='level'){document.querySelector('#panel .growthGuidePopup')?.remove();const cards=bs.filter(b=>b.isConnected&&!/^(진화|융합|각성)$/.test(b.textContent.trim())&&!/건너뛰기|봉인|재추첨|새로|다시|교체|잠금|닫기|전체 도감/.test(b.textContent)),b=cards.find(b=>b.textContent.includes('자동 선택'))||cards.find(b=>b.textContent.includes('피해'))||cards[0];if(b)b.click();const m0=performance.now();while(mode==='level'&&performance.now()-m0<2500)await raf()}else if(conf)conf.click();else{const free=bs.filter(b=>!b.textContent.includes('선택됨')),b=free.find(b=>b.textContent.includes('피해'))||free[0];if(b)b.click()}await raf();guard++;if(guard>3000){out.stuck=mode;out.panel=document.querySelector('#panel').innerText.slice(0,300);out.btns=[...document.querySelectorAll('#panel button')].map(b=>b.textContent.trim().slice(0,20)+(b.disabled?'(off)':''));break}}
   continue}
  const hp0=p.hp;
  for(let i=0;i<20&&mode==='play'&&!finalKilled;i++){const h0=p.hp;update(1/30);if(p.hp<h0){out.taken+=h0-p.hp;p.hp=p.maxHp}
   if(boss&&boss!==lastBoss){lastBoss=boss;out.bossSpawn.push(Math.round(time));(out.bossHp=out.bossHp||[]).push(Math.round(boss.maxHp))}
   if(lastBoss&&lastBoss.hp<=0&&out.bossKill.length<out.bossSpawn.length)out.bossKill.push(Math.round(time))}
  p.hp=p.maxHp; // 죽지 않게 두고 받은 피해만 더함(서 있기만 하므로 참고용)
  if(time>=nextMark){out.kills.push(kills);nextMark+=60}
  if(performance.now()-t0>(window.__cap||260000)){out.stuck='timeout@'+mode;break}
 }
 if(finalKilled&&out.bossKill.length<out.bossSpawn.length)out.bossKill.push(Math.round(time));
 out.end=Math.round(time);out.bossLeft=lastBoss&&lastBoss.hp>0?+(lastBoss.hp/lastBoss.maxHp).toFixed(3):0;out.dps=out.bossKill.map((k,i)=>Math.round((out.bossHp[i]||0)/Math.max(1,k-out.bossSpawn[i])));out.win=!!finalKilled;out.totalKills=kills;out.level=p.level;out.taken=Math.round(out.taken);
 out.weapons=Object.entries(p.weapons).map(([k,v])=>k+v+(p.evolved[k]?'E':'')).join(' ');out.fusions=Object.keys(p.fusions||{}).join(' ');out.passives=Object.entries(p.passives||{}).map(([k,v])=>k+v).join(' ');out.died=out.died||0;out.real=Math.round((performance.now()-t0)/1000);
 return out}
"""
async def newpage(b):
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    await pg.goto('http://localhost:8823/index.html');await pg.wait_for_timeout(6000)
    await pg.get_by_text('로컬 테스트 플레이').click();await pg.wait_for_timeout(2000);return pg
async def main():
    jobs=json.loads(sys.argv[1]);outf=sys.argv[2];res=[]
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await newpage(b);n=0
        for job in jobs:
            n+=1
            if n%25==0:
                await pg.close();pg=await newpage(b)
            try:r=await asyncio.wait_for(pg.evaluate(JS,job),timeout=200)
            except Exception as e:
                r={'job':job,'error':str(e)[:200]};await pg.close();pg=await newpage(b)
            res.append(r);print(json.dumps(r,ensure_ascii=False)[:400],flush=True);json.dump(res,open(outf,'w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
