"""스킬 피해 측정(2026-12-16). 화면은 그리지 않고 게임 계산(update)만 24초 돌려 초당 피해를 잰다.
조건: 서 있는 적 1 / 8 / 30마리. 요원은 한 명(프로스트)으로 고정, 본부 성장과 전술 모듈은 0.
단계: 기본 Lv1, 갈래 3개 × (Lv8, 진화), 융합 Lv1/Lv5, 각성 Lv1/Lv5.  사용: python3 dps1216.py <나눔 번호> <전체 나눔 수>"""
import asyncio,json,sys
from playwright.async_api import async_playwright
SETUP=r"""
window.__balArm=(s)=>{const id=s.id;p.weapons={};p.mods={};p.cooldowns={};p.traitsChosen={};p.evolved={};p.fusions={};p.fusionMods={};p.fusionInherited={};p.awakened={};p.locked={};
 if(s.kind==='basic'){p.weapons[id]=s.lv||1;p.mods[id]={};p.cooldowns[id]=0;if(s.branch!=null){p.traitsChosen[id]=s.branch;if(s.evo)p.evolved[id]=true}}
 else{const base=s.kind==='awake'?FUSIONS[id].origin127:id,f=FUSIONS[base];for(const [w,t] of [[f.a,f.ta||0],[f.b,f.tb||0]]){p.weapons[w]=8;p.mods[w]={};p.traitsChosen[w]=t;p.evolved[w]=true}
  let inh;try{inh={...inheritFusion(base,f),branches:[f.ta||0,f.tb||0]}}catch(e){inh={damage:1,range:1,cool:1,extra:0,duration:0,pull:0,branches:[f.ta||0,f.tb||0]};window.__inhErr=String(e)}
  p.weapons={};p.mods={};p.traitsChosen={};p.evolved={};
  if(s.kind==='fusion'){p.fusions[base]=s.lv||1;p.fusionMods[base]={};p.fusionInherited[base]=inh;p.cooldowns[base]=0}
  else{if(!s.alone){p.fusions[base]=5;p.fusionMods[base]={};p.fusionInherited[base]=inh;p.cooldowns[base]=0}p.fusionInherited[id]={...inh};p.fusionMods[id]={};p.fusions[id]=3;p.awakened[id]=s.alv||1;p.cooldowns[id]=0}}
 p.nextAw127=0;p.lastAw127={};p.focusQueue127=[];p.crit=0;p.level=40;p.next=1e12;p.hp=p.maxHp=1e12;visual.autoLevel=false};
window.__balSpots=n=>{const o=[];if(n===1)return [[0,85]];if(n===8)return [[-.7,85],[.7,85],[Math.PI-.7,85],[Math.PI+.7,85],[0,125],[Math.PI,125],[Math.PI/2,105],[-Math.PI/2,115]];for(let i=0;i<n;i++)o.push([i*2.399963,45+Math.sqrt(i/n)*150]);return o};
window.__balDum=(S)=>{p.hp=p.maxHp;for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].dummy)enemies.splice(i,1);try{if(Array.isArray(hazards))hazards.length=0}catch(_){}try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{boss=null}catch(_){}try{gems.length=0}catch(_){}try{chests.length=0}catch(_){}
 S.forEach(([a,r],k)=>{let e=enemies.find(q=>q.dummy===k+1);const ax=p.x+Math.cos(a)*r,ay=p.y+Math.sin(a)*r*.8;if(!e){e=addEnemy({type:window.__balType||'normal',angle:a,radius:r});if(!e)return;e.dummy=k+1;e.x=ax;e.y=ay;e.maxHp=1e12;e.hp=1e12}e.speed=0;e.specialCd=1e9;e.contactScale=0;e.shield=0;if(e.hp<=0)e.hp=e.maxHp;e.x+=(ax-e.x)*.3;e.y+=(ay-e.y)*.3})};
window.__balStart=(agent)=>{try{loginMenu=function(){}}catch(_){};const b=document.getElementById('aiuBoot');if(b)b.remove();progression.owned=AGENTS.map(a=>a.id);progression.selectedAgent=agent;agentIndex=AGENTS.findIndex(a=>a.id===agent);menu();setup();agentIndex=AGENTS.findIndex(a=>a.id===agent);start();try{visual.numbers=false;visual.shake=false;visual.sound=false}catch(_){} };
window.__balRun=(s,n,secs,typ)=>{window.__balType=typ||'normal';try{operationMode='endless'}catch(_){}for(const k in p.cooldowns)p.cooldowns[k]=1e9;for(let i=0;i<100;i++){if(mode!=='play'){try{mode='play'}catch(_){}}__step(1000/60)}try{fx.length=0;particles.length=0;if(typeof SK!=='undefined'&&SK.list)SK.list.length=0}catch(_){}try{time=20;p.extract=null;p.down=null;kills=0}catch(_){}__balArm(s);enemies.length=0;try{fx.length=0;particles.length=0}catch(_){}const S=__balSpots(n);__balDum(S);for(let i=0;i<30;i++){__step(1000/60);if(i%3===0)__balDum(S)}__balArm(s);for(const e of enemies)if(e.dummy)e.hp=e.maxHp;const t0=time;let st=0;while(time-t0<secs&&st<secs*70){if(mode!=='play'){try{mode='play'}catch(_){}}if(window.__fast){window.__vt+=1000/60;update(1/60)}else __step(1000/60);st++;if(st%3===0)__balDum(S)}let d=0;for(const e of enemies)if(e.dummy)d+=e.maxHp-e.hp;return Math.round(d/Math.max(.5,time-t0))};window.__balWarm=()=>{__balArm({kind:'basic',id:'rifle',lv:1});const S=__balSpots(8);let n=0;while(n<1500&&!(p.cooldowns.rifle>0)){__balDum(S);__step(1000/60);n++}return n};0
"""
async def main():
    K=int(sys.argv[1]);N=int(sys.argv[2]);OUT=f'/home/claude/work/bal/dps{sys.argv[3] if len(sys.argv)>3 else ""}_{K}.json'
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=0.2)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:160],flush=True))
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(6000)
        await pg.evaluate(SETUP);await pg.evaluate("()=>window.__balStart('frost')");await pg.wait_for_timeout(2500);await pg.evaluate("()=>window.__virt(true)");print("warm",await pg.evaluate("()=>window.__balWarm()"),flush=True)
        await pg.evaluate("v=>{window.__only=v}",sys.argv[3] if len(sys.argv)>3 else "")
        specs=await pg.evaluate("""()=>{const o=[];if(!window.__only)for(const id of Object.keys(SKILL_TRAITS)){o.push(['기본',id,WEAPONS[id].name,'Lv1',{kind:'basic',id,lv:1}]);for(let b=0;b<3;b++){const bn=(SKILL_TRAITS[id][b]||[])[0]||('갈래'+(b+1));o.push(['Lv8',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b}]);o.push(['진화',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b,evo:true}])}}
          for(const [id,f] of Object.entries(FUSIONS)){if(f.origin127){{o.push(['각성+융합5',id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv:1}]);o.push(['각성만',id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv:1,alone:true}])}}else if(window.__only!=='aw'){o.push(['융합1',id,f.name,'',{kind:'fusion',id,lv:1}]);o.push(['융합5',id,f.name,'',{kind:'fusion',id,lv:5}])}}return o}""")
        res=[];await pg.evaluate("()=>window.__balRun({kind:'basic',id:'rifle',lv:1},1,3)")
        for i,sp in enumerate(specs):
            if i%N!=K:continue
            row=[]
            for n in (1,8,30):
                try:row.append(await pg.evaluate("([s,n])=>window.__balRun(s,n,16)",[sp[4],n]))
                except Exception as ex:row.append(-1);print('FAIL',sp[1],str(ex)[:120],flush=True)
            res.append(sp[:4]+[row]);print(i,sp[0],sp[1],sp[2],sp[3],row,flush=True)
            if len(res)%10==0:json.dump(res,open(OUT,'w'),ensure_ascii=False)
        json.dump(res,open(OUT,'w'),ensure_ascii=False);await b.close()
asyncio.run(main())
