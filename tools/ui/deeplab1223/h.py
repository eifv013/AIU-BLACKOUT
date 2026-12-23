import asyncio,re
from playwright.async_api import async_playwright as P
BOT=re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S)[1]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':412,'height':892},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);await g.evaluate(BOT)
    await g.click('[data-go=hold]');await g.wait_for_timeout(1200);await g.click('[data-sc="17"]');await g.click('[data-pick]');await g.wait_for_timeout(300);await g.screenshot(path='h1.png');await g.click('[data-as="5"]');await g.wait_for_timeout(400);x=await g.evaluate('__dp.s.H.c[17]');await g.click('[data-sortie]')
    ok=0
    for i in range(220):
      await g.wait_for_timeout(500);s=await g.evaluate('__dp.s')
      if s['view']=='fight':ok=1
      if ok and i==16:await g.screenshot(path='h2.png')
      if ok and s['view']=='hold' and not s['busy']:break
    print('출격',i/2,'초',x,'->',s['H']['c'][17],s['H']['a'],er);await g.wait_for_timeout(300);await g.screenshot(path='h3.png')
    # 일시정지, 포기
    await g.evaluate("__dp.go('raidStart()')");await g.wait_for_timeout(3000);await g.click('[data-a=pause]');await g.wait_for_timeout(300);await g.screenshot(path='h4.png');await g.click('[data-x="1"]');await g.wait_for_timeout(300);print(await g.evaluate('mode'));await g.click('[data-a=pause]');await g.click('[data-x="2"]');await g.wait_for_timeout(1000);print(await g.evaluate('__dp.s.view'),er)
    # 요원 바꾸기 27명 전부 실제 스킬 오류 확인
    await g.click('[data-go=deep]');await g.wait_for_timeout(1500)
    for i in range(0,27,3):
      await g.evaluate(f"__dp.go('team=[{i},{i+1},{i+2}];squadScreen()')");await g.wait_for_timeout(3200)
    print('27명',er);await b.close()
asyncio.run(m())
