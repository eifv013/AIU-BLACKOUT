import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for i,(w,h,lv) in enumerate(((360,640,3),(412,892,1))):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True);await g.goto('http://localhost:8765/test/hud_lab.html');await g.wait_for_selector('#hvBar',timeout=60000);await g.wait_for_timeout(3000);await g.evaluate(f"__dp.go('N.lv={lv}')");await g.evaluate("document.querySelector('[data-k=\"3\"]').click()");await g.wait_for_selector('.exeC',timeout=20000);await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/n{i}.png');await g.wait_for_timeout(2500);print(await g.evaluate("[!!document.querySelector('.exeC'),__dp.go('mode')].join()"));await g.close()
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True);await g.goto('http://localhost:8765/test/hud_lab.html');await g.wait_for_selector('#hvBar',timeout=60000);await g.wait_for_timeout(3000);await g.evaluate(f"document.querySelector('[data-k=\"{1+i}\"]').click()");await g.wait_for_timeout(5500);await g.screenshot(path=f'/tmp/n{i+2}.png');await g.close()
    await b.close()
asyncio.run(m())
