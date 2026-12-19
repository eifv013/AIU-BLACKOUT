import asyncio
from playwright.async_api import async_playwright
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';menu()}"
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page(viewport={'width':396,'height':858},device_scale_factor=1,is_mobile=True,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
    await pg.evaluate(BOOT);await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{setup();start();0}");await pg.wait_for_timeout(2500)
    print('시작',await pg.evaluate("()=>[mode,p.level,Math.round(p.xp),p.next]"))
    await pg.evaluate("()=>{p.xp=p.next*0.9;for(let i=0;i<40;i++)gems.push({x:p.x+200+i*3,y:p.y+150,value:p.next*0.2,r:6});finalKilled=true;p.extract={t:0,c0:{x:p.x,y:p.y},ship:{x:p.x+98,y:p.y+15},landed:false,board:0,alpha:1,lift:0};for(const q of gems){q.fromX=q.x;q.fromY=q.y;q.delay128=0.3+Math.random()*.6;q.bend128=0}0}")
    for t in range(6):
      await pg.wait_for_timeout(700)
      print(t,await pg.evaluate("()=>[mode,p.level,Math.round(p.xp),p.next,gems.length,p.cineLevelUps||0]"))
    print(errs[:3])
    await b.close()
asyncio.run(m())
