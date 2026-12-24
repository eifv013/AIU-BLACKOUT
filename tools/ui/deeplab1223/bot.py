import asyncio,sys,json
from playwright.async_api import async_playwright as P
MODE=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 1;SHOT=len(sys.argv)>3
BOT='''()=>{const u=update;update=function(dt){for(let i=0;i<3;i++)if(mode==='play')u(Math.min(dt,.034))};const o=performance.now.bind(performance),b=o();
 setInterval(()=>{try{if(mode!=='play'||!p||document.body.classList.contains('dpPv')){touch=null;return}let x=0,y=0;for(const e of enemies){if(e.hp<=0)continue;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(d<190){const w=(190-d)/190*(e.type==='boss'?3:1);x+=dx/d*w;y+=dy/d*w}}
 for(const h of hazards){const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy)||1;if(d<h.r+30){x+=dx/d*3;y+=dy/d*3}}
 if(boss&&boss.hp>0){const dx=boss.x-p.x,dy=boss.y-p.y,d=Math.hypot(dx,dy)||1;if(d>210){x+=dx/d*1.2;y+=dy/d*1.2}}const a=(time*.5)%6.28;x+=Math.cos(a)*.35;y+=Math.sin(a)*.35;const n=Math.hypot(x,y);touch=n>.12?{id:-1,x:0,y:0,dx:x/n*35,dy:y/n*35}:null;if(!window.__bx||performance.now()-window.__bx>500){window.__bx=performance.now();const f=document.querySelector('#dpHud .fu.rdy');if(f)f.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));else{const t=document.querySelector('#dpHud .tg.lk');t&&t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}}}catch(e){}},16)}'''
import re as _r
GB=_r.search(r"BOT='''(.*?)'''",open('g.py').read(),_r.S).group(1)
async def deep(b,r,smart):
    c=await b.new_context(viewport={'width':360,'height':640},device_scale_factor=1,has_touch=True,is_mobile=True);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);await g.evaluate(GB,int(__import__('os').environ.get('SP','3')));await g.evaluate("__dp.go(`window.__lg=[];setInterval(()=>{if(view==='fight'&&mode==='play'&&p){const o=window.__lg,l=o[o.length-1],x={f:R&&R.n+1,g:R&&TK.obs?'봉인':TK.zn?'점거':TK.boss?'보스':'기타',t:+(time-TK.t0).toFixed(1),hp:Math.round(p.hp/p.maxHp*100),c:TK.count?.(),tr:(l&&l.f===(R&&R.n+1)&&l.tr||[]),en:enemies.length,el:enemies.filter(e=>e.elite&&!e.obk).map(e=>Math.round(Math.hypot(e.x-p.x,e.y-p.y))+':'+Math.round(e.hp/e.maxHp*100)+(e.nem?'n':'')).join(),ob:TK.obs&&TK.obs.map(e=>Math.round(e.hp/e.maxHp*100)).join()};if(time-TK.t0>45&&(x.tr.length*12+45)<time-TK.t0)x.tr.push([TK.count(),enemies.length,enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<220).length,Math.round(Math.hypot(touch?.dx||0,touch?.dy||0)),Object.keys(p.fusions).length,x.el].join(' '));if(l&&l.f===x.f)Object.assign(l,x);else o.push(x)}},100)`)")
    ev=lambda s:g.evaluate(s);out=[]
    if MODE=='raid':
        await ev(f"__dp.go('rd={r%3};raidStart()')");t=0
        while t<150:
            await g.wait_for_timeout(500);t+=.5;s=await ev('__dp.s')
            if s['boss']:B0=s['boss'];CT=s['count']
            if s['view']=='rres':break
        print(await ev("document.querySelector('.gr')?.textContent+' '+document.querySelector('.tm2')?.textContent"),'raid diff',r%3,'시간',t,await ev("document.querySelector('#dp h1').textContent"),'hp',s['hp'],'보스',B0,CT,er);await c.close();return
    await ev("__dp.go('deepStart()')");await g.wait_for_timeout(1500);last=None;t=0;k=0
    while t<520:
        s=await ev('__dp.s');v=s['view'];await g.wait_for_timeout(400);t+=.4
        if s['busy']:continue
        if v=='doors' and s['mode']!='play':
            d=s['R']['d'];key=(s['R']['n'])
            pr=['boss','heal' if s['hp']<s['max']*.45 else 'x','train','elite','relic','shop','supply','heal'];i=min(range(len(d)),key=lambda q:pr.index(d[q]) if d[q] in pr else 99) if smart else __import__('random').randrange(len(d))
            out.append(f"{key}:{d[i]}{s['R']['t'][i]}:{int(s['hp'])}@{int(t)}s/{s['lv']}/r{s['rel']}")
            if SHOT:await g.screenshot(path=f'r_{k:02d}d.png');k+=1
            pass
            try:
                await ev(f"document.querySelector('[data-door=\"{i}\"]').click()");await g.wait_for_timeout(900)
            except Exception as e:
                print('STUCK',i,await ev('JSON.stringify(__dp.s)'),await ev("document.querySelector('#dp').innerText.slice(0,200)+'|'+document.querySelector('#dp').hidden+'|'+document.querySelector('#dp').className"),out[-3:],er,flush=True);await g.screenshot(path='stuck.png');return
        elif v=='relic':
            await g.wait_for_timeout(1500)
            if SHOT:await g.screenshot(path=f'r_{k:02d}r.png');k+=1
            await ev("document.querySelector('.fs18En')?.click()")
        elif v in('train','branch'):
            await g.wait_for_timeout(500);await ev("(()=>{const q=[...document.querySelectorAll('[data-tr]:not(.mx),[data-br]')];(q.find(x=>x.textContent.includes('융합'))||q[Math.random()*q.length|0])?.click()})()")
        elif v=='shop':
            await g.wait_for_timeout(1500)
            if SHOT:await g.screenshot(path=f'r_{k:02d}s.png');k+=1
            await ev("document.querySelector('.fs18Back')?.click()")
        elif v=='fight' and SHOT and int(t*10)%16==0:await g.screenshot(path=f'r_{k:02d}f.png');k+=1
        elif v=='fuse' and SHOT:await g.screenshot(path=f'r_{k:02d}u.png');k+=1
        elif v=='result':break
    if t>=520:print("시간초과",s)
    print('성공' if '성공' in (await ev("document.querySelector('#dp h1')?.textContent")) else '실패',int(t),'초','끝 hp',s['hp'] and int(s['hp']),er)
    print(await ev('JSON.stringify(__lg)'))
    if SHOT:await g.wait_for_timeout(500);await g.screenshot(path=f'r_{k:02d}z.png')
    await c.close()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for i in range(N):await deep(b,i,True)
    await b.close()
asyncio.run(m())
