import asyncio,sys,re
from playwright.async_api import async_playwright as P
W,H=int(sys.argv[1]),int(sys.argv[2]);V=[int(x) for x in sys.argv[3]];K=[int(x) for x in sys.argv[4]]
BOT=re.search(r"BOT='''(.*?)'''",open('/home/claude/deep/g.py').read(),re.S).group(1)
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True);er=[]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));await g.goto('http://localhost:8765/test/hud_lab.html');await g.wait_for_selector('#hvBar',timeout=60000);await g.wait_for_timeout(2500);await g.evaluate(BOT,1)
    for k in K:
      if k:await g.evaluate(f"document.querySelector('[data-k=\"{k}\"]').click()")
      
      if k==3:
        await g.wait_for_selector('.exeC',timeout=20000)
        for q in range(5):await g.screenshot(path=f'/tmp/nx{q}.png')
      await g.wait_for_timeout(7000)
      for v in V:
        await g.wait_for_timeout(700)
        await g.screenshot(path=f'/tmp/hv_{k}{v}.png')
    print(er[:4]);await b.close()
asyncio.run(m())
