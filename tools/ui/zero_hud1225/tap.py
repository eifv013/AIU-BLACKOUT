import asyncio,sys
from playwright.async_api import async_playwright as P
U=sys.argv[1]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':390,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];ms=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('response',lambda r:r.status>=400 and ms.append(r.url[-60:]));g.on('console',lambda c:c.type=='error' and er.append(c.text[:160]))
    await g.goto(U);await g.wait_for_selector('#hvBar',timeout=90000);await g.wait_for_timeout(6000);E=g.evaluate
    async def tap(s):
      q=await E("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height*.45]}",s);await g.touchscreen.tap(*q)
    for v in(1,2,3,4):
      await tap(f'[data-v="{v}"]');await g.wait_for_timeout(500)
      a=await E("__dp.go('SQ.findIndex(m=>!m.o)')");await E("__dp.go('for(const m of SQ)m.sw=m.o?0:1e9')");n=(a+1)%3
      await tap(f'.tg[data-s="{n}"]');await g.wait_for_timeout(500);c=await E("__dp.go('SQ.findIndex(m=>!m.o)')")
      await E("__dp.go('for(const k in p.fusions){TK.g=TK.g||{};TK.g[k]=1}')");await g.wait_for_timeout(200);f0=await E("window.__fz=0;new MutationObserver(l=>l.forEach(q=>q.addedNodes.forEach(n=>{if(n.className&&String(n.className).includes('dpFu'))window.__fz=1}))).observe(document.body,{childList:true});0");await tap('.fu');await g.wait_for_timeout(1200);f=await E('[window.__fz,__dp.go("JSON.stringify([TK.g,mode,view])")].join()');await g.wait_for_timeout(3000)
      await tap('.pz');await g.wait_for_timeout(300);z=await E("!!document.querySelector('.dpPs')")
      if z:await tap('.dpPs [data-x="1"]')
      await g.wait_for_timeout(300);o=await E("[...document.querySelectorAll('#dpHud *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.matches('.tg,.fu,.pz,.pt,s,b,.rl img')&&(r.left<-22||r.right>innerWidth+22||r.bottom>document.documentElement.clientHeight+2)}).length")
      print(v,'교대',c==n,'융합',f,'일시정지',z,'화면 밖',o)
    await tap('[data-k="3"]');await g.wait_for_timeout(5000);print('추격',await E("document.querySelector('.hvr b').textContent"),'깨진 그림',await E("[...document.images].filter(i=>i.complete&&i.src&&!i.naturalWidth).length"),er[:5],set(ms));await g.screenshot(path='/tmp/tap.png');await b.close()
asyncio.run(m())
