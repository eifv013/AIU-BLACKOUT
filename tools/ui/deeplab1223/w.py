import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((360,640),(412,892)):
      c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.25,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);w=g.wait_for_timeout;G=lambda c:g.evaluate(f"__dp.go({c!r})");ov=lambda:g.evaluate("(document.documentElement.scrollWidth-innerWidth)+'/'+(document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight)")
      await G("(N.lv=4,N.wd=.6,home())");await w(500);R=['홈',await ov()];await g.screenshot(path=f'w{W}_0.png')
      await G("(chap=1,deepStart())");await w(2500);await G("(R.n=3,R.on=['blood','bomb'],R.mul=2.8,R.bag={credits:12500,parts:130,alloy:12,tacticalData:9},p.artifacts=[],doors())");await w(600);R+=['갈림길',await ov()];await g.screenshot(path=f'w{W}_1.png')
      await G("pact()");await w(600);R+=['계약',await ov()];await g.screenshot(path=f'w{W}_2.png')
      await G("(N.by=1,R.bag={credits:0},result('fail'))");await w(700);R+=['실패',await ov()];await g.screenshot(path=f'w{W}_3.png')
      await G("(N.by=0,chap=3,deepStart())");await w(2500);await G("(R.n=6,X.brk=3,R.on=['blood'],R.mul=1.8,R.bag={credits:12500,parts:130,alloy:12,tacticalData:9},stageIndex=19,result('win'))");await w(700);R+=['성공',await ov()];await g.screenshot(path=f'w{W}_4.png')
      # 숙적에게 짐, 놓침, 재등장
      await G("(N.lv=1,N.wd=1,holdInit(),H.sel=12,0)");await G("(N.lv=2,holdSortie())");await w(6500);await G("(p.damage=1,p.fusions={},p.hp=p.maxHp=1e6,0)")
      for i in range(200):
        await w(400)
        if await G("N.lv")==3:break
      R+=['도주 후 LV',await G("N.lv"),'상처',round(await G("N.wd"),2)];await w(400);await g.screenshot(path=f'w{W}_5.png');await G("(p.damage=CONFIG.damage*60,0)")
      for i in range(120):
        await w(400)
        if await G("view")=='hold':break
      R+=['도주 뒤 전투 끝',await G("view")]
      await G("holdSortie()");await w(6800);R+=['재등장 체력',await G("(()=>{const e=enemies.find(e=>e.nem);return e?(e.hp/e.maxHp).toFixed(2)+' '+e.maxHp.toFixed(0):'없음'})()")];await G("p.hp=0");await w(2600);R+=['패배 후 LV',await G("N.lv"),await G("view")]
      print(W,R,er)
    await b.close()
asyncio.run(m())
