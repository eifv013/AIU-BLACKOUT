import asyncio,sys
from playwright.async_api import async_playwright as P
W,H=int(sys.argv[1]),int(sys.argv[2])
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=W<800,has_touch=True);er=[]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));g.on('console',lambda c:('zfx' in c.text or 'rror' in c.text and '404' not in c.text) and er.append(c.text[:400]))
    # 시계를 손으로 넘겨 원하는 순간을 찍음
    await g.add_init_script("(()=>{const o=performance.now.bind(performance);window.__k=1;let b=0,l=0;performance.now=()=>{const n=o();b+=(n-l)*window.__k;l=n;return b}})()")
    await g.goto('http://localhost:8765/test/hud_lab.html');await g.wait_for_selector('#hvHq',timeout=60000);await g.wait_for_timeout(1500)
    print(await g.evaluate("(()=>{const r=ZFX.init();return r+' '+(ZFX.gl?ZFX.gl.getError():'')})()"))
    names=[]
    async def fuse():
      await g.evaluate("document.querySelector('[data-k=\"0\"]').click()");await g.wait_for_timeout(6000)
      for i,t in enumerate((.12,.28,.42,.5,.8,1.15,1.38,1.47)):
        await g.evaluate("""t=>{document.querySelectorAll('.zfuse').forEach(e=>e.remove());const o=performance.now;const d=zFuse({img:'hud/z/b/nightfall.webp',c:'#b68cff'},{img:'hud/z/b/reaper.webp',c:'#ff4a5c'},'스칼렛 크레센트',document.body,()=>{},{dur:1.55});document.getAnimations().filter(a=>d.contains(a.effect.target)).forEach(a=>{a.pause();a.currentTime=t*1000});
         ZFX.run(()=>false);const g=ZFX.gl;g.uniform1f(ZFX.U('fuse','t'),t+3);g.uniform1f(ZFX.U('fuse','q'),t/1.55);ZFX.draw();const im=new Image();im.src=ZFX.cv.toDataURL();im.style.cssText='position:absolute;inset:0;width:100%;height:100%';d.replaceChild(im,ZFX.cv)}""",t)
        await g.wait_for_timeout(250);await g.screenshot(path=f'/tmp/f{i}.png')
      await g.evaluate("document.querySelectorAll('.zfuse').forEach(e=>e.remove())")
    await fuse()
    async def ent(k):
      for i,(z,o) in enumerate(((0.02,0),(.35,0),(.62,0),(.9,0),(1,.3))):
        await g.evaluate("""async([k,z,o])=>{document.querySelectorAll('.zent').forEach(e=>e.remove());const src='hud/z/k'+k+'.webp',im=await ZFX.load(src),K=ZEN[k],W=document.body.clientWidth,H=document.body.clientHeight,d=document.createElement('div');d.className='zent full'+(o?' o':'');d.style.setProperty('--r','0');document.body.append(d);ZFX.run(()=>false);ZFX.use('enter',W,H);const g=ZFX.gl,u=n=>ZFX.U('enter',n);ZFX.tex(src,im);
          const as=W/H,ia=im.width/im.height,e=K.e;let ih=Math.max(1.02,(as*.5)/(ia*Math.min(e[0],1-e[0])));g.uniform1f(u('V'),K.v);g.uniform1f(u('Cy'),Math.min(e[1]*ih,Math.max(1-(1-e[1])*ih,.52)));g.uniform2f(u('E'),e[0],e[1]);g.uniform2f(u('I'),ih*ia,ih);g.uniform1f(u('M'),k);g.uniform3fv(u('C'),ZFX.rgb(K.c));g.uniform1f(u('t'),2+z);g.uniform1f(u('z'),z);g.uniform1f(u('o_'),o);ZFX.draw();const m=new Image();m.src=ZFX.cv.toDataURL();m.style.cssText='position:absolute;inset:0;width:100%;height:100%';d.append(m);await m.decode()}""",[k,z,o])
        await g.wait_for_timeout(150);await g.screenshot(path=f'/tmp/e{k}{i}.png')
      await g.evaluate("document.querySelectorAll('.zent').forEach(e=>e.remove())")
    for k in range(4):await ent(k)
    print(er[:5]);await b.close()
asyncio.run(m())
