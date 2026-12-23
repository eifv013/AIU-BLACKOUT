import asyncio,sys
from playwright.async_api import async_playwright as P
W=int(sys.argv[1]) if len(sys.argv)>1 else 412;HH={412:892,360:640}[W]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':W,'height':HH},device_scale_factor=1.25,has_touch=True,is_mobile=True);g=await c.new_page()
    er=[];g.on('response',lambda r:print('404',r.url) if r.status==404 else 0);g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda x:er.append(x.type+' '+x.text[:260]) if x.type in('error','warning') and 'ERR_' not in x.text and 'supabase' not in x.text.lower() else 0)
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);await g.wait_for_timeout(700)
    S=lambda n:g.screenshot(path=f'o_{n}.png')
    T=lambda s:g.locator(s).first.click(timeout=8000)
    await S('1home');await T('[data-go=deep]');await g.wait_for_timeout(4200);await S('2sq');await g.wait_for_timeout(1100);await S('2sqb')
    print(await g.evaluate('JSON.stringify(__dp.s)'))
    await T('[data-go=deepStart]');await g.wait_for_timeout(2500);await S('3door');
    i=await g.evaluate("__dp.s.R.d.indexOf('train')");await T(f'[data-door="{i}"]');await g.wait_for_timeout(5000);await S('4fight');print(await g.evaluate('JSON.stringify(__dp.s)'))
    await T('[data-s="1"]');await g.wait_for_timeout(1500);await S('4b')
    await g.evaluate("__dp.go('holdInit()')");await g.evaluate("__dp.go('holdScreen()')");await g.wait_for_timeout(900);await S('5hold')
    await g.evaluate("__dp.go('raidScreen(true)')");await g.wait_for_timeout(4500);await S('6raid')
    await T('[data-rf="1,0"]');await g.wait_for_timeout(2500);await S('6b')
    await g.evaluate("__dp.go('raidStart()')");await g.wait_for_timeout(7000);await S('7rf');print(await g.evaluate('JSON.stringify(__dp.s)'))
    print('\n'.join(dict.fromkeys(er)));await g.evaluate("__dp.go('raidResult(true)')");await g.wait_for_timeout(700);await S('8res')
    print('가로 넘침',await g.evaluate('document.documentElement.scrollWidth-innerWidth'));await b.close()
asyncio.run(m())
