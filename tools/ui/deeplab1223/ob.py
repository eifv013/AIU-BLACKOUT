import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=2,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);w=g.wait_for_timeout;cl={'x':0,'y':200,'width':412,'height':460}
    await g.evaluate("(()=>{window.__f=0;const o=AIU_MAPX.ground;window.__g=0})()")
    for st,n in((2,0),(6,1),(12,2),(17,3)):
      await g.evaluate(f"__dp.go(`(async()=>{{await deploy([0,22,13],{st});p.maxHp=p.hp=1e6;arm(3);TK={{}};view='fight';battle({{title:'',need:999,ob:1,gap:.3,cap:26,hpK:3,spd:1,con:0,win(){{}},lose(){{}}}})}})()`)")
      await w(700);await g.screenshot(path=f'ob_{n}a.png',clip=cl)
      await w(3500);await g.evaluate("__dp.go(`(putObj(1,p.x+70,p.y+40,{drop:1,open:.75}),putObj(5,p.x-100,p.y+60,{drop:1}),0)`)");await w(1700);await g.screenshot(path=f'ob_{n}b.png',clip=cl)
    print(er);await b.close()
asyncio.run(m())
