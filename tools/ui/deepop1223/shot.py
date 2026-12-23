import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
OV="""()=>{const o=[],P=document.getElementById('ph').getBoundingClientRect();document.querySelectorAll('#view .btn,#view .am,#view .nn,#view .h1,#view .rec,#view .cht button,#view .fu,#view .wk span,#view .lnk b,#view .lnk small,#view .rq b,#view .sg,#view .of b,#view .no span,#view .fz,#sh.on .bx,#sh.on .fz').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.left<P.left-.5||r.right>P.right+.5||r.bottom>P.bottom+.5||r.top<P.top)o.push('밖 '+e.className+e.textContent.slice(0,20));if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push('넘침 '+e.className+' '+e.textContent.slice(0,24))});document.querySelectorAll('#view img').forEach(i=>{if(i.complete&&!i.naturalWidth)o.push('그림 깨짐 '+i.src.slice(0,30))});return o}"""
bad=0;n=0
def ck(t,ok,d=''):
  global bad,n;n+=1;bad+=not ok
  if not ok:print('실패',t,d)
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for W in ((412,360) if len(sys.argv)<2 else (412,)):
      pg=await b.new_page(viewport={'width':W,'height':1060},device_scale_factor=1.5,is_mobile=True,has_touch=True);er=[];pg.on('pageerror',lambda e:er.append(str(e)));E=pg.evaluate;w=pg.wait_for_timeout
      await pg.goto('file:///home/claude/pat4/index.html');await w(1500)
      async def C(s):
        x=await (await pg.wait_for_selector(s,timeout=9000)).bounding_box();await pg.touchscreen.tap(x['x']+x['width']/2,x['y']+x['height']/2)
      async def sh(k,t=400):
        await w(t);o=await E(OV);ck(k+' 화면',not o,o)
        if W==412:await (await pg.query_selector('#ph')).screenshot(path=k+'.png')
      async def idle(ms=26000):
        for _ in range(ms//200):
          await w(200)
          if await E("!!document.querySelector('.no.go')||!!document.querySelector('.ev')||!!document.querySelector('.res')"):return
        ck('멈춤 없음',False)
      await sh('1a',1200);await C('[data-t="2"]');await sh('1b');await C('#sh [data-n="13"]');await sh('1c');await C('[data-a="go"]');await sh('1d',900);await C('.no.go[data-no="0"]');await w(3300);await sh('1e',50);await idle();await sh('1f');k=0
      while not await E("!!document.querySelector('.res')") and k<25:
        k+=1
        if await E("!!document.querySelector('.ev .r3')"):
          t=await E("document.querySelector('.ev .tt').innerText");await sh('1g_'+('r' if '유물' in t else 'h'),300);await C('.ev [data-r]:last-child')
        elif await E("!!document.querySelector('.ev .of')"):await sh('1h');await C('.ev [data-r="x"]')
        else:
          j=await E("(()=>{const a=[...document.querySelectorAll('.no.go')];return a[a.length-1].dataset.no})()");await C(f'.no.go[data-no="{j}"]')
          for _ in range(40):
            await w(100)
            if await E("document.querySelector('#cut small')?.textContent==='FUSION'"):await sh('1i',500);break
            if await E("!!document.querySelector('.ev')||!!document.querySelector('.res')"):break
        await w(500);await idle()
      await sh('1j',300);await C('[data-a="fin"]');await w(500);ck('다시 준비 화면',await E("!!document.querySelector('.lnk')"))
      await C('[data-a="go"]');await w(500);await C('[data-a="auto"]')
      for _ in range(500):
        await w(200)
        if await E("!!document.querySelector('.res')"):break
      ck('자동으로 끝까지',await E("!!document.querySelector('.res')"));await sh('1k')
      await C('[data-v="1"]');await sh('2a',900);await C('[data-g]');await sh('2b');await C('#sh [data-n="5"]');await sh('2c');await C('[data-c="1"]');await C('[data-c="1"]');await C('[data-s="9"]');await C('[data-a="hit"]');await w(5500);await sh('2d',300);await C('[data-c="8"]');await sh('2e',1300)
      await C('[data-v="2"]');await sh('3a',2600);await C('[data-p="0.1"]');await sh('3b');await C('#sh [data-n="23"]');await E("__.V().set([[3,23,18],[0,22,15],[5,1,4]])");await sh('3c');await C('[data-a="go"]');await w(1900);await sh('3d',50);
      for _ in range(160):
        await w(200)
        if await E("!!document.querySelector('.res')"):break
      await sh('3e');ck('약점 맞추면 토벌 성공',await E("document.querySelector('.bx1').textContent")=='토벌 성공');await C('[data-a="fin"]');await w(300);await C('[data-d="2"]');await sh('3f')
      ck('오류',not er,er[:3]);ck('가로 밀림',await E('document.documentElement.scrollWidth<=innerWidth'))
    await b.close()
  import os
  L=[k for k in ['1a','1b','1d','1e','1f','1g_r','1i','1h','1g_h','1j','2a','2b','2d','2e','3a','3b','3c','3d','3e','3f'] if os.path.exists(k+'.png')]
  for q in range(0,len(L),7):
    c=Image.new('RGB',(7*300,652))
    for i,k in enumerate(L[q:q+7]):
      x=Image.open(k+'.png').convert('RGB');x.thumbnail((297,650));c.paste(x,(i*300,0))
    c.save(f'sheet{q//7}.png')
  print(L,f'{n-bad}/{n}')
asyncio.run(m())
