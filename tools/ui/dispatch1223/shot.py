import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
OV="""()=>{const o=[],P=document.getElementById('ph').getBoundingClientRect();document.querySelectorAll('#view .btn,#view .am,#view .nn,#view .h1,#view .rec,#view .cht button,#view .nm2,#view .nm3,#view .pnl,#view b,#view .st,#sh.on .bx,#sh.on .btn').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('.cd')&&e.closest('.cd').style.transform!=='none'||e.closest('.ttl'))return;if(r.left<P.left-.5||r.right>P.right+.5||r.bottom>P.bottom+.5||r.top<P.top)o.push('밖 '+e.textContent.slice(0,20));if(e.scrollWidth>e.clientWidth+1&&!['inline'].includes(getComputedStyle(e).display))o.push('넘침 '+e.textContent.slice(0,24))});
const w=document.querySelector('.wal'),h=document.querySelector('.h1');if(w&&h){const g=document.createRange();g.selectNodeContents(h);if(g.getBoundingClientRect().right>w.getBoundingClientRect().left)o.push('제목과 재화 겹침')}
const B=[...document.querySelectorAll('#view .btn,#view .pc,#view .se,#view .hrs')].filter(e=>e.offsetWidth&&!e.closest('.cd'));for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i].getBoundingClientRect(),b=B[j].getBoundingClientRect();if(B[i].contains(B[j])||document.querySelector('.dimm')&&(!B[i].closest('.win')||!B[j].closest('.win')))continue;if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push('칸 겹침 '+B[i].textContent.slice(0,10)+'/'+B[j].textContent.slice(0,10))}return o}"""
bad=0;n=0
def ck(t,ok,d=''):
  global bad,n;n+=1;bad+=not ok
  if not ok:print('실패',t,d)
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for W in ((412,360) if len(sys.argv)<2 else (412,)):
      pg=await b.new_page(viewport={'width':W,'height':1080},device_scale_factor=1.5,is_mobile=True,has_touch=True);er=[];pg.on('pageerror',lambda e:er.append(str(e)));E=pg.evaluate;w=pg.wait_for_timeout
      await pg.goto('file:///home/claude/pat3/index.html');await w(1500)
      async def C(s):
        if s=='.bub':
          x=await (await pg.query_selector(s)).bounding_box();return await pg.touchscreen.tap(x['x']+x['width']/2,x['y']+x['height']/2)
        await pg.click(s,timeout=5000)
      async def sh(k,t=500):
        await w(t);o=await E(OV);ck(k+' 화면',not o,o)
        if W==412:await (await pg.query_selector('#ph')).screenshot(path=k+'.png')
      W8=lambda k:E(f"__.D().w.{k}")
      async def tab(i):await E("document.querySelector('[data-c=\"0\"]').click()");await C(f'[data-v="{i}"]')
      await tab(0);await sh('1a',2500);a=await W8('residualCore');await C('.cht [data-ch="0"]');await w(900);await C('.bub');await sh('1b',300);await w(1200);ck('지도 받기',await W8('residualCore')>a);await C('.cht [data-ch="2"]');await w(700);await C('[data-se="13"]');await sh('1c');await C('[data-a="go1"]');await sh('1d',4500);ck('지도 파견',await E("__.D().tm.filter(t=>t).length")==2);await C('[data-c="8"]');await sh('1e',9000);await C('[data-a="all1"]');await w(1300);ck('지도 모두 받기',await E("__.D().tm.filter(t=>t).length")==0)
      await tab(1);await sh('2a',2600);await C('[data-dr="1"]');await sh('2b');await C('#sh [data-n]:not([disabled])');await C('[data-dr="2"]');await C('#sh [data-n]:not([disabled])');await sh('2c',2200);await C('[data-a="go2"]');await sh('2d',7000);await C('[data-c="8"]');await sh('2e',3500);await C('[data-cl]');await sh('2f',420);await w(900);ck('현장 받기',await E("!__.D().tm.some(t=>t&&t.sec===10)"));await C('.cht [data-ch="0"]');await sh('2g',2500)
      await tab(2);await sh('3a',3000);await C('.pls');await sh('3b');await C('#sh .cht [data-ch="1"]');await C('#sh [data-se="7"]');await sh('3c',300);await C('[data-a="sgo"]');await sh('3d',2500);ck('관제실 파견',await E("__.D().tm[2]?.sec")==7);await C('[data-c="8"]');await w(800);await C('[data-a="all3"]');await sh('3e',420);await w(900);ck('관제실 모두 받기',await E("__.D().tm.every(t=>!t)"))
      await tab(3);await sh('4a',900);await pg.mouse.move(250,420);
      bx=await (await pg.query_selector('.dk')).bounding_box();await pg.mouse.move(bx['x']+200,bx['y']+200);await pg.mouse.down();await pg.mouse.move(bx['x']+60,bx['y']+205,steps=6);await sh('4b',60);await pg.mouse.up();await w(500);ck('의뢰 넘기기',await E("__.D().qi")==1);await C('.cd:nth-child(2) .btn');await sh('4c',1000);ck('의뢰 출동',await E("__.D().q.filter(q=>q.a).length")==1);await C('[data-c="8"]');await w(300);await C('.tk');await sh('4d',420);await w(900)
      for _ in range(5):
        if await pg.query_selector('.cd .btn:not(.off)'):await E("(()=>{const k=__.D().qi;document.querySelectorAll('.cd')[k]?.querySelector('.btn:not(.off)')?.click()})()");await w(700)
      ck('의뢰 요원 겹침 없음',await E("(()=>{const a=__.D().q.filter(q=>q.a&&!q.got).flatMap(q=>q.a);return new Set(a).size===a.length})()"));await sh('4e')
      await tab(4);await sh('5a',3000);await C('.op.em .pls');await C('#sh [data-n]:not([disabled])');await sh('5b',2500);ck('거점 배치',await E("Object.keys(__.D().op).length")==11);await C('.bb');await sh('5c',420);await C('.cht [data-ch="2"]');await sh('5d',2500);await C('[data-c="8"]');await C('[data-a="all5"]');await w(1300);ck('거점 모두 받기',await E("Object.values(__.D().op).every(o=>o[1]<5)"))
      await tab(5);await sh('6a',1200);await C('[data-a="jg"]');await sh('6b',2600);await C('[data-c="8"]');await sh('6c',2500);await C('[data-c="8"]');await sh('6d',1500);ck('원정 14섹터에서 멈춤',await E("__.D().jr.f")==14);await C('[data-a="jb"]');await w(1300);ck('원정 받기',await E("__.D().jr.go")==0)
      await tab(6);await sh('7a',5200);await sh('7b',2500);await C('[data-c="8"]');await w(200);await C('[data-c="8"]');await sh('7c',700);await C('[data-a="hc"]');await sh('7d',420);await w(1500);await C('.cht [data-ch="0"]');await C('[data-hu="4"]');await sh('7e',4500)
      await tab(7);await sh('8a',1800);await C('[data-c="8"]');await sh('8b',3500);await C('[data-c="8"]');await sh('8c',12000);ck('정화 완료',await E("__.D().cl.p[11]")==100);await C('.cht [data-ch="0"]');await C('[data-se="1"]');await sh('8d',2600)
      await tab(8);await sh('9a',2500);await C('.hq5 .o');await sh('9b',2200);await C('.win [data-cl]');await sh('9c',420);await w(900);await sh('9d',1200);await C('[data-a="go9"]');await sh('9e',3000);await C('.win .cl');await sh('9f');ck('본부 파견',await E("__.D().tm.filter(t=>t).length")==2)
      # 움직임: 순간이동, 방향이 바르르 떨리는 것, 발은 멈췄는데 몸만 미끄러지는 것
      await E("document.querySelector('[data-c=\"0\"]').click()");await C('[data-v="2"]');await w(2500)
      r=await E('''()=>new Promise(ok=>{const S=__.V().Sc[0],P=new Map(),o={jump:0,flip:0,slide:0,n:0},t0=performance.now();let lt=t0;(function f(t){const dt=(t-lt)/1000;lt=t;for(const a of S.ag){const q=P.get(a);if(q&&dt>0){const d=Math.hypot(a.x-q.x,a.y-q.y);o.n++;if(d>5)o.jump++;if(a.face!==q.f)o.flip++;if(d/dt>14&&a.walk<.14)o.slide++}P.set(a,{x:a.x,y:a.y,f:a.face})}t-t0<9000?requestAnimationFrame(f):ok(o)})(t0)})''')
      print('움직임 9초',r);ck('순간이동 없음',r['jump']==0,r);ck('방향 떨림 없음',r['flip']<=18,r);ck('미끄러짐 없음',r['slide']<r['n']*.01,r)
      ck('오류',not er,er[:3]);ck('가로 밀림',await E('document.documentElement.scrollWidth<=innerWidth'))
      f=await E("__.fr()");t=await E("performance.now()");await w(1000);print(W,'초당 화면',round((await E("__.fr()")-f)/((await E("performance.now()")-t)/1000)))
    await b.close()
  L=['1a','1c','1d','1e','2a','2d','2e','2f','3a','3c','3d','4a','4b','4c','5a','5c','6a','6c','7a','7c','8a','8b','8c','9a','9b','9d'];
  for q in range(0,len(L),7):
    c=Image.new('RGB',(7*300,652))
    for i,k in enumerate(L[q:q+7]):
      m=Image.open(k+'.png').convert('RGB');m.thumbnail((297,650));c.paste(m,(i*300,0))
    c.save(f'sheet{q//7}.png')
  print(f'{n-bad}/{n}')
asyncio.run(m())
