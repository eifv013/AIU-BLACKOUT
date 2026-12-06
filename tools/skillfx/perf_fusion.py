import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(9000)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    await pg.evaluate("async()=>{visual.sound=false;stageIndex=0;operationMode='campaign';await start();p.maxHp=p.hp=1e9;window.SK=window.AIU_SKILL_FX}")
    await pg.wait_for_timeout(800)
    for v in sys.argv[1].split(','):
      r=await pg.evaluate("""async(v)=>{window.HELLV='R';SK.labFusion('thermite',v==='3');p.cooldowns.thermite=99;enemies.length=0;for(let i=0;i<26;i++){try{addEnemy()}catch(_){}}enemies.forEach(e=>{e.x=p.x+Math.random()*160-40;e.y=p.y-60-Math.random()*100;e.hp=e.maxHp=1e7;e.speed=0;e.spd=0});
        await new Promise(r=>setTimeout(r,500));SK.list.length=0;
        // drawWorld 시간만 잼
        const orig=window.AIU_SKILL_FX;let tot=0,n=0,mx=0;const t0=performance.now();p.cooldowns.thermite=0;
        const pd=CanvasRenderingContext2D.prototype.drawImage;let di=0;CanvasRenderingContext2D.prototype.drawImage=function(){di++;return pd.apply(this,arguments)};
        let last=performance.now(),fr=[];await new Promise(res=>{function f(){const now=performance.now();fr.push(now-last);last=now;if(now-t0<3200)requestAnimationFrame(f);else res()}requestAnimationFrame(f)});
        CanvasRenderingContext2D.prototype.drawImage=pd;fr.sort((a,b)=>a-b);return {frames:fr.length,avg:(fr.reduce((a,b)=>a+b,0)/fr.length).toFixed(1),p95:fr[Math.floor(fr.length*.95)].toFixed(1),drawImagePerFrame:Math.round(di/fr.length)}}""",v)
      print(v,r)
asyncio.run(main())
