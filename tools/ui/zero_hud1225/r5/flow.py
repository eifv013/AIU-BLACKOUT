import asyncio,sys
from playwright.async_api import async_playwright as P
U=sys.argv[1];W,H=int(sys.argv[2]),int(sys.argv[3])
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);er=[];ms=set()
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda c:'zfx' in c.text and er.append(c.text[:200]));g.on('response',lambda r:r.status>=400 and ms.add(r.url.split('?')[0][-36:]))
    E=g.evaluate;w=g.wait_for_timeout
    BR="[...document.images].filter(i=>i.src&&i.complete&&!i.naturalWidth).map(i=>i.src.slice(-40))"
    async def cssimg():return await E("""async()=>{const S=new Set();document.querySelectorAll('body *').forEach(e=>{for(const q of[null,'::before','::after']){const m=getComputedStyle(e,q).backgroundImage.matchAll(/url\\("([^"]+)"\\)/g);for(const x of m)if(!x[1].startsWith('data:'))S.add(x[1])}});const bad=[];for(const u of S){const i=new Image();const o=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');i.setAttribute('src',u);await i.decode().catch(()=>bad.push(u.slice(-40)))}return bad}""")
    async def tap(s):
      q=await E("s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r&&[r.x+r.width/2,r.y+r.height/2]}",s);await g.touchscreen.tap(*q)
    async def idle():
      for _ in range(60):
        await w(200)
        if not await E("!!document.querySelector('.zgate,.zbreak,.zsquad,.dpWp')||__dp.go('busy')"):return True
      return False
    await g.goto(U);await g.wait_for_selector('#hvHq',timeout=90000);await w(1500);print('본부 깨진 그림',await E(BR))
    for e in(0,1,2):
      await tap(f'[data-e="{e}"]');await w(700)
      await tap('#hvHq i');await w(100);await g.touchscreen.tap(W*.8,H*.8);ok=await idle();print(e+1,'본부 → 제로 섹터',ok,await E("__dp.go('view')"),not await E("!!document.querySelector('#hvHq')"))
      for go,v in(('deep','squad'),('hold','hold'),('raid','raid'),('nem','nem')):
        t0=await E("performance.now()");await tap(f'.md[data-go={go}]');await w(60);await g.touchscreen.tap(W/2,H/2);ok=await idle();vv=await E("__dp.go('view')");br=await E(BR);cs=await cssimg();print('  ',go,ok and vv==v,'깨진 그림',br+cs,'남은 조각',await E("document.querySelectorAll('.zgate,.zbreak,.zsquad').length"));await tap('.bk');await idle()
    for k,n in enumerate(('섬멸',)):
      await tap(f'[data-k="{k}"]');await w(5000);br=await E(BR);cs=await cssimg()
      await E("window.__n=0;(()=>{const o=__dp.go('BQ');window.__bq=o})()");c0=await E("document.querySelectorAll('.zfuse').length");
      if k==3:await w(2500)
      await E("__dp.go('for(const q in p.fusions)TK.g[q]=1')");await tap('.fu');await w(350);z=await E("[document.querySelectorAll('.zfuse').length,!!document.querySelector('.zfuse canvas')].join()");bq0=await E("__dp.go('BQ.length')");await w(1100);bq=await E("__dp.go('BQ.length')");await w(1500);print(n,'깨진 그림',br+cs,'융합 등장',z,'스킬 예약',bq0,'→',bq,'끝난 뒤',await E("[document.querySelectorAll('.zfuse').length,__dp.go('mode')].join()"))
    await tap('[data-e="0"]');await w(500);await E("window.__w=zGate(-1,null,()=>new Promise(r=>setTimeout(r,3000)),document.body,{}).then(()=>1);0");await w(2500);print('늦은 불러오기: 닫힌 채 기다림',await E("document.querySelectorAll('.zgate').length"),'끝나면 열림',await E('__w'),await E("document.querySelectorAll('.zgate').length"))
    print('오류',er[:4],'없는 파일',ms);await b.close()
asyncio.run(m())
