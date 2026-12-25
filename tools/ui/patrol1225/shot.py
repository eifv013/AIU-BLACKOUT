import asyncio,sys
from playwright.async_api import async_playwright as P
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/test/patrol_lab.html'
SZ=[tuple(map(int,a.split('x'))) for a in(sys.argv[2:] or['396x902'])]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in SZ:
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.on('console',lambda c:'patrol' in c.text and er.append(c.text[:300]));E=g.evaluate
      await g.goto(U);await g.wait_for_function('window.pReady||window.pErr',timeout=90000);print(await E('window.pErr||"준비"'));await g.wait_for_timeout(7000)
      for v in(1,2,3,4):
        await g.click(f'#hvBar [data-v="{v}"]');await g.wait_for_timeout(4500);await g.screenshot(path=f'/tmp/p_{w}{v}.png')
        ov=await E("""()=>{const B=[],W=innerWidth;document.querySelectorAll('.pWin *,.pFull *,#pHQ .pStrip *,#pHQ .pAg *,.pSm span').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||/pLive|pPile/.test(e.className))return;if(r.left<-1||r.right>W+1||r.bottom>document.documentElement.clientHeight+1)B.push('밖 '+e.className);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')B.push('넘침 '+e.className+e.textContent.slice(0,12))});const T=[...document.querySelectorAll('.pBt,.pAm,.pTm,.zn,.pWin h2,.pFull h2,.pAg .nm b')].filter(e=>e.offsetWidth).map(e=>[e.className||e.tagName,e.getBoundingClientRect()]);for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i][1],b=T[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)B.push(T[i][0]+' x '+T[j][0])}const r=document.querySelector('#pHQ .hqRedesign');if(r.scrollHeight>r.clientHeight+1)B.push('본부 스크롤 '+r.scrollHeight+'/'+r.clientHeight);for(const i of document.images)if(i.complete&&!i.naturalWidth&&i.src)B.push('깨짐 '+i.src.slice(-30));return B}""")
        en=await E("__dp.go('[mode,enemies.length,kills,Math.round(p.x),time|0].join()')");await g.click('[data-p=take]:visible');await g.wait_for_timeout(420);await g.screenshot(path=f'/tmp/pt_{w}{v}.png');await g.wait_for_timeout(1500);print(w,v,en,'문제',ov,'받은 뒤',await E("pS.t<600&&!document.querySelector('.pFly')"));await g.click('[data-p=ad]:visible');await g.wait_for_timeout(300);await g.click('#hvBar [data-t="28800"]');await g.wait_for_timeout(1300);await g.screenshot(path=f'/tmp/pf_{w}{v}.png');await g.click('#hvBar [data-t="15120"]')
      print('오류',er[:4]);await g.close()
    await b.close()
asyncio.run(m())
