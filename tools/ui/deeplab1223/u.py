import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':412,'height':892});U=set();g.on('response',lambda r:U.add(r.url.split('/test/')[1].split('?')[0]) if 'localhost' in r.url and '/test/' in r.url and r.status==200 else 0)
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000)
    for s in range(20):
      await g.evaluate(f"__dp.go('deploy([0,1,2],{s}).then(()=>battle({{need:99,hpK:1,win(){{}},lose(){{}}}}))')");await g.wait_for_timeout(1500)
    for i in range(0,27,3):await g.evaluate(f"__dp.go('team=[{i},{i+1},{i+2}];squadScreen()')");await g.wait_for_timeout(700)
    U={u for u in U if not u.startswith('deep')};open('urls.txt','w').write('\n'.join(sorted(U)));import os
    print(len(U),sum(os.path.getsize('/home/claude/aiu-blackout/docs/test/'+u) for u in U)//1e6,sorted(U)[:12],[u for u in U if 'audio' in u][:5]);await b.close()
asyncio.run(m())
