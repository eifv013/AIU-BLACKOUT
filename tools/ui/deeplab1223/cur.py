"""네 콘텐츠 화면을 차례로 찍음"""
import asyncio,re,sys
from playwright.async_api import async_playwright as P
T=sys.argv[1] if len(sys.argv)>1 else 'q'
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.3,has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000)
    await g.evaluate(re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S).group(1).replace('i<3','i<1'))
    ev=lambda s:g.evaluate("s=>__dp.go(s)",s);w=g.wait_for_timeout;n=0
    async def s(k):await g.screenshot(path=f'{T}_{k}.png')
    await w(800);await s('home')
    await g.click('[data-go=deep]');await w(2500);await s('d0');await ev('deepStart()');await w(2200);await s('d1')
    await g.evaluate("document.querySelector('[data-door=\"0\"]').click()");
    for i in range(3):await w(2600);await s(f'd2{i}')
    await ev("(R.n=5,R.bag={credits:9000,parts:80,alloy:9,moduleTickets:3},result('win'))");await w(1500);await s('d3')
    await ev('home()');await w(500);await g.click('[data-go=hold]');await w(1500);await s('h0')
    await g.evaluate("document.querySelector('.ss[data-sc=\"12\"]').click()");await w(900);await s('h1')
    await ev('holdSortie()');await w(3500);await s('h2');await w(3500);await s('h3')
    await ev('home()');await w(500);await g.click('[data-go=raid]');await w(1500);await s('r0')
    await ev('raidStart()')
    for i in range(4):await w(3000);await s(f'r1{i}')
    await ev("raidResult('win',30)");await w(1500);await s('r2')
    await ev('home()');await w(500);await g.click('[data-go=nem]');await w(1500);await s('n0');await ev('nemHunt()')
    for i in range(3):await w(3200);await s(f'n1{i}')
    await b.close()
asyncio.run(m())
