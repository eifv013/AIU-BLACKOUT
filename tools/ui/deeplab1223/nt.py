import asyncio,re,sys
from playwright.async_api import async_playwright as P
BOT=re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S).group(1).replace('i<3','i<2')
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=1.25,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda x:er.append('C '+x.text[:200]) if x.type in('error','warning') and 'ice' not in x.text and '404' not in x.text and 'Audio' not in x.text else 0)
    g.on('response',lambda r:er.append('404 '+r.url) if r.status==404 and 'ice_' not in r.url else 0)
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000);w=g.wait_for_timeout;S=lambda n:g.screenshot(path=f'n_{n}.png');G=lambda c:g.evaluate(f"__dp.go({c!r})")
    await g.evaluate(BOT)
    # 1) 숙적: 전선 출격
    await G("(holdInit(),H.sel=12,N.lv=3,0)");await G("holdSortie()")
    seen=set()
    for i in range(260):
      await w(200)
      s=await G("({v:view,t:TK.t0?time-TK.t0:0,e:FO.map(q=>q.k).join(),n:!!document.querySelector('.nmc'),nb:!!document.querySelector('.nmb'),lv:N.lv,end:0})")
      if s['v']=='hold' and i>20:break
      for k,cd in(('sw','5' in s['e'].split(',') and not s['nb'] and s['t']>2.7),('cut',s['n']),('nf',s['nb'] and s['t']>9),('ob',s['t']>.7 and s['t']<2),('ch','1' in s['e'].split(',') or '2' in s['e'].split(','))):
        if cd and k not in seen:seen.add(k);await S(k)
    await w(700);await S('got');print('전선 숙적',seen,s,er)
    # 2) 부위 파괴 4종
    for r in range(4):
      await G("home()");await w(300);await G(f"(rb={r},rd=0,0)");await G("raidStart()");n=0;last=0
      for i in range(260):
        await w(250);s=await G("({v:view,b:X.brk,t:TK.t0?time-TK.t0:0,h:boss?boss.hp/boss.maxHp:0})")
        if s['v']=='rres':break
        if s['b']!=last:last=s['b'];await w(250);await S(f'pt{r}_{n}');n+=1
      await w(700);print('요격',r,s,await g.evaluate("document.querySelector('.tm2')?.textContent"),er)
      if r==2:await S('rres')
    # 3) 계약
    await G("home()");await w(300);await G("(chap=1,deepStart())");await w(1800);await G("(R.n=1,R.bag={credits:1500,parts:30},p.maxHp=p.hp=900,arm(4),doors())");await w(700);await S('pk0');await g.click('[data-alt]');await w(1100);await S('pk1');await g.click('[data-pc]');await w(1900);await S('pk2')
    await G("(R.on=['dark','bomb','elite'],R.mul=3.8,R.t=['전투','전투','전투'],R.d=['relic','relic','train'],R.nm=9,enter(0))");await w(6000);await S('pk3')
    for i in range(200):
      await w(300);v=await G("view")
      if v!='fight':break
      if '2' in (await G("FO.map(q=>q.k).join()")) and 'c2' not in seen:seen.add('c2');await S('pk4')
    await w(900);await S('pk5');print('계약',v,await G('JSON.stringify([R&&R.bag,R&&R.mul,p.hp])'),er)
    await b.close()
asyncio.run(m())
