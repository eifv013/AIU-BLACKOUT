import asyncio,sys
from playwright.async_api import async_playwright as P
W,H=int(sys.argv[1]),int(sys.argv[2])
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page(viewport={'width':W,'height':H},is_mobile=W<800,has_touch=True);er=[]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));g.on('console',lambda c:c.type in('warning','error') and '404' not in c.text and 'Audio' not in c.text and er.append(c.text[:300]))
    # 시간을 1/12로 늦춰 순간순간을 찍음
    await g.add_init_script("""(()=>{const K=window.__K=12;const o=performance.now.bind(performance),t0=o();let slow=false,base=0,at=0;window.__slow=v=>{const n=performance.now();slow=v;base=n;at=o()};performance.now=()=>slow?base+(o()-at)/K:base+(o()-at);const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,slow?ms*K:ms,...a);const an=Element.prototype.animate;Element.prototype.animate=function(k,x){const a=an.call(this,k,x);if(slow)a.playbackRate=1/K;return a};window.__t=()=>performance.now()})()""")
    await g.goto('http://localhost:8765/test/hud_lab.html');await g.wait_for_selector('#hvHq',timeout=60000);await g.wait_for_timeout(2000)
    await g.evaluate("document.querySelector('#hvHq').remove()")
    for e in(0,1,2):
      for k in((0,) if e!=1 else(0,1,2,3)):
        n='abc'[e]+str(k);await g.evaluate("([e,k])=>{const T=['deep','hold','raid','nem'];__dp.go('home()');__dp.go('busy=false');window.__e=e;__slow(true);const m=document.querySelector(`.md[data-go=${T[k]}]`),r=m.getBoundingClientRect();const el=document.querySelector('#dp');const fn={0:'squadScreen(true)',1:'holdScreen()',2:'raidScreen(true)',3:'nemScreen()'}[k];window.__z=performance.now();const o={icon:'hud/z/'+['sum','obe','eli','exe'][k]+'.webp',src:el,team:[{img:'hud/z/b/nightfall.webp',c:'#b68cff'},{img:'hud/z/b/reaper.webp',c:'#ff4a5c'},{img:'hud/z/b/vortex.webp',c:'#9d5cff'}]};window.__p=zEnter(e,k,r,async()=>{__dp.go(fn)},document.body,o)}",[e,k])
        for i,t in enumerate([(.2,.34,.6,.84,.99,1.13),(.12,.22,.32,.44,.56,.72),(.2,.42,.62,.86,1.0,1.18)][e]):
          while await g.evaluate("(performance.now()-window.__z)/1000")<t:await g.wait_for_timeout(20)
          await g.screenshot(path=f'/tmp/t_{n}{i}.png')
        await g.evaluate("__slow(false)");await g.wait_for_timeout(2500);await g.evaluate("document.querySelectorAll('.zgate,.zbreak,.zsquad').forEach(e=>e.remove())")
    print(er[:5]);await b.close()
asyncio.run(m())
