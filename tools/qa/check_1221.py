"""2026-12-21 검수: ①패시브 점 글씨 ②보급관 구매 즉시 반응 ③앱 다시 열 때 인터넷 가림"""
# 준비: 8765=현재 docs, 8766=bf4f37b(글씨체 적용) docs, 8767=bf4f37b^(글씨체 전) docs 를 각각 http.server 로 띄움(git worktree)
import asyncio,sys
from playwright.async_api import async_playwright
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';menu()}"
R=[]
def ck(name,ok,detail=''):R.append((name,ok,detail));print(('통과' if ok else '실패'),name,detail)
async def hud(b,port,shot):
  pg=await b.new_page(viewport={'width':396,'height':858},device_scale_factor=3,is_mobile=True,has_touch=True)
  await pg.route('**/*supabase*/**',lambda r:r.abort())
  await pg.goto(f'http://localhost:{port}/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
  await pg.evaluate(BOOT);await pg.wait_for_timeout(500)
  await pg.evaluate("()=>{setup();start();0}");await pg.wait_for_timeout(2500);await pg.evaluate("()=>{p.passives={power:1,cool:1,crit:1};0}");await pg.wait_for_timeout(800)
  el=await pg.query_selector('.passiveHud')
  await el.screenshot(path=shot)
  box=await pg.evaluate("()=>{const d=document.querySelector('.passiveHud .passiveDot');const r=d.getBoundingClientRect();const h=document.querySelector('.passiveHud').getBoundingClientRect();return [Math.round(r.width*10)/10,Math.round(h.width),Math.round(h.height)]}")
  await pg.close();return box
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    a=await hud(b,8767,'/tmp/passive_pre.png');c=await hud(b,8766,'/tmp/passive_bug.png');n=await hud(b,8765,'/tmp/passive_fix.png')
    print('패시브 칸 [점 폭, 칸 폭, 칸 높이] 글씨체 전',a,'문제',c,'수정',n)
    import subprocess,json
    fo=json.loads(subprocess.run(['node','tools/qa/font_check_1221.cjs'],capture_output=True,text=True).stdout)
    ck('패시브 점 글씨가 글씨체 바꾸기 전과 같음(기기 기본 글씨)',fo['수정']['dotFont']==fo['글씨체 전']['dotFont'],f"전 {fo['글씨체 전']['dotFont']} / 문제 {fo['글씨체 적용(문제)']['dotFont']} / 수정 {fo['수정']['dotFont']}")
    ck('기호(★◆✦→)도 예전 글씨',fo['수정']['symFont']==fo['글씨체 전']['symFont'],fo['수정']['symFont'])
    ck('한글은 바꾼 글씨(풋볼고딕) 그대로',fo['수정']['krFont']==fo['글씨체 적용(문제)']['krFont'],fo['수정']['krFont'])
    # ② 보급관: 서버 확인이 1.2초 걸려도 누르는 즉시 소리, 체크
    pg=await b.new_page(viewport={'width':396,'height':858},is_mobile=True,has_touch=True)
    await pg.route('**/*supabase*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
    await pg.evaluate(BOOT);await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{setup();start();0}");await pg.wait_for_timeout(2500)
    res=await pg.evaluate("""async()=>{
      fieldPrepareLocalOffers&&0;window.__snd=[];const s0=sound;sound=function(k){__snd.push([k,performance.now()]);};
      p.field.earned=999;p.field.spent=0;fieldPrepareLocalOffers();
      const L=fieldShopOffers();fieldShopOffers=()=>L;fieldServerMode=()=>true;let reject=false;
      buyFieldOfferServer=async id=>{const o=fieldShopOffers().find(x=>x.id===id);await new Promise(r=>setTimeout(r,1200));if(reject)return {ok:false,reason:'server'};o.apply();p.field.bought[id]=true;p.field.spent+=o.price;return {ok:true}};
      mode='fieldShop';renderFieldShop('');const out={};
      const btn=()=>[...document.querySelectorAll('#panel .fieldOffer')].find(x=>!x.disabled);
      out.dbg=[...document.querySelectorAll('#panel .fieldOffer')].map(x=>x.disabled+':'+x.dataset.offerState).join(',')+' bal '+fieldBalance()+' mode '+mode+' n '+fieldShopOffers().length;if(!btn())return out;let b=btn();const id0=fieldShopOffers()[[...document.querySelectorAll('#panel .fieldOffer')].indexOf(b)].id;const bal0=fieldBalance();
      const t0=performance.now();b.click();await new Promise(r=>setTimeout(r,60));
      out.soundMs=__snd.length?Math.round(__snd[0][1]-t0):null;out.sound=__snd.map(x=>x[0]);
      out.shownSold=[...document.querySelectorAll('#panel .fieldOffer')].some(x=>x.dataset.offerState==='sold');
      out.overlayCheck=!!document.querySelector('.fs18Cl.sold');
      out.shownBal=Number((document.querySelector('.fs18Bal .b')||{}).textContent);out.realBal=fieldBalance();out.bal0=bal0;
      out.othersLocked=[...document.querySelectorAll('#panel .fieldOffer')].every(x=>x.disabled);
      await new Promise(r=>setTimeout(r,1500));out.after=fieldBalance();out.bought=!!p.field.bought[id0];out.sound2=__snd.map(x=>x[0]);
      __snd.length=0;reject=true;b=btn();const bal1=fieldBalance();b.click();await new Promise(r=>setTimeout(r,1500));
      out.rejSound=__snd.map(x=>x[0]);out.rejBal=fieldBalance()===bal1;out.rejShownBal=Number((document.querySelector('.fs18Bal .b')||{}).textContent)===bal1;
      out.rejNotSold=[...document.querySelectorAll('#panel .fieldOffer')].filter(x=>x.dataset.offerState==='sold').length===1;return out}""")
    print(res)
    ck('구매 누르면 즉시 소리(0.1초 안)',res['soundMs'] is not None and res['soundMs']<100,f"{res['soundMs']}ms")
    ck('누르는 즉시 체크 표시',res['shownSold'] and res['overlayCheck'])
    ck('누르는 즉시 보급물자 줄어든 값 표시',res['shownBal']==res['bal0']-(res['bal0']-res['after']),f"{res['bal0']}→{res['shownBal']}")
    ck('확인 중에는 다른 상품을 못 누름',res['othersLocked'])
    ck('서버 확인 뒤 실제 차감과 구매, 소리 한 번',res['bought'] and res['after']<res['bal0'] and res['sound2']==['purchase'])
    ck('서버가 거절하면 되돌림(잔액, 체크)',res['rejBal'] and res['rejShownBal'] and res['rejNotSold'])
    await pg.close()
    # ③ 인터넷 가림: 내려놨다 다시 열 때 첫 확인 1~2번 실패해도 안 가림, 진짜 끊기면 가림
    pg=await b.new_page(viewport={'width':396,'height':858},is_mobile=True)
    await pg.add_init_script("""(()=>{let hidden=false;Object.defineProperty(document,'hidden',{get:()=>hidden,configurable:true});
      window.__setHidden=v=>{hidden=v;document.dispatchEvent(new Event('visibilitychange'))};window.__netFail=0;window.__netDown=false;
      const f0=window.fetch;window.fetch=function(u,o){if(String(u).includes('build.json')){if(window.__netDown||window.__netFail>0){window.__netFail--;return Promise.reject(new TypeError('net'))}return Promise.resolve(new Response('{}',{status:200}))}return f0.apply(this,arguments)}})()""")
    await pg.route('**/*supabase*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(3000)
    st=lambda:pg.evaluate("()=>[!!document.getElementById('aiuOffline')&&document.getElementById('aiuOffline').isConnected,window.__aiuOnlineState()]")
    await pg.evaluate("()=>{__setHidden(true);window.dispatchEvent(new Event('offline'))}");await pg.wait_for_timeout(500)
    ck('내려놓은 동안 오프라인 신호가 와도 안 가림',not (await st())[0])
    await pg.evaluate("()=>{__netFail=2;__setHidden(false)}");await pg.wait_for_timeout(9000)
    s=await st();ck('다시 열 때 네트워크가 늦게 깨어나 2번 실패해도 안 가림',not s[0],str(s[1]))
    await pg.evaluate("()=>{__netDown=true}");await pg.evaluate("()=>window.dispatchEvent(new Event('offline'))");await pg.wait_for_timeout(9000)
    s=await st();ck('진짜로 인터넷이 끊기면 가림',s[0],str(s[1]))
    await pg.evaluate("()=>{__netDown=false;window.dispatchEvent(new Event('online'))}");await pg.wait_for_timeout(1500)
    s=await st();ck('인터넷이 돌아오면 가림이 사라짐',not s[0],str(s[1]))
    await pg.close();await b.close()
  f=[r for r in R if not r[1]];print(f'\n결과 {len(R)-len(f)}/{len(R)} 통과');sys.exit(1 if f else 0)
asyncio.run(main())
