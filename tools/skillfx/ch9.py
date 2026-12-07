import asyncio,sys
from playwright.async_api import async_playwright
ALL={'sevo':("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='방패 충격');b&&b.click();SK.trait(1);const e=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='진화');e&&e.click();p.cooldowns.shield=99}","shield"),'bulwark':("()=>{SK.labFusion('bulwark',false);p.cooldowns.bulwark=99}","bulwark"),'sanctum3':("()=>{SK.labFusion('sanctum3',false);p.cooldowns.sanctum3=99}","sanctum3"),'eternal':("()=>{SK.labFusion('bulwark',true);p.cooldowns.bulwark=99}","bulwark"),'evo':("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='정밀 사격');b&&b.click();SK.trait(1);const e=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='진화');e&&e.click();p.cooldowns.rifle=99}","rifle"),
'rail':("()=>{SK.labFusion('rail',false);p.cooldowns.rail=99}","rail"),
'quasar':("()=>{SK.labFusion('quasar',false);p.cooldowns.quasar=99}","quasar"),
'ragnarok':("()=>{SK.labFusion('rail',true);p.cooldowns.rail=99}","rail")}

for tr in (0,1,2):
  ALL['ievo%d'%tr]=("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='빙결 파동');b&&b.click();SK.trait(%d);const e=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='진화');e&&!e.classList.contains('on')&&e.click();p.cooldowns.ice=99}"%tr,"ice")
ALL['zero']=("()=>{SK.labFusion('zero',false);p.cooldowns.zero=99}","zero")
ALL['cryos']=("()=>{SK.labFusion('cryos',false);p.cooldowns.cryos=99}","cryos")
ALL['entropy']=("()=>{SK.labFusion('cryos',true);p.cooldowns.cryos=99}","cryos")

ALL['infernal']=("()=>{SK.labFusion('infernalblade',false);p.cooldowns.infernalblade=99}","infernalblade")
ALL['thermite']=("()=>{SK.labFusion('thermite',false);p.cooldowns.thermite=99}","thermite")
ALL['apocalypse']=("()=>{SK.labFusion('thermite',true);p.cooldowns.thermite=99}","thermite")
for tr in (0,1,2):
  ALL['bevo%d'%tr]=("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='차원 검격');b&&b.click();SK.trait(%d);const e=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='진화');e&&!e.classList.contains('on')&&e.click();p.cooldowns.blade=99}"%tr,"blade")
  ALL['fevo%d'%tr]=("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='화염탄');b&&b.click();SK.trait(%d);const e=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='진화');e&&!e.classList.contains('on')&&e.click();p.cooldowns.fire=99}"%tr,"fire")
for v in ['JL1','JL2','JL3','JL4','JM1','JM2','JM3','JS1','JS2','JS3','JC1','JC2','JC3']:ALL['f'+v]=("()=>{SK.labFree=true;p.weapons={};p.fusions={};p.flameStream=null;window.__flq='%s'}"%v,'none')
for v in 'ABCDEFGHIJ':ALL['f'+v]=("()=>{SK.labFree=true;p.weapons={};p.fusions={};p.flameStream=null;window.__flq='%s'}"%v,"none")
ALL['flameNow']=("()=>{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='화염방사');b&&b.click();p.cooldowns.flame=99;window.__flq=null}","flame")
for v in 'ABCDEFGHIJXR':
  ALL['h%s1'%v]=("()=>{window.HELLV='%s';SK.labFusion('infernalblade',false);p.cooldowns.infernalblade=99}"%v,"infernalblade")
  ALL['h%s2'%v]=("()=>{window.HELLV='%s';SK.labFusion('thermite',false);p.cooldowns.thermite=99}"%v,"thermite")
  ALL['h%s3'%v]=("()=>{window.HELLV='%s';SK.labFusion('thermite',true);p.cooldowns.thermite=99}"%v,"thermite")
for v in 'ABC':ALL['h'+v]=("()=>{window.HELLV='%s';SK.labFusion('infernalblade',false);p.cooldowns.infernalblade=99}"%v,"infernalblade")
import os
TS=[float(x) for x in os.environ.get('TS','.2,.45,.75,1.05,1.4,1.8,2.2').split(',')]
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(9000)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    await pg.evaluate("async()=>{visual.sound=false;stageIndex=0;operationMode='campaign';await start();p.maxHp=p.hp=1e9;window.SK=window.AIU_SKILL_FX}")
    await pg.wait_for_timeout(800)
    for name in sys.argv[1].split(','):
      setup,cd=ALL[name]
      await pg.evaluate(setup)
      await pg.evaluate("""()=>{for(const q of ['#skLab','#fuLab'])document.querySelector(q)?.style.setProperty('display','none');enemies.length=0;hazards.length=0;SK.list.length=0;SK.parts.length=0;for(let i=0;i<26;i++){try{addEnemy()}catch(_){}}enemies.forEach((e,i)=>{const a=Math.random()*6.283,d=70+Math.random()*200;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d;e.hp=e.maxHp=1e7;e.speed=0;e.spd=0})}""")
      if name[0]=='h':await pg.evaluate("()=>{enemies.forEach((e,i)=>{if(i<10){e.x=p.x+10+Math.random()*110;e.y=p.y-50-Math.random()*80}else{const a=Math.random()*6.283,d=260+Math.random()*120;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d}})}")
      await pg.wait_for_timeout(400)
      # 시전 순간을 잡음: 쿨타임을 풀고 목록이 생길 때까지 기다린 뒤 그 시각을 0으로
      await pg.evaluate(f"""async()=>{{SK.list.length=0;p.cooldowns['{cd}']=0;if(window.__flq)window.__flCast[window.__flq]();const t0=performance.now();while(!SK.list.some(o=>o.k!=='hit')&&performance.now()-t0<3000)await new Promise(r=>requestAnimationFrame(r));window.__c0=SK.clock}}""")
      for k,t in enumerate(TS):
        await pg.evaluate(f"""async()=>{{const F=window.AIU_COMBAT_FX;F.stopUntil=0;while(SK.clock-window.__c0<{t})await new Promise(r=>requestAnimationFrame(r));F.stopUntil=performance.now()+60000}}""")
        await pg.wait_for_timeout(120)
        await pg.screenshot(path=f'/tmp/ch/{name}_{k}.png')
      await pg.evaluate(f"()=>{{window.AIU_COMBAT_FX.stopUntil=0;p.cooldowns['{cd}']=99}}")
      await pg.wait_for_timeout(1800)
    await b.close()
asyncio.run(main())
