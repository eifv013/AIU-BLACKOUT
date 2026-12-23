import asyncio,re,json
from playwright.async_api import async_playwright as P
BOT=re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S)[1]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':412,'height':892},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);await g.evaluate(BOT)
    async def go(sec,shot):
      await g.click(f'[data-sc="{sec}"]');await g.wait_for_timeout(200)
      if not await g.locator('.q3 .pls').count()==0:await g.click('[data-auto]');await g.wait_for_timeout(300)
      x=await g.evaluate(f'__dp.s.H.c[{sec}]');await g.click('[data-sortie]');ok=0
      for i in range(260):
        await g.wait_for_timeout(300);s=await g.evaluate('__dp.s')
        if s['view']=='fight':ok=1
        if ok and i==16:await g.screenshot(path=shot)
        if ok and s['view']=='hold' and not s['busy']:break
      print('출격',sec,i*.3,'초(3배속)',round(x),'->',round(s['H']['c'][sec]),s['H']['a'],er);await g.wait_for_timeout(500);await g.evaluate("document.querySelector('.dpGot')?.click()")
    await g.click('[data-go=hold]');await g.wait_for_timeout(1200);await go(18,'h1.png');await go(19,'h2.png')
    a=await g.evaluate("JSON.stringify(__dp.s.H.a)");await g.click('[data-sc="0"]');await g.click('[data-pick="0"]');await g.click('[data-as="3"]');await g.wait_for_timeout(300);b2=json.loads(await g.evaluate("JSON.stringify(__dp.s.H.a)"));al=[x for v in b2.values() for x in v];print('배치',a,'->',b2,'겹침없음',len(al)==len(set(al)))
    await g.evaluate("document.querySelector('[data-ti=\"0\"]').click()");await g.wait_for_timeout(500);await g.evaluate("document.querySelector('.dpGot')?.click()");print('안정도 보상',await g.evaluate("JSON.stringify(__dp.s.H.got)"))
    await g.evaluate("__dp.go('raidStart()')");await g.wait_for_timeout(2500);await g.evaluate("document.querySelector('[data-a=pause]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");await g.wait_for_timeout(300);await g.screenshot(path='h4.png');await g.click('[data-x="2"]');await g.wait_for_timeout(1000);print(await g.evaluate('__dp.s.view'),er)
    # 요원 바꾸기 27명 전부 실제 스킬 오류 확인
    await g.click('[data-go=deep]');await g.wait_for_timeout(1500)
    for i in range(0,27,3):
      await g.evaluate(f"__dp.go('team=[{i},{i+1},{i+2}];squadScreen()')");await g.wait_for_timeout(1500)
      for br in range(3):
        await g.evaluate(f"__dp.go('for(const m of SQ)LV[m.i]={{l:{4 if br<2 else 5},b:{br}}};arm()')");await g.wait_for_timeout(1300)
    print('27명 갈래 3개, 진화',er);await b.close()
asyncio.run(m())
