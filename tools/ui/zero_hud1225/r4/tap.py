import asyncio,sys
from playwright.async_api import async_playwright as P
U=sys.argv[1];W,H=int(sys.argv[2]),int(sys.argv[3])
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True);g=await c.new_page();er=[];ms=set()
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('response',lambda r:r.status>=400 and ms.add(r.url[-40:]));cd=await c.new_cdp_session(g)
    await g.goto(U);await g.wait_for_selector('#hvBar',timeout=90000);await g.evaluate("document.querySelector('[data-k=\"0\"]').click()");await g.wait_for_timeout(6000);E=g.evaluate;w=g.wait_for_timeout
    pos=lambda s:E("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height*.45]}",s)
    async def tap(s):await g.touchscreen.tap(*await pos(s))
    async def T(t,*a):await cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(a)]})
    S=lambda s:E("s=>__dp.go(s)",s);lead="SQ.findIndex(m=>!m.o)"
    await E("window.__ev=[];for(const t of['pointerdown','pointerup','pointercancel','lostpointercapture'])addEventListener(t,e=>{__ev.push(t.slice(7)+e.pointerId+(e.target.className||e.target.id));__ev.length>14&&__ev.shift()},true);0")
    for v in(2,):
      await S("for(const m of SQ)m.sw=m.o?0:1e9;p.hp=p.maxHp;for(const k in p.fusions){TK.g=TK.g||{};TK.g[k]=.2}")
      a=await S(lead);n=(a+1)%3;await tap(f'.tg[data-s="{n}"]');await w(500);r=[('탭하면 교대',await S(lead)==n)]
      await g.screenshot(path=f'/tmp/sw{v}.png');r.append(('남은 시간',await E("[...document.querySelectorAll('.ls')].map(e=>e.textContent).join('/')")))
      x,y=await pos('.sd .tg');q=await S("[p.x,p.y]");l=await S(lead);await S("for(const m of SQ)m.sw=m.o?0:1e9")
      await T('touchStart',(x,y));
      for i in range(1,8):await T('touchMove',(x+(-6 if x>W/2 else 6)*i,y));await w(30)
      await w(600);q2=await S("[p.x,p.y]");
      # 끄는 중에 화면이 다시 그려져도 계속 움직이는지
      await E('n=>hvSet(n)',v);await w(400);q3=await S("[p.x,p.y]");await T('touchEnd');await w(100);q4=await S("[p.x,p.y]");await w(500);q5=await S("[p.x,p.y]")
      d=lambda a,b:round(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5)
      r+=[('버튼에서 끌면 이동',d(q,q2)>20),('다시 그려도 이동',d(q2,q3)>15),('떼면 멈춤',d(q4,q5)<12),('끌 때 교대 안 됨',await S(lead)==l)]
      # 한 손가락 이동 중 다른 손가락으로 교대
      await T('touchStart',(W/2,H-60));await T('touchMove',(W/2+30,H-60));await w(200);x,y=await pos('.sd .tg');n=int(await E("document.querySelector('.sd .tg').dataset.s"))
      await T('touchStart',(W/2+30,H-60),(x,y));await w(60);t1=await S('!!touch');await T('touchEnd');await w(200);r.append(('이동하면서 교대',t1 and await S(lead)==n));await S('for(const m of SQ)m.sw=m.o?0:1e9;touch={id:77,x:0,y:0,dx:30,dy:0}');j=(n+1)%3;await S(f'swap({j})');r.append(('교대 뒤 이동 유지',await S('!!touch') and await S(lead)==j));await S('touch=null')
      await S("for(const k in p.fusions)TK.g[k]=1");await w(200);k=await E("document.querySelector('.fu').dataset.f");await tap('.fu');await w(500);r.append(('융합',await S(f"TK.g['{k}']<.5")));await w(2600)
      r.append(('엄지 자리 비움',await E("Math.round(document.documentElement.clientHeight-Math.max(...[...document.querySelectorAll('.sd .tg,.sd .fu,.sd .sk')].map(e=>e.getBoundingClientRect().bottom)))")))
      await tap('.pz');await w(300);z=await E("!!document.querySelector('.dpPs')");r.append(('일시정지',z));z and await tap('.dpPs [data-x="1"]');await w(300);print(v,r)
    print('깨진 그림',await E("[...document.images].filter(i=>i.complete&&i.src&&!i.naturalWidth).length"),er[:4],ms);await b.close()
asyncio.run(m())
