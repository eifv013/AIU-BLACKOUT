import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=2,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000)
    G=lambda c:g.evaluate(f"__dp.go({c!r})");w=g.wait_for_timeout
    # 스킬 없이 종류별로 세워 크기, 방향, 걷기 확인
    await g.evaluate("__dp.go(`(async()=>{await deploy([0,22,13],7);p.maxHp=p.hp=1e8;TK={title:'',hpK:1};battle({title:'',need:999,gap:99,hpK:900,spd:.6,con:0,cap:0,win(){},lose(){}});tickWeapons=()=>{};enemies.length=0;const T=['runner','tank','ward','shade','normal','normal','normal','elite','elite'];T.forEach((t,i)=>{const e=addEnemy({type:t,angle:i/9*6.28,radius:150+i%2*40});e.hp=e.maxHp=1e9;if(t==='normal')e.species=sectorPacks[7][i-4]})})()`)")
    for i in range(6):await w(420);await g.screenshot(path=f'z_{i}.png',clip={'x':0,'y':150,'width':412,'height':560})
    for r,s in((0,4),(1,9),(2,11),(3,19)):
      await G(f"rb={r};raidScreen(true)");await w(3500);await g.screenshot(path=f'zb_{r}.png',clip={'x':0,'y':0,'width':412,'height':400})
    print(er);await b.close()
asyncio.run(m())
