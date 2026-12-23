import asyncio,sys,json
from playwright.async_api import async_playwright as P
MODE=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 1;SHOT=len(sys.argv)>3
BOT='''()=>{window.__spd=3;const o=performance.now.bind(performance),b=o();
 setInterval(()=>{try{if(mode!=='play'||!p||document.body.classList.contains('dpPv')){touch=null;return}let x=0,y=0;for(const e of enemies){if(e.hp<=0)continue;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(d<190){const w=(190-d)/190*(e.type==='boss'?3:1);x+=dx/d*w;y+=dy/d*w}}
 for(const h of hazards){const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy)||1;if(d<h.r+30){x+=dx/d*3;y+=dy/d*3}}
 const a=(time*.5)%6.28;x+=Math.cos(a)*.35;y+=Math.sin(a)*.35;const n=Math.hypot(x,y);touch=n>.12?{id:-1,x:0,y:0,dx:x/n*35,dy:y/n*35}:null}catch(e){}},50)}'''
async def deep(b,r,smart):
    c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=1,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);await g.evaluate(BOT)
    ev=lambda s:g.evaluate(s);out=[]
    if MODE=='raid':
        await ev(f"__dp.go('rd={r%3};raidStart()')");t=0
        while t<130:
            await g.wait_for_timeout(500);t+=.5;s=await ev('__dp.s')
            if s['view']=='rres':break
        print('raid diff',r%3,'시간',t,await ev("document.querySelector('#dp h1').textContent"),'hp',s['hp'],s['max'],er);await c.close();return
    await ev("__dp.go('deepStart()')");await g.wait_for_timeout(1500);last=None;t=0;k=0
    while t<420:
        s=await ev('__dp.s');v=s['view'];await g.wait_for_timeout(400);t+=.4
        if s['busy']:continue
        if v=='doors' and s['mode']!='play':
            d=s['R']['d'];key=(s['R']['n'])
            pr=['boss','heal' if s['hp']<s['max']*.45 else 'x','train','elite','relic','shop','supply','heal'];i=min(range(len(d)),key=lambda q:pr.index(d[q]) if d[q] in pr else 99) if smart else __import__('random').randrange(len(d))
            out.append(f"{key}:{d[i]}:{int(s['hp'])}@{int(t)}s/lv{s['lv']}/r{s['rel']}")
            if SHOT:await g.screenshot(path=f'r_{k:02d}d.png');k+=1
            print(out[-1],flush=True)
            await g.locator(f'[data-door="{i}"]').click(timeout=5000);await g.wait_for_timeout(900)
        elif v=='relic':
            await g.wait_for_timeout(1500)
            if SHOT:await g.screenshot(path=f'r_{k:02d}r.png');k+=1
            await ev("document.querySelector('.fs18En')?.click()")
        elif v=='shop':
            await g.wait_for_timeout(1500)
            if SHOT:await g.screenshot(path=f'r_{k:02d}s.png');k+=1
            await ev("document.querySelector('.fs18Back')?.click()")
        elif v=='fight' and SHOT and int(t*10)%16==0:await g.screenshot(path=f'r_{k:02d}f.png');k+=1
        elif v=='fuse' and SHOT:await g.screenshot(path=f'r_{k:02d}u.png');k+=1
        elif v=='result':break
    if t>=420:print("시간초과",s)
    print('성공' if '성공' in (await ev("document.querySelector('#dp h1')?.textContent")) else '실패',int(t),'초',out,'끝 hp',s['hp'] and int(s['hp']),er)
    if SHOT:await g.wait_for_timeout(500);await g.screenshot(path=f'r_{k:02d}z.png')
    await c.close()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for i in range(N):await deep(b,i,i%2==0)
    await b.close()
asyncio.run(m())
