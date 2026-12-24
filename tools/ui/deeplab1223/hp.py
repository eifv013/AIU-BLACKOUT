"""처음 화면, 도움말, 숙적 화면 검사"""
import asyncio,re
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((360,640),(412,892)):
      c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.6,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));w=g.wait_for_timeout
      ov=lambda:g.evaluate("(document.documentElement.scrollWidth-innerWidth)+'/'+(document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight)")
      await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);await w(700);R=['홈']
      for k in'BCDEA':
        await g.click(f'[data-ns={k}]');await w(250);R.append(await ov());await g.screenshot(path=f'k{W}_n{k}.png');await g.click('.hi');await w(200);R.append(await g.evaluate("[...document.querySelectorAll('.hts b,.hro h2')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+3).map(e=>e.textContent).join()+'|'+(document.querySelector('.nsw').getBoundingClientRect().left-document.querySelector('.hi').getBoundingClientRect().right|0)"));await g.click('.hx')
      R.append(await g.evaluate("[...document.querySelectorAll('.md b,.md small')].filter(e=>e.scrollWidth>e.clientWidth+1).length"))
      await g.click('.hi');Q=[]
      for i in range(4):
        await g.click(f'[data-ht="{i}"]');await w(600);await g.screenshot(path=f'k{W}_{i}.png')
        Q.append(await g.evaluate("(()=>{const c=document.querySelector('.hc'),r=c.getBoundingClientRect();return [c.scrollHeight+'/'+c.clientHeight,[...c.querySelectorAll('b,small,.sg div')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>r.right+1).map(e=>e.textContent)]})()"))
      await g.click('[data-ht="2"]');await g.click('[data-hs="d,2"]');await g.click('[data-hs="g,0"]');R+=['Ω급 S',await g.evaluate("[...document.querySelectorAll('.hc .sl1 b')].map(e=>e.textContent).join()"),await g.evaluate("__dp.go('JSON.stringify(raidLoot(2,0))')")]
      await g.click('.hx');await g.click('[data-go=nem]');await w(1100);await g.screenshot(path=f'k{W}_nem.png');R+=['숙적',await ov()]
      print(W,R,Q,er)
    # 추적 전투 끝까지
    await g.evaluate(re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S).group(1).replace('i<3','i<2'))
    LV=0;last=''
    for want in('run','win','win','win','lose'):
      LV={'run':2,'lose':2}.get(want) or (1 if want!=last else LV+2);last=want;await g.evaluate("__dp.go('(N.lv="+str(LV)+",N.wd=1,nemHunt())')");await w(2600);
      if want=='win':await g.evaluate("__dp.go('(p.damage*=1.0,0)')")
      if want=='run':await g.evaluate("__dp.go('(p.damage=1,p.fusions={},p.hp=p.maxHp=1e6,0)')")
      if want=='lose':await w(3000);await g.evaluate("__dp.go('(p.hp=0,0)')")
      for i in range(150):
        await w(300)
        if i==22:await g.screenshot(path=f'k_f{want}.png')
        if await g.evaluate("__dp.go('view')")=='nres':break
      await w(900);await g.screenshot(path=f'k_r{want}.png');print(want,round(i*.6),'초',await g.evaluate("document.querySelector('.nmt h1').textContent"),await g.evaluate("__dp.go('N.lv+\" \"+N.wd')"),await ov(),er)
    await b.close()
asyncio.run(m())
