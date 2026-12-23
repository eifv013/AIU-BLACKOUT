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
    G=lambda c:g.evaluate(f"__dp.go({c!r})");w=g.wait_for_timeout
    await S('01');await T('[data-go=deep]');await w(4500);await S('02');await T('[data-go=deepStart]');await w(1600);await S('03')
    await G("train()");await w(600);await S('04');await G("LV[team[1]].l=3;branch(team[1])");await w(600);await S('05')
    await G("LV[team[0]].l=3;LV[team[1]].l=3;arm();R.n=3;add(R.bag,[['credits',5400],['parts',64],['alloy',4],['tacticalData',6]]);doors()");await w(700);await S('06')
    await T('[data-out]');await w(700);await S('07');await g.locator('.dpPs [data-x="1"]').click()
    await G("view='fight';battle({title:'t',need:60,gap:.3,hpK:3,spd:1,con:.3,win(){},lose(){}});TK.g={nf01:1,nf02:.5}");await w(2600);await S('08')
    await g.dispatch_event('[data-f=nf01]','pointerdown');await w(330);await S('09');await w(1100);await S('10');await g.dispatch_event('[data-s="1"]','pointerdown');await w(250);await S('11')
    await G("R.n=6;halt();doors()");await w(700);await S('12');await G("result('win')");await w(900);await S('13')
    await G("holdInit();holdScreen()");await w(800);await S('14');await T('[data-sc="17"]');await T('[data-pick="0"]');await w(300);await S('15')
    await G("holdSheet();got([['credits',4500],['alloy',4],['parts',51]],'침식 정화')");await w(700);await S('16')
    await G("raidScreen(true)");await w(4500);await S('17');await G("raidResult(true,36.4)");await w(1000);await S('18')
    print('가로 넘침',await g.evaluate('document.documentElement.scrollWidth-innerWidth'),'세로 넘침',await g.evaluate("[...document.querySelectorAll('#dp')].map(e=>e.scrollHeight-e.clientHeight).join()"))
    print('\n'.join(dict.fromkeys(er)));await g.evaluate("__dp.go('raidResult(true)')");await g.wait_for_timeout(700);await S('8res')
    print('가로 넘침',await g.evaluate('document.documentElement.scrollWidth-innerWidth'));await b.close()
asyncio.run(m())
