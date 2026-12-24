"""하강 연출, 문, 도움말, 결과 화면을 360과 390 폭으로 찍고 넘침 확인"""
import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((360,640),(390,844)):
      c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.4,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);ev=lambda s:g.evaluate("s=>__dp.go(s)",s);w=g.wait_for_timeout
      ov=lambda:g.evaluate("(document.documentElement.scrollWidth-innerWidth)+'/'+(document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight)")
      R=[];await ev('deepStart()');await w(1800);await ev("(R.n=2,R.bag={credits:900,parts:30},R.d=['train','relic','elite'],next())")
      for i in range(4):await w(230);await g.screenshot(path=f'p{W}_{i}.png')
      await w(1200);await g.screenshot(path=f'p{W}_d.png');R.append(await ov());R.append(await g.evaluate("[...document.querySelectorAll('.dr em')].map(e=>e.textContent).join()"))
      await ev("(nemHunt(),0)");await w(5000);await ev("(SQ.length,TK.mk={x:p.x+500,y:p.y-700,i:A('g6.webp')},0)");await g.screenshot(path=f'p{W}_n.png')
      await ev("(H||holdInit(),N.lv=2,H.sel=12,holdScreen(),holdSortie(),0)");await w(7500);await g.screenshot(path=f'p{W}_h.png')
      await ev("(raidStart(),0)");await w(4500);await ev("(boss.hp=boss.maxHp*.88,0)");await w(1500);await g.screenshot(path=f'p{W}_r.png')
      await ev("(p.damage=0,p.fusions={},0)");await w(5200);await g.screenshot(path=f'p{W}_f.png');await ev("(TK.sn=2,TK.sa=3,X.brk=3,raidResult(true,41.2),0)");await w(800);await g.screenshot(path=f'p{W}_z.png');R.append(await ov())
      print(W,R,er)
    await b.close()
asyncio.run(m())
