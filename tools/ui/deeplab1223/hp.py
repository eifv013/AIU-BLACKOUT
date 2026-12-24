import asyncio
from playwright.async_api import async_playwright as P
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((360,640),(412,892)):
      c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.6,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);await g.wait_for_timeout(600);await g.screenshot(path=f'k{W}_h.png');await g.click('.hi');R=[]
      for i in range(4):
        await g.click(f'[data-ht="{i}"]');await g.wait_for_timeout(300);await g.screenshot(path=f'k{W}_{i}.png')
        R.append(await g.evaluate("(()=>{const c=document.querySelector('.hc');const bad=[...c.querySelectorAll('b,span')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>c.getBoundingClientRect().right+1).map(e=>e.textContent);return [c.scrollHeight+'/'+c.clientHeight,c.scrollWidth-c.clientWidth,bad]})()"))
      await g.click('.hx');n=await g.evaluate("document.querySelectorAll('.dpHp').length");await g.click('[data-go=hold]');await g.wait_for_timeout(1200);print(W,R,'닫힘',n==0,await g.evaluate("__dp.go('view')"),er)
    await b.close()
asyncio.run(m())
