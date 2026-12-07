import asyncio,json,sys
from playwright.async_api import async_playwright
AG='vesper requiem judge ironside aegis blackbox ghost reaper oracle eclipse bolt phantom titan exorcist'.split()
BASE=[('rifle','정밀 사격'),('shield','방패 충격'),('halo','광휘 파동'),('scan','탐지 파동'),('break','파쇄 강타'),('echo','반향 파동'),('anchor','닻 강타'),('bolt','연쇄 번개'),('blade','차원 검격'),('gravity','중력구체'),('fire','화염탄'),('ice','빙결 파동')]
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844});await pg.add_init_script('window.__noAuto=true')
    await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(8000)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    await pg.evaluate("""async()=>{visual.sound=false;stageIndex=0;operationMode='campaign';await start();p.maxHp=p.hp=1e9;window.SK=window.AIU_SKILL_FX;
      const d0=window.damage;window.__hits=[];window.damage=function(e,n,c,o){if(e&&e.x!==undefined)window.__hits.push({x:e.x-p.x,y:e.y-p.y,n});return d0.apply(this,arguments)};
      window.__grid=()=>{for(const q of ['#skLab','#fuLab'])document.querySelector(q)?.style.setProperty('display','none');enemies.length=0;SK.list.length=0;for(let i=0;i<60;i++){try{addEnemy()}catch(_){}}
        let k=0;for(let gy=-5;gy<=5;gy++)for(let gx=-4;gx<=4;gx++){const e=enemies[k++];if(!e)break;e.x=p.x+gx*70+(gy%2?35:0);e.y=p.y+gy*62;e.hp=e.maxHp=1e7;e.speed=0;e.spd=0}enemies.length=Math.min(enemies.length,k);window.__hits=[]}}""")
    out={}
    for a in AG:
      for lv in (1,4):
        await pg.evaluate(f"()=>{{SK.labFree=true;p.weapons={{}};p.fusions={{}};__grid();window.__sgCast['{a}']({lv})}}")
        await pg.wait_for_timeout(2600)
        out[f'{a}_{lv}']=await pg.evaluate("()=>window.__hits")
    for bid,bt in BASE:
      await pg.evaluate(f"()=>{{SK.labFree=false;const b=[...document.querySelectorAll('#skLab button')].find(b=>b.textContent==='{bt}');b&&b.click();p.cooldowns['{bid}']=99;__grid()}}")
      await pg.evaluate(f"()=>{{window.__hits=[];p.cooldowns['{bid}']=0}}")
      await pg.wait_for_timeout(1500)
      await pg.evaluate(f"()=>{{p.cooldowns['{bid}']=99}}")
      await pg.wait_for_timeout(1200)
      out['base_'+bid]=await pg.evaluate("()=>window.__hits")
    json.dump(out,open('/tmp/meas.json','w'))
    await b.close()
asyncio.run(m())
