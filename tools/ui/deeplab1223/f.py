import asyncio,re,sys
from playwright.async_api import async_playwright as P
BOT=re.search(r"BOT='''(.*?)'''",open('bot.py').read(),re.S).group(1).replace('i<3','i<2')
W=int(sys.argv[1]) if len(sys.argv)>1 else 412;HH={412:892,360:640}[W];BOTON=len(sys.argv)<3
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=await b.new_context(viewport={'width':W,'height':HH},device_scale_factor=1.25,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('response',lambda r:er.append('404 '+r.url) if r.status==404 and 'ice_' not in r.url else 0)
    await g.goto('http://localhost:8765/test/fun_lab.html');await g.wait_for_selector('.md',timeout=30000);await g.wait_for_timeout(600);S=lambda n:g.screenshot(path=f'f_{n}.png');w=g.wait_for_timeout;await S('0')
    if BOTON:
      await g.evaluate(BOT)
      # 회피 시험: 장판 안에서 기다리다 0.5초 남았을 때 빠져나오는 손놀림
      await g.evaluate('''()=>{setInterval(()=>{if(window.__k!=='dodge'||mode!=='play')return;let c=null;for(const h of hazards)if((!h.kind||h.kind==='circle')&&Math.hypot(p.x-h.x,p.y-h.y)<h.r+10&&(!c||h.t<c.t))c=h;if(!c){touch=null;return}if(c.t>.55){touch=null;return}let dx=p.x-c.x,dy=p.y-c.y,n=Math.hypot(dx,dy);if(n<2){dx=1;dy=0;n=1}touch={id:-1,x:0,y:0,dx:dx/n*35,dy:dy/n*35}},8)}''')
    ov=lambda:g.evaluate("document.documentElement.scrollWidth-innerWidth+'/'+(document.querySelector('#dp').hidden?0:document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight)")
    for k in('pact','dodge','part','ecl','nem'):
      await g.evaluate(f"__dp.go('funHome()')");await w(300);await g.evaluate(f"window.__k='{k}'");await g.click(f'[data-fn={k}]');await w(1500);n=0;t=0
      while t<110:
        s=await g.evaluate("({v:__dp.go('view'),m:__dp.s.mode,F:__dp.go('({slow:F.slow,ecl:F.ecl,g:F.g,brk:F.brk,tot:F.tot,nl:F.nl,rd:F.rd,mul:F.mul,bc:F.bc})')})");await w(350);t+=.35
        if s['v']=='pact':
          await S(f'{k}_p{n}');n+=1;await ov()
          if (s['F']['rd'] or 0)>=3:await g.evaluate("document.querySelector('[data-pc=out]').click()")
          else:await g.evaluate("document.querySelector('[data-pc]').click()")
          await w(1200)
        elif s['v']=='result':break
        else:
          if k=='ecl':await g.evaluate("eval(0);__dp.go('eclGo()')")
          sp=(k=='dodge' and s['F']['slow']>0) or (k=='ecl' and 0<s['F']['ecl']<6.5) or (k=='part' and s['F']['brk'] and int(t*3)%5==0) or (k in('nem','pact') and int(t/.35)%14==5) or n==0
          if sp and n<6:await S(f'{k}_{n}');n+=1
      await w(900);await S(f'{k}_z');print(k,round(t),'초',s['F'],await g.evaluate("document.querySelector('#dp h1')?.textContent+' '+(document.querySelector('.tm2')?.textContent||'')"),'넘침',await ov(),er)
    await b.close()
asyncio.run(m())
