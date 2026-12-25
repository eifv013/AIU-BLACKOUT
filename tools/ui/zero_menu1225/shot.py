import asyncio
from playwright.async_api import async_playwright as P
import sys
V=[int(c) for c in sys.argv[1]];U=sys.argv[2] if len(sys.argv)>2 else 'http://localhost:8765/test/menu_lab.html'
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in((360,684),(396,902),(412,936)):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];g.on('pageerror',lambda e:er.append((e.stack or str(e))[:260]));g.on('console',lambda c:'menu' in c.text and er.append(c.text[:300]))
      await g.goto(U);await g.wait_for_selector('.zsB',timeout=60000);await g.wait_for_timeout(1500)
      for v in V:
        await g.evaluate(f"document.querySelector('#hvBar [data-v=\"{v}\"]').click()");await g.wait_for_timeout(1300);await g.screenshot(path=f'/tmp/m_{w}{v}.png')
        print(w,v,await g.evaluate("(()=>{const r=document.querySelector('.hqRedesign'),q=e=>{const x=document.querySelector(e).getBoundingClientRect();return [x.x,x.y-44,x.width,x.height].map(Math.round).join()};return '스크롤 '+r.scrollHeight+'/'+r.clientHeight+' 밀림 '+(()=>{let m=0;for(let e=r;e;e=e.parentElement){e.scrollLeft=50;if(e.scrollLeft&&!/hidden|clip/.test(getComputedStyle(e).overflowX))m=e.scrollLeft;e.scrollLeft=0}return m})()+' 칸 '+q('.zsB')+' 글자 '+q('.zsB>b')+' 작전 '+q('.hqOperation')+' 요원 '+q('.hqAgent')+' 메뉴 '+q('.hqDock')})()"))
        if w==396:
          await g.locator('.zsB').click(position={'x':40,'y':40});await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/mg{v}.png');await g.wait_for_selector('#zh',timeout=15000);await g.wait_for_timeout(2500);bad=await g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src.slice(-40))");await g.screenshot(path=f'/tmp/mh{v}.png');await g.locator('#zh').click();print('  들어가기 정상, 깨진 그림',bad,'남은',await g.evaluate("document.querySelectorAll('#zh,.zGate').length"))
      print(er[:3]);await g.close()
    await b.close()
asyncio.run(m())
