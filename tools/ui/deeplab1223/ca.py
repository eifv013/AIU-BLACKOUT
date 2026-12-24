import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.3,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('requestfailed',lambda r:er.append('실패 '+r.url[:120]));g.on('response',lambda r:r.status>=400 and er.append(str(r.status)+r.url[:120]))
    await g.goto('http://localhost:8771/index.html');await g.wait_for_selector('.md',timeout=60000);ev=lambda s:g.evaluate("s=>__dp.go(s)",s);w=g.wait_for_timeout
    await ev("(holdInit(),H.sel=8,N.met=1,holdScreen(),holdSortie(),0)");await w(5000);await g.screenshot(path='c0.png')
    print('깨진 그림',await g.evaluate("[...document.images].filter(i=>i.src&&i.complete&&!i.naturalWidth&&i.offsetParent).map(i=>i.src.slice(0,80))"),'가장자리 표시',await g.evaluate("[...document.querySelectorAll('.mk img')].map(i=>i.naturalWidth)"))
    await ev("(raidStart(),0)");await w(4500);await ev("(boss.hp=boss.maxHp*.88,0)");await w(1500);await g.screenshot(path='c1.png');print('일식',await ev("imgD.naturalWidth"))
    await ev("deepStart()");await w(900);await g.screenshot(path='c2.png');await w(1500);await ev("(R.n=1,R.nm=9,R.d[0]='relic',R.t[0]='점거',enter(0),0)");await w(3500);await g.screenshot(path='c3.png')
    print(er);await b.close()
asyncio.run(m())
