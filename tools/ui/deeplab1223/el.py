import asyncio,re
from playwright.async_api import async_playwright as P
src=open('bot.py').read();BOT=re.search(r"BOT='''(.*?)'''",src,re.S).group(1)
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for U in('http://localhost:8765/test/deep_lab.html',):
      c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=2,is_mobile=True,has_touch=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda x:er.append(x.text[:160]) if 'zero' in x.text else 0)
      await g.goto(U);await g.wait_for_selector('.md',timeout=60000);await g.evaluate(BOT)
      if '8771' in U:
        await g.evaluate("__dp.go('rb=2;raidScreen(true)')");await g.wait_for_timeout(5000);await g.screenshot(path='csp.png');print('보안 제한 화면',er);continue
      for n in range(5):
        await g.evaluate("__dp.go(`(async()=>{window.__w=0;await deploy([0,22,13],10);p.maxHp=p.hp=900;TK={};arm(2);R={n:2,bag:{},d:[],t:[]};battle({title:'',need:38,elites:2,gap:.28,cap:54,spd:1.22,con:.5,hpK:2.4/STAGES[10].scale,win(){window.__w='끝 '+(time-TK.t0).toFixed(0)},lose(){window.__w='패배'}})})()`)")
        for i in range(90):
          await g.wait_for_timeout(500)
          if await g.evaluate('window.__w'):break
        print('정예 방',await g.evaluate('window.__w'),er)
    await b.close()
asyncio.run(m())
