import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':360,'height':640},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    await g.goto('http://localhost:8765/test/fun_lab.html');await g.wait_for_selector('.md',timeout=30000);w=g.wait_for_timeout;S=lambda n:g.screenshot(path=f'g_{n}.png');G=lambda c:g.evaluate(f"__dp.go({c!r})")
    ov=lambda:g.evaluate("document.documentElement.scrollWidth-innerWidth+'/'+(document.querySelector('#dp').hidden?0:document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight)")
    await w(600);await S('0');print('첫 화면',await ov())
    await g.click('[data-fn=nem]');await w(1200);await g.evaluate("p.damage*=.12;p.maxHp=p.hp=1e6")
    for i in range(60):
      await w(250)
      if await g.evaluate("!!document.querySelector('.nmc')"):await w(450);await S('1');break
    for i in range(200):
      await w(300)
      if await G('view')=='result':break
    await w(900);await S('2');print('도주',await G('F.nl+" "+F.wd'),await ov())
    await g.click('[data-fn=nem]')
    for i in range(80):
      await w(200)
      if await g.evaluate("!!document.querySelector('.nmc')"):await w(450);await S('3');break
    await w(2500);await S('4');await G("p.hp=0");await w(2800);await S('5');print('패배',await G('F.nl'),await ov())
    await G("(F.k='part',partStart())");await w(1800)
    for i in range(80):
      await w(150)
      if await G('F.brk'):await w(420);await S('6');break
    await G("(F.brk=3,partHud(),0)");await w(500);await S('7')
    await G("(F.k='pact',pactStart())");await w(1500);await S('8');print('계약',await ov());await G("(F.on=['dark'],F.rd=1,F.bag={credits:900},pactGo('bomb'))");await w(4500);await S('9')
    await g.click('[data-a=pause]') if 0 else await g.dispatch_event('[data-a=pause]','pointerdown');await w(300);await g.click('.dpPs [data-x="2"]');await w(900);await S('10');print('포기 뒤',await G('view'),er)
    await b.close()
asyncio.run(m())
