"""제로 섹터 전투 화면 검사(2026-12-25): 콘텐츠 진입 격리문, 전투 화면 2번, 교대, 끌기, 융합, 처형자 등장. 쓰기: zero_hud_check.py 폭 높이 [사진 폴더]"""
import asyncio,sys,re,pathlib,os
from playwright.async_api import async_playwright as P
Q=pathlib.Path(__file__).resolve().parent;BOOT=re.search(r'BOOT="""(.*?)"""',(Q/'zero_check.py').read_text(),re.S).group(1)
W,H=int(sys.argv[1]),int(sys.argv[2]);SH=sys.argv[3] if len(sys.argv)>3 else None;bad=n=0
def ck(t,ok,d=''):
  global bad,n;n+=1;bad+=not ok;print('통과' if ok else '실패',t,d,flush=True)
async def m():
  async with P() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True);er=[]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));g.on('console',lambda c:('zfx' in c.text or c.type=='error' and '404' not in c.text) and er.append(c.text[:200]));w=g.wait_for_timeout
    if os.environ.get('ZAPP'):
      D=Q.parents[1]/'docs/test'
      async def srv(r):
        f=D/r.request.url.split('/AIU-BLACKOUT/test/')[1].split('?')[0];await (r.fulfill(path=str(f),headers={'Access-Control-Allow-Origin':'*'}) if f.is_file() else r.fulfill(status=404,headers={'Access-Control-Allow-Origin':'*'}))
      loc=[]
      async def no(r):loc.append(r.request.url);await r.abort()
      await g.route(re.compile('eifv013.github.io/AIU-BLACKOUT/test/'),srv);await g.route(re.compile(r'localhost:8765/test/(map|hud|fx|deep|audio)/'),no);await g.add_init_script('window.AIU_FORCE_APP=1')
    await g.goto('http://localhost:8765/test/index.html',timeout=120000);await w(4000);await g.evaluate(BOOT,27);await w(900);await g.click('.zsB');fr=None
    for _ in range(80):
      await w(300);fr=next((f for f in g.frames if f.url.startswith('blob:')),None)
      try:
        if fr and await fr.evaluate("!!window.__dp&&!!document.querySelector('#dp .md')") and not await g.evaluate("!!document.querySelector('#zsG')"):break
      except Exception:pass
    F=fr.evaluate;ev=lambda s:F("s=>__dp.go(s)",s)
    async def shot(k):
      if SH:await g.screenshot(path=f'{SH}/{k}.png')
    IMG="""async()=>{const S=new Set();document.querySelectorAll('body *').forEach(e=>{if(e.tagName==='IMG'&&e.src&&!e.src.startsWith('data:'))S.add(e.src);for(const q of[null,'::before','::after'])for(const x of getComputedStyle(e,q).backgroundImage.matchAll(/url\\("([^"]+)"\\)/g))if(!x[1].startsWith('data:'))S.add(x[1])});const bad=[];for(const u of S){const i=new Image();i.setAttribute('src',u);await i.decode().catch(()=>bad.push(u.slice(-50)))}return bad}"""
    # 진입 격리문
    for go,v in(('deep','squad'),('hold','hold'),('raid','raid'),('nem','nem')):
      await fr.click(f'[data-go={go}]',no_wait_after=True);await w(420);z=await F("document.querySelectorAll('.zgate').length");await shot('g_'+go)
      for _ in range(40):
        await w(150)
        if not await F("!!document.querySelector('.zgate')"):break
      x=await ev('view');im=await F(IMG);ck('격리문으로 '+go,z==1 and x==v and not im and not await F("!!document.querySelector('.zgate')") and not await ev('busy'),[z,x,im]);await shot('v_'+go);await w(200);await fr.click('.bk');await w(900)
    async def geo(t):
      # 버튼이 서로 겹치지 않고 화면 안, 아래 4분의 1은 비움
      d=await F("""()=>{const q=[...document.querySelectorAll('#dpHud .tg,#dpHud .fu,#dpHud .pz,#dpHud .hvr,.pts>div,#dpG .stg')].filter(e=>e.getClientRects().length&&!(e.className==='stg'&&e.getAnimations().length)).map(e=>{const r=e.getBoundingClientRect();return[e.className,r.left,r.top,r.right,r.bottom]}),B=[];for(const a of q){if(a[1]<-3||a[3]>innerWidth+3||a[2]<0)B.push('밖 '+a[0]);if(a[4]>innerHeight*.76)B.push('아래 '+a[0]);for(const b of q)if(a!==b&&a[1]<b[3]-9&&b[1]<a[3]-9&&a[2]<b[4]-9&&b[2]<a[4]-9)B.push(a[0]+' x '+b[0])}for(const e of document.querySelectorAll('#dpHud .hvr .tx')){if(e.scrollWidth>e.clientWidth+1)B.push('글 넘침 '+e.textContent)}return B}""");ck(t+' 배치',not d,d)
    # 하강 방 하나
    await fr.click('[data-go=deep]');await w(2200);await fr.click('[data-go=deepStart]');await w(3500);await ev("(R.d[0]='supply',R.t[0]='섬멸',0)");await fr.click('[data-door=\"0\"]')
    for _ in range(30):
      await w(300)
      if await ev("view==='fight'&&mode==='play'&&!hud.hidden"):break
    await F("setInterval(()=>__dp.go('p&&(p.hp=p.maxHp,kills=0,0)'),200);0");await w(1500);await shot('f_deep');ck('전투 그림',not(i:=await F(IMG)),i);await geo('하강')
    async def pos(s):return await F("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}",s)
    c=await g.context.new_cdp_session(g);T=lambda t,pts:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
    await w(1500);a=await ev("SQ.findIndex(m=>!m.o)");x,y=await pos('#dpHud .sd .tg.lk') if await F("!!document.querySelector('#dpHud .sd .tg.lk')") else await pos('#dpHud .sd .tg');await T('touchStart',[(x,y)]);await w(60);await T('touchEnd',[]);await w(300);ck('누르면 교대',a!=await ev("SQ.findIndex(m=>!m.o)"))
    a=await ev("SQ.findIndex(m=>!m.o)");x,y=await pos('#dpHud .sd .tg');px=await ev('p.x');await T('touchStart',[(x,y)]);await T('touchMove',[(x-30,y)]);await T('touchMove',[(x-60,y)]);await w(700);mv=await ev('!!touch');await T('touchEnd',[]);await w(150);ck('버튼에서 끌면 이동, 교대 안 됨',mv and a==await ev("SQ.findIndex(m=>!m.o)") and not await ev('!!touch') and abs(await ev('p.x')-px)>5)
    if not await ev("Object.keys(p.fusions).length"):await ev("(arm(4),paintHud(true),0)");await w(300)
    k=await ev("Object.keys(p.fusions)[0]||''");print('융합',k)
    if k:
      await geo('융합 있는');await ev("(()=>{TK.g??={};for(const q in p.fusions)TK.g[q]=1})()");await w(200);x,y=await pos('#dpHud .fu');await T('touchStart',[(x,y)]);await T('touchEnd',[]);await w(250);z=await F("document.querySelectorAll('.zfuse canvas').length");await shot('fuse');i=await F(IMG);await w(1500);ck('융합 등장',z==1 and not i and await ev("mode==='play'") and not await F("!!document.querySelector('.zfuse')"),[z,i])
      await ev("(()=>{for(const q in p.fusions)TK.g[q]=1})()");await w(150);x,y=await pos('#dpHud .fu');await T('touchStart',[(x,y)]);await T('touchEnd',[]);await w(200);await F("document.querySelector('#dpHud .pz').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))");await w(1900);q=await ev("[!!document.querySelector('.dpPs'),mode,BQ.length].join()");await F("document.querySelector('.dpPs [data-x=\"1\"]')?.click()");await w(500);ck('융합 도중 일시정지 뒤 이어서 하기',await ev("mode==='play'&&!TK.cut"),q)
    # 처형자 등장
    await ev("(N.lv=3,nemCut(),0)");await w(900);await shot('exe');i=await F(IMG);await w(2600);md=await ev("[mode,view,TK.cut,document.querySelector('.nmc')?1:0,document.body.lastElementChild.className].join()");ck('처형자 정면 등장',not i and md.startswith('play,fight,0,0'),[i,md])
    await F("window.aiuZeroBack()");await w(300);await fr.click('.dpPs [data-x="2"]');await w(1500);await fr.click('[data-go=home]');await w(900)
    # 봉쇄, 격전, 추격 전투 화면
    await fr.click('[data-go=hold]');await w(2400);await fr.click('[data-sc="8"]');await w(200);await fr.click('[data-auto]');await w(500);await fr.click('[data-sortie]');await w(5500);await shot('f_hold');await geo('봉쇄');ck('봉쇄 그림',not(i:=await F(IMG)),i);await ev("(halt(),TK.tick=null,home(),0)");await w(500)
    await fr.click('[data-go=raid]');await w(2400);await fr.click('[data-go=raidStart]');await w(5500);await geo('격전');await ev("(TK.sg||(TK.st=[1.1],boss.phaseGateUntil=0),0)");await w(500)
    for _ in range(12):
      if await F("!!document.querySelector('#dpG .stg')"):break
      await w(300)
    await w(300);await shot('f_raid');print('저지 창',await F("!!document.querySelector('#dpG .stg')"));await geo('격전 저지');ck('격전 그림',not(i:=await F(IMG)),i);await ev("(halt(),TK.tick=null,home(),0)");await w(500)
    await fr.click('[data-go=nem]');await w(2400);await fr.click('[data-go=nemGo]');await w(6500);await shot('f_nem');await geo('추격');ck('추격 그림',not(i:=await F(IMG)),i)
    os.environ.get('ZAPP') and ck('앱에서 폴더 그림을 안 찾음',not loc,sorted(set(loc))[:9]);ck('화면 오류 0',not er,er[:4]);await b.close()
asyncio.run(m());print(f'{n-bad} / {n} 통과')
