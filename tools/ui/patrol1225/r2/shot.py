import asyncio,sys
from playwright.async_api import async_playwright as P
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/test/patrol_lab.html';SZ=[tuple(map(int,a.split('x'))) for a in(sys.argv[2:] or['396x902'])]
OV="""()=>{const B=[],W=innerWidth;document.querySelectorAll('.pAg *,.pD .hqCards *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||/pLive/.test(e.className))return;if(r.left<-1||r.right>W+1)B.push('밖 '+e.className);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')B.push('넘침 '+e.className+e.textContent.slice(0,12))});const T=[...document.querySelectorAll('.pAg .pBt,.pAg .pAm>span,.pAg .n,.pAg .nm b,.pAg .nm small')].map(e=>[e.className||e.tagName,e.getBoundingClientRect()]);for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i][1],b=T[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)B.push(T[i][0]+' x '+T[j][0])}const r=document.querySelector('#pHQ .hqRedesign');if(r.scrollHeight>r.clientHeight+1)B.push('본부 스크롤 '+r.scrollHeight+'/'+r.clientHeight);for(const i of document.querySelectorAll('#pHQ img'))if(i.complete&&!i.naturalWidth&&i.src)B.push('깨짐 '+i.src.slice(-30));return B}"""
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in SZ:
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.on('console',lambda c:'patrol' in c.text and er.append(c.text[:300]));E=g.evaluate;W=g.wait_for_timeout;n=0
      async def shot(k):await g.screenshot(path=f'/tmp/q_{w}{k}.png')
      await g.goto(U);await g.wait_for_function('window.pReady||window.pErr',timeout=90000);print(w,await E('window.pErr||"준비"'));await W(8000);await shot(0);print(' 순찰 중',await E(OV),await E("__dp.go('[mode,enemies.length,kills].join()')"))
      await g.click('[data-t="28755"]');await W(700);k0=await E("__dp.go('kills')");await g.wait_for_function('pRest()===1',timeout=20000);await W(1300);await shot(1);await W(3500);await shot(2);t=await E("__dp.go('time')");await W(900);print(' 가득 -> 쉼터',await E(OV),'전투 멈춤',t==await E("__dp.go('time')"))
      await g.click('[data-p=take]');await W(500);await shot(3);await W(700);await shot(4);await W(2600);print(' 받기 -> 다시 순찰',await E("pRest()===0&&__dp.go('mode')==='play'&&!document.querySelector('.pFly')"));await shot(5)
      await g.click('[data-t="28800"]');await W(2500);await g.click('[data-p=ad]');await W(1500);print(' 가득일 때 광고',await E("pRest()===1&&pS.t===28800&&document.querySelector('.pAg [data-p=ad]').classList.contains('off')"));await g.click('[data-p=take]');await W(80);await g.click('[data-t="15120"]');await W(3200);print(' 겹쳐 눌러도 순찰',await E("pRest()===0&&__dp.go('mode')==='play'"),'오류',er[:3]);await g.close()
    await b.close()
asyncio.run(m())
from PIL import Image
w=SZ[0][0];L=[Image.open(f'/tmp/q_{w}{v}.png').convert('RGB') for v in(0,1,2,3,4,5)];s=330/L[0].width;c=Image.new('RGB',(6*334,int(L[0].height*s)))
for i,x in enumerate(L):c.paste(x.resize((330,c.height),Image.LANCZOS),(i*334,0))
c.save('/tmp/Q.png')
