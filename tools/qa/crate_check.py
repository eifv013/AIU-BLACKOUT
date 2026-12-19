import asyncio
from playwright.async_api import async_playwright
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';menu()}"
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page(viewport={'width':396,'height':858},device_scale_factor=2,is_mobile=True,has_touch=True)
    await pg.route('**/test/ui/**',lambda r:r.abort())
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
    await pg.evaluate(BOOT);await pg.wait_for_timeout(500)
    print('img',await pg.evaluate("()=>(window.__uires&&__uires('ui/res/crate_parts.webp')||'').slice(0,30)"))
    await pg.evaluate("()=>{diffIndex=1;setup();start();0}");await pg.wait_for_timeout(2500)
    # 정예 처치 흉내: dropFieldItem 직접
    r=await pg.evaluate("()=>{const e={x:p.x+90,y:p.y,elite:true,type:'normal'};dropFieldItem(e);const e2={x:p.x+120,y:p.y+40,elite:true,type:'normal'};dropFieldItem(e2);return p.drops.filter(d=>d.id==='parts19').length}")
    print('정예 2마리 처치 뒤 상자(간격 때문에 1개여야)',r)
    await pg.wait_for_timeout(400);await pg.screenshot(path='tr/cr1.png')
    await pg.wait_for_timeout(2500)
    print('자석으로 끌려와 주움',await pg.evaluate("()=>[p.drops.filter(d=>d.id==='parts19').length,__aiuCrate19.count()]"))
    await pg.evaluate("()=>{p.nextCrate19=0;dropFieldItem({x:p.x+600,y:p.y,elite:true,type:'normal'});0}")
    await pg.evaluate("()=>{p.extract={t:0,c0:{x:p.x,y:p.y},ship:{x:p.x+98,y:p.y+15},landed:false,board:0,alpha:1,lift:0};0}");await pg.wait_for_timeout(600)
    print('탈출 때 남은 상자 자동 회수',await pg.evaluate("()=>__aiuCrate19.count()"))
    await pg.evaluate("()=>{p.extract=null;runBosses=3;kills=2689;time=540;end(true);0}");await pg.wait_for_timeout(2500)
    for _ in range(3):
      await pg.evaluate("()=>{const c=[...document.querySelectorAll('body>div')].find(d=>d.style.zIndex==='9001');if(c)c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));0}");await pg.wait_for_timeout(1500)
    print('결과 칸',await pg.evaluate("()=>{const t=document.querySelector('.rsK .res .pt19');return t?[t.textContent,t.querySelector('img').naturalWidth]:null}"))
    await pg.screenshot(path='tr/cr2.png')
    print(errs[:3]);await b.close()
asyncio.run(m())
