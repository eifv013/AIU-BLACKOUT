import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def one(n):
      c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=1,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=60000);G=lambda c:g.evaluate(f"__dp.go({c!r})")
      await g.evaluate("(()=>{const u=update;update=d=>{for(let i=0;i<4;i++)if(mode==='play')u(Math.min(d,.034))}})()")
      await G("(N.lv=2,holdInit(),H.sel=12,0)");await G("holdSortie()");await g.wait_for_timeout(3500);await G("(p.damage=1,p.fusions={},p.hp=p.maxHp=1e6,0)")
      for i in range(110):
        await g.wait_for_timeout(300);s=await G("JSON.stringify([view,mode,N.lv,(time-TK.t0).toFixed(1),TK.nem&&{sw:TK.nem.sw,end:TK.nem.end,e:!!TK.nem.e,hp:TK.nem.e&&TK.nem.e.hp|0,lim:TK.nem.lim&&(TK.nem.lim-time).toFixed(1)},enemies.length,!!TK.tick,p.hp|0])")
        if await G("N.lv")!=2:break
      print(n,i,s,er,flush=True);await c.close()
    for n in range(7):await one(n)
    await b.close()
asyncio.run(m())
