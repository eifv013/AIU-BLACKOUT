"""새 목표 검사: python3 g.py seal|zone|hold2|raid|chase [횟수] [빠르기] [사진]"""
import asyncio,sys
from playwright.async_api import async_playwright as P
K=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 1;SP=int(sys.argv[3]) if len(sys.argv)>3 else 3;SH=len(sys.argv)>4
BOT='''(SP)=>{window.__dp.go("window.__g=()=>({TK,SQ,X,FO,view})");const u=update;update=function(dt){for(let i=0;i<SP;i++)if(mode==='play')u(Math.min(dt,.034))};
setInterval(()=>{try{const {TK,view}=__g();if(mode!=='play'||view!=='fight'||document.body.classList.contains('dpPv')){touch=null;return}let x=0,y=0;const E=enemies.filter(e=>e.hp>0);
for(const e of E){if(e.obk)continue;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,R=TK.zn?75:TK.mk?60:TK.obs?95:120;if(d<R){const w=(R-d)/R*(e.type==='boss'?3:1);x+=dx/d*w;y+=dy/d*w}}
for(const h of hazards){const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy)||1;if(d<h.r+25){x+=dx/d*3;y+=dy/d*3}}
let g=null,k=1.3,s=0;if(TK.mk&&!TK.obs&&!TK.zn){g=TK.mk;k=3}else if(TK.zn&&TK.zn.v<1){g=TK.zn;s=35;k=2}else if(TK.obs){g=window.__ot&&TK.obs.includes(__ot)&&__ot.hp>0?__ot:TK.obs.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];window.__ot=g;s=95;k=1.6}else if(boss&&boss.hp>0){g=boss;s=190}
if(g){const dx=g.x-p.x,dy=g.y-p.y,d=Math.hypot(dx,dy)||1;if(d>s){x+=dx/d*k;y+=dy/d*k}}else{x+=Math.cos(time*.5)*.35;y+=Math.sin(time*.5)*.35}
const n=Math.hypot(x,y);touch=n>.12?{id:-1,x:0,y:0,dx:x/n*35,dy:y/n*35}:null;const nw=performance.now();if(nw-(window.__bx||0)>400){window.__bx=nw;const f=document.querySelector('#dpHud .fu.rdy');if(f&&!(boss&&!TK.sg&&TK.st?.length&&Math.random()<.6))for(const n of['pointerdown','pointerup'])f.dispatchEvent(new PointerEvent(n,{bubbles:true}));else for(const n of['pointerdown','pointerup'])document.querySelector('#dpHud .tg.lk')?.dispatchEvent(new PointerEvent(n,{bubbles:true}))}}catch(e){window.__be=String(e)}},16)}'''
async def one(b,r):
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.3,has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]))
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=40000);await g.evaluate(BOT,SP);ev=lambda s:g.evaluate("s=>__dp.go(s)",s);w=g.wait_for_timeout
    a=''
    if K in('seal','zone','방어','섬멸'):
        fl=[1,3,5][r%3];await ev('deepStart()');await w(2500);t={'seal':'봉인','zone':'점거','방어':'방어','섬멸':'섬멸'}[K]
        await ev(f"(R.n={fl},R.nm=9,arm({[2,3,4][r%3]}),doors(),R.d[0]='supply',R.t[0]='{t}',enter(0))");a=f'{fl+1}층'
    elif K=='hold2':
        s=[12,18,14,8][r%4];await ev(f"(holdInit(),N.met=1,N.lv=1,H.sel={s},Math.random=(o=>()=>o())(Math.random),0)");await ev(f"(holdScreen(),holdSortie())");a=f'섹터{s}'
    elif K=='raid':await ev(f"(rd={r%3},raidStart())");a=f'난이도{r%3}'
    elif K=='chase':await ev(f"(N.lv={1+r%4},N.wd=1,team=[0,22,13],nemHunt())");a=f'LV{1+r%4}'
    t=0;await w(1200);n=0;log=[]
    v0=await ev('view')
    while t<150:
        await w(300);t+=.3;s=await ev("({v:view,t:time-TK.t0,h:p.hp/p.maxHp,c:TK.count?.(),en:enemies.length,far:enemies.map(e=>Math.round(Math.hypot(e.x-p.x,e.y-p.y))).sort((a,b)=>a-b).filter((_,i)=>i%6==0).join(),cv:TK.cv,sn:TK.sn,sa:TK.sa,fcv:TK.fcv})")
        if s['v']=='fight':last=s
        if K=='섬멸' and int(t/.3)%20==0:print(round(s['t']),s['c'],s['en'],s['far'])
        if SH and s['v']=='fight' and n<24 and int(t/.3)%(3 if K!='raid' else 2)==0:await g.screenshot(path=f'g_{K}{n:02d}.png');n+=1
        if s['v'] not in('fight',):break
    res=s['v'];h=await g.evaluate("document.querySelector('#dp h1')?.textContent+'|'+(document.querySelector('.tm2')?.textContent||'')")
    if SH:await w(700);await g.screenshot(path=f'g_{K}z.png')
    print(K,a,'→',res,h,'| 게임 시간',round(last['t'],1),'체력',round(last['h'],2),'적',last['en'],'침식',last['cv'],'저지',last['sn'],last['sa'],er,await g.evaluate('window.__be'),flush=True);await c.close()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for i in range(N):await one(b,i+(int(sys.argv[5]) if len(sys.argv)>5 else 0))
    await b.close()
asyncio.run(m())
