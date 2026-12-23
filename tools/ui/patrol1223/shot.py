import asyncio
from playwright.async_api import async_playwright
from PIL import Image
OV="""()=>{const o=[],P=document.getElementById('ph').getBoundingClientRect();document.querySelectorAll('#view button,#view .rc,#view .tm,#view .z span,#view .zn,#view .tx .n,#view .am,#view .sum,#view .btn').forEach(e=>{if(e.classList.contains('hot'))return;const r=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)o.push('넘침 '+e.textContent);if(r.left<P.left||r.right>P.right+.5||r.bottom>P.bottom+.5||r.top<P.top)o.push('밖 '+e.textContent)});return o}"""
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for W in (412,360):
      pg=await b.new_page(viewport={'width':W,'height':1080},device_scale_factor=1.5,is_mobile=True,has_touch=True);er=[];pg.on('pageerror',lambda e:er.append(str(e)))
      await pg.goto('file:///home/claude/pat/index.html');await pg.wait_for_timeout(600)
      for v in range(5):
        await pg.click(f'[data-v="{v}"]');await pg.wait_for_timeout(900)
        for t in (28800,15120):
          await pg.click(f'[data-t="{t}"]');await pg.wait_for_timeout(300);o=await pg.evaluate(OV)
          if o:print(W,v+1,t,o)
        await pg.wait_for_timeout(700)
        if W==412:await (await pg.query_selector('#ph')).screenshot(path=f'v{v+1}.png')
        await pg.click('#view [data-a="take"]');await pg.wait_for_timeout(300);g=await pg.evaluate("document.querySelector('.gain')?.innerText.replace(/\\s+/g,' ')+' | '+__S.t")
        off=await pg.evaluate("document.querySelector('#view [data-a=take]').classList.contains('off')")
        a=await pg.query_selector('#view [data-a="ad"]');ad=''
        if a:
          await pg.wait_for_timeout(1700);await a.evaluate('e=>e.click()');await pg.wait_for_timeout(2400);ad=await pg.evaluate("document.querySelector('.gain')?.innerText.replace(/\\s+/g,' ')+' '+__S.ad")
        if v<4:
          await pg.click('[data-t="15120"]');await pg.click('#view .cl');await pg.wait_for_timeout(200);c=await pg.evaluate("!document.querySelector('.w,.fs')");await pg.click('.hot');await pg.wait_for_timeout(300);c=c and await pg.evaluate("!!document.querySelector('.w,.fs')")
        else:c='-'
        print(W,v+1,'받기',g,'잠김',off,'광고',ad,'닫고 열기',c)
      print('오류',er,'가로 밀림',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'))
    await b.close()
  c=Image.new('RGB',(5*400,870))
  for i in range(5):
    m=Image.open(f'v{i+1}.png').convert('RGB');m.thumbnail((396,866));c.paste(m,(i*400,0))
  c.save('sheet.png')
asyncio.run(m())
